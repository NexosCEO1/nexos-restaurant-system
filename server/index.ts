import express, { type Request, Response, NextFunction } from "express";
import path from "path";
import { WebSocketServer } from 'ws';
import { createServer } from 'http';
import { storage } from './storage';
import { syncService } from './services/syncService';
import { prepListService } from './services/prepListService';
import { registerRoutes } from './routes';
import { errorMonitoringMiddleware } from './middleware/errorMonitoring';
import { autoFixMiddleware, autoFixErrorHandler } from './middleware/autoCorrection';
import session from 'express-session';
import passport from 'passport';
import { configurePassport } from './auth';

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

// Override CSP with permissive policy and handle external domain requests
app.use((req, res, next) => {
  res.setHeader('Content-Security-Policy', "default-src * 'unsafe-inline' 'unsafe-eval'; script-src * 'unsafe-inline' 'unsafe-eval'; object-src 'none';");
  
  // Fix for Replit external domain blocking by Vite
  const originalHost = req.get('host');
  if (originalHost && (originalHost.includes('picard.replit.dev') || originalHost.includes('nexossolutions.net') || originalHost.includes('nexossolutionsdemo.net'))) {
    req.headers.host = 'localhost:5000';
  }
  
  next();
});

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Configure sessions
app.use(session({
  secret: process.env.SESSION_SECRET || 'nexos-secret-key-change-in-production',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  }
}));

// Configure Passport
configurePassport();
app.use(passport.initialize());
app.use(passport.session());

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
    // Serve React app for all non-API routes in production
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, '../../dist/public/index.html'));
    });
  }
  

  // ALWAYS serve the app on the port specified in the environment variable PORT
  // Other ports are firewalled. Default to 5000 if not specified.
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = parseInt(process.env.PORT || '5000', 10);
  server.listen(port, "0.0.0.0", () => {
    console.log(`🚀 NEXOS Server running on 0.0.0.0:${port}`);
    console.log(`🌍 External access should be available`);
  });
})();

// WebSocket server will be set up in routes.ts to avoid conflicts