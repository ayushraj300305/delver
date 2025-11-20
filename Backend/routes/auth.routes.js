
import express from "express";
import passport from "passport";
import { signUp, signIn, signOut, forgotPassword, verifyOtp, resetPassword, oauthCallback } from "../controllers/auth.controllers.js";

const authRouter = express.Router();

authRouter.post("/signup", signUp);
authRouter.post("/signin", signIn);
authRouter.get("/signout", signOut);
authRouter.post("/forgot-password", forgotPassword);
authRouter.post("/verify-otp", verifyOtp);
authRouter.post("/reset-password", resetPassword);

// Google OAuth routes
authRouter.get(
	"/google",
	passport.authenticate("google", { scope: ["profile", "email"] })
);

authRouter.get(
	"/google/callback",
	passport.authenticate("google", { session: false, failureRedirect: process.env.FRONTEND_URL ? `${process.env.FRONTEND_URL}/signin?error=oauth` : "http://localhost:5173/signin?error=oauth" }),
	oauthCallback
);

export default authRouter;

