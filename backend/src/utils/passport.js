import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { Strategy as GitHubStrategy } from "passport-github2";
import { User } from "../models/user.model.js";

const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:8000";

// ─── Google OAuth Strategy ───────────────────────────────────────
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: `${BACKEND_URL}/api/v1/users/auth/google/callback`,
        scope: ["profile", "email"],
      },
      async (_accessToken, _refreshToken, profile, done) => {
        try {
          const email = profile.emails?.[0]?.value?.toLowerCase();
          if (!email) return done(new Error("No email from Google"), null);

          // Check if user already exists (by googleId or email)
          let user = await User.findOne({
            $or: [{ googleId: profile.id }, { email }],
          });

          if (user) {
            // Link Google account if not already linked
            if (!user.googleId) {
              user.googleId = profile.id;
              user.authProvider = "google";
              if (!user.avatar && profile.photos?.[0]?.value) {
                user.avatar = profile.photos[0].value;
              }
              await user.save({ validateBeforeSave: false });
            }
          } else {
            // Create new user from Google profile
            user = await User.create({
              name: profile.displayName || email.split("@")[0],
              email,
              googleId: profile.id,
              authProvider: "google",
              avatar: profile.photos?.[0]?.value || "",
              // Default location (user will update on onboarding)
              location: { type: "Point", coordinates: [0, 0] },
            });
          }

          return done(null, user);
        } catch (err) {
          return done(err, null);
        }
      }
    )
  );
}

// ─── GitHub OAuth Strategy ───────────────────────────────────────
if (process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET) {
  passport.use(
    new GitHubStrategy(
      {
        clientID: process.env.GITHUB_CLIENT_ID,
        clientSecret: process.env.GITHUB_CLIENT_SECRET,
        callbackURL: `${BACKEND_URL}/api/v1/users/auth/github/callback`,
        scope: ["user:email"],
      },
      async (_accessToken, _refreshToken, profile, done) => {
        try {
          // GitHub may not return email in profile; check emails array
          const email =
            profile.emails?.[0]?.value?.toLowerCase() ||
            `${profile.username}@github.noemail`;

          let user = await User.findOne({
            $or: [{ githubId: profile.id }, { email }],
          });

          if (user) {
            if (!user.githubId) {
              user.githubId = profile.id;
              user.authProvider = "github";
              if (!user.avatar && profile.photos?.[0]?.value) {
                user.avatar = profile.photos[0].value;
              }
              await user.save({ validateBeforeSave: false });
            }
          } else {
            user = await User.create({
              name: profile.displayName || profile.username || "GitHub User",
              email,
              githubId: profile.id,
              authProvider: "github",
              avatar: profile.photos?.[0]?.value || "",
              location: { type: "Point", coordinates: [0, 0] },
            });
          }

          return done(null, user);
        } catch (err) {
          return done(err, null);
        }
      }
    )
  );
}

// Serialize / deserialize (not using sessions, but passport requires these)
passport.serializeUser((user, done) => done(null, user._id));
passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id).select("-password -refreshToken");
    done(null, user);
  } catch (err) {
    done(err, null);
  }
});

export default passport;
