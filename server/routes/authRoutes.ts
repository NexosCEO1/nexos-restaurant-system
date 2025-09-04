import type { Express, Request, Response } from "express";
import passport from 'passport';

export function registerAuthRoutes(app: Express) {
  // Login route - can be used for both OAuth and local auth
  app.get("/auth/login", (req: Request, res: Response) => {
    res.json({
      message: "Authentication options",
      providers: {
        google: "/auth/google",
        local: "/auth/local"
      }
    });
  });

  // Google OAuth routes
  app.get("/auth/google", 
    passport.authenticate('google', { scope: ['profile', 'email'] })
  );

  app.get("/auth/google/callback",
    passport.authenticate('google', { failureRedirect: '/login' }),
    (req: Request, res: Response) => {
      // Successful authentication, redirect to dashboard
      res.redirect('/');
    }
  );

  // Local authentication route
  app.post("/auth/local", 
    passport.authenticate('local'),
    (req: Request, res: Response) => {
      res.json({ 
        success: true, 
        message: "Login successful",
        user: req.user 
      });
    }
  );

  // Logout route
  app.post("/auth/logout", (req: Request, res: Response) => {
    req.logout((err) => {
      if (err) {
        return res.status(500).json({ success: false, message: "Logout failed" });
      }
      res.json({ success: true, message: "Logged out successfully" });
    });
  });

  // Get current user
  app.get("/api/auth/user", (req: Request, res: Response) => {
    if (req.isAuthenticated()) {
      res.json({ user: req.user });
    } else {
      res.status(401).json({ message: "Not authenticated" });
    }
  });

  // Check authentication status
  app.get("/api/auth/status", (req: Request, res: Response) => {
    res.json({ 
      authenticated: req.isAuthenticated(),
      user: req.user || null
    });
  });
}