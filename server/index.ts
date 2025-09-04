import express, { type Request, Response, NextFunction } from "express";
import { WebSocketServer } from 'ws';
import { createServer } from 'http';
import { storage } from './storage';
import { syncService } from './services/syncService';
import { prepListService } from './services/prepListService';
import { setupRoutes } from './routes';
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

// WebSocket server setup and connection handling
const httpServer = createServer(app);
const ws = new WebSocketServer({ server: httpServer });

// WebSocket connection handler with improved error handling
ws.on('connection', (socket) => {
  console.log('WebSocket client connected');
  let interval: NodeJS.Timeout | null = null;

  try {
    // Send initial connection confirmation
    socket.send(JSON.stringify({
      type: 'connection',
      status: 'connected',
      timestamp: new Date().toISOString()
    }));

    // Send initial sync status
    const sendSyncStatus = async () => {
      try {
        if (socket.readyState !== 1) { // WebSocket.OPEN
          return;
        }

        const operations = await storage.getRecentSyncOperations(3);
        const systemHealth = await syncService.getSystemHealth();

        socket.send(JSON.stringify({
          type: 'sync_status_update',
          operations,
          systemHealth,
          timestamp: new Date().toISOString()
        }));
      } catch (error) {
        console.error('Error sending sync status:', error);
        if (interval) {
          clearInterval(interval);
          interval = null;
        }
      }
    };

    // Initial status send
    sendSyncStatus().catch(console.error);

    // Send updates every 5 seconds
    interval = setInterval(() => {
      sendSyncStatus().catch(console.error);
    }, 5000);

    socket.on('close', (code, reason) => {
      console.log(`WebSocket client disconnected: ${code} ${reason}`);
      if (interval) {
        clearInterval(interval);
        interval = null;
      }
    });

    socket.on('error', (error) => {
      console.error('WebSocket error:', error);
      if (interval) {
        clearInterval(interval);
        interval = null;
      }
    });

    socket.on('pong', () => {
      console.log('WebSocket pong received');
    });

    // Send ping every 30 seconds to keep connection alive
    const pingInterval = setInterval(() => {
      if (socket.readyState === 1) {
        socket.ping();
      } else {
        clearInterval(pingInterval);
      }
    }, 30000);

    socket.on('close', () => {
      clearInterval(pingInterval);
    });

  } catch (error) {
    console.error('WebSocket connection setup error:', error);
    if (interval) {
      clearInterval(interval);
    }
  }
});