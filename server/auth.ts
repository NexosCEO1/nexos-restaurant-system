import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as LocalStrategy } from 'passport-local';
import { storage } from './storage';
import crypto from 'crypto';
import type { User } from '@shared/schema';

// Get the Replit domain for callbacks
const getReplitDomain = () => {
  const replitUrl = process.env.REPLIT_DEV_DOMAIN || process.env.REPL_SLUG;
  if (replitUrl) {
    return `https://${replitUrl}`;
  }
  return 'http://localhost:5000';
};

// Configure Passport with Google OAuth
export const configurePassport = () => {
  // Google OAuth Strategy
  if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    passport.use(new GoogleStrategy({
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: `${getReplitDomain()}/auth/google/callback`
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        // Check if user exists by Google ID
        let user = await storage.getUserByGoogleId(profile.id);
        
        if (!user) {
          // Check if user exists by email
          user = await storage.getUserByEmail(profile.emails?.[0]?.value || '');
          
          if (user) {
            // Link Google account to existing user
            await storage.updateUserGoogleId(user.id, profile.id);
          } else {
            // Create new user
            user = await storage.createUser({
              username: profile.emails?.[0]?.value || profile.displayName || 'user',
              email: profile.emails?.[0]?.value,
              googleId: profile.id,
              name: profile.displayName,
              profilePicture: profile.photos?.[0]?.value,
              role: 'manager',
              password: crypto.randomBytes(32).toString('hex') // Random password for OAuth users
            });
          }
        }
        
        return done(null, user);
      } catch (error) {
        return done(error as Error);
      }
    }));
  }

  // Local Strategy (existing authentication)
  passport.use(new LocalStrategy(
    async (username, password, done) => {
      try {
        const user = await storage.getUserByUsername(username);
        if (!user) {
          return done(null, false, { message: 'Incorrect username.' });
        }
        
        const isValid = await storage.validatePassword(user.id, password);
        if (!isValid) {
          return done(null, false, { message: 'Incorrect password.' });
        }
        
        return done(null, user);
      } catch (error) {
        return done(error);
      }
    }
  ));

  // Serialize user for session
  passport.serializeUser((user: any, done) => {
    done(null, user.id);
  });

  // Deserialize user from session
  passport.deserializeUser(async (id: string, done) => {
    try {
      const user = await storage.getUser(id);
      done(null, user);
    } catch (error) {
      done(error);
    }
  });
};