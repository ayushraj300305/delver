import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import User from "./models/user.model.js";
import dotenv from "dotenv";
dotenv.config();

const clientID = process.env.GOOGLE_CLIENT_ID;
const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
const callbackURL = process.env.GOOGLE_CALLBACK_URL || "http://localhost:8000/api/auth/google/callback";

passport.use(
  new GoogleStrategy(
    {
      clientID,
      clientSecret,
      callbackURL,
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails && profile.emails[0] && profile.emails[0].value;
        const googleId = profile.id;

        let user = null;

        if (googleId) user = await User.findOne({ googleId });
        if (!user && email) user = await User.findOne({ email });

        if (user) {
          // if user exists but doesn't have googleId, set it
          if (!user.googleId) {
            user.googleId = googleId;
            if (!user.avatar && profile.photos && profile.photos[0]) user.avatar = profile.photos[0].value;
            await user.save();
          }
          return done(null, user);
        }

        // create a new user
        const newUser = await User.create({
          fullName: profile.displayName || (email ? email.split('@')[0] : 'Google User'),
          email: email,
          googleId,
          avatar: profile.photos && profile.photos[0] && profile.photos[0].value,
          role: 'user',
        });

        return done(null, newUser);
      } catch (err) {
        return done(err, null);
      }
    }
  )
);

export default passport;
