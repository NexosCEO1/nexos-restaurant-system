import express, { type Request, Response, NextFunction } from "express";
import { WebSocketServer } from 'ws';
import { createServer } from 'http';
import { storage } from './storage';
import { syncService } from './services/syncService';
import { prepListService } from './services/prepListService';
import { setupRoutes } from './routes';
import { errorMonitoringMiddleware } from './middleware/errorMonitoring';
import { autoFixMiddleware, autoFixErrorHandler } from './middleware/autoCorrection';

// Global error handlers to prevent crashes
process.on('unhandledRejection', (reason, promise) => {
  console.error('🚨 Unhandled Promise Rejection at:', promise, 'reason:', reason);
  // Log but don't crash the server
});

process.on('uncaughtException', (error) => {
  console.error('🚨 Uncaught Exception:', error);
  // Log the error but attempt to gracefully continue
});

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Enable automatic error fixing
app.use(autoFixMiddleware);

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      console.log(logLine);
    }
  });

  next();
});

(async () => {
  const { registerRoutes } = await import('./routes');
  const { setupVite } = await import('./vite');
  
  const server = await registerRoutes(app);

  // Use auto-fixing error handler
  app.use(autoFixErrorHandler);

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    // Serve static files in production
    app.use(express.static('dist/public'));
  }

  // ALWAYS serve the app on the port specified in the environment variable PORT
  // Other ports are firewalled. Default to 5000 if not specified.
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = parseInt(process.env.PORT || '5000', 10);
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true,
  }, () => {
    console.log(`🚀 NEXOS Server running on port ${port}`);
  });
})();