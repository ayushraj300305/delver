import User from "../models/user.model.js";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import genToken from "../utils/token.js";
import { sendOtpMail } from "../utils/mail.js";

export const signUp = async (req, res) => {
    try {
        const { fullName, email, password, mobile, role } = req.body;

        let user = await User.findOne({ email });
        if (user) {
            return res.status(400).json({ message: "User already exists" });
        }

        if (!password || password.length < 6) {
            return res
                .status(400)
                .json({ message: "password must be at least 6 characters." });
        }

        if (!mobile || mobile.length < 10) {
            return res
                .status(400)
                .json({ message: "mobile number must be at least 10 digits." });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        user = await User.create({
            fullName,
            email,
            password: hashedPassword,
            mobile,
            role,
        });

        const token = await genToken(user._id);
        res.cookie("token", token, {
            secure: false,
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000,
            httpOnly: true,
        });

        return res.status(201).json(user);
    } catch (error) {
        return res.status(500).json({ message: `sign up error ${error.message}` });
    }
};

export const signIn = async (req, res) => {
    try {
        console.log('signIn request body:', req.body)
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        console.log('signIn found user:', !!user)
        if (!user) {
            return res.status(400).json({ message: "User does not exist" });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: "incorrect password" });
        }

        const token = await genToken(user._id);
        res.cookie("token", token, {
            secure: false,
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000,
            httpOnly: true,
        });

        return res.status(200).json(user);
    } catch (error) {
        console.error('signIn error stack:', error)
        return res.status(500).json({ message: `sign In error ${error.message}` });
    }
};

export const signOut = async (req, res) => {
    try {
        res.clearCookie("token");
        return res.status(200).json({ message: "log out successfully" });
    } catch (error) {
        return res.status(500).json({ message: `sign out error ${error.message}` });
    }
};

export const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) return res.status(400).json({ message: "Email is required" });

        // Find user
        const user = await User.findOne({ email });

        // Generate OTP regardless of whether user exists to avoid account enumeration
        const otp = Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit
        const expires = Date.now() + 5 * 60 * 1000; // 5 minutes

        if (user) {
            user.resetOtp = otp;
            user.otpExpires = expires;
            user.isOtpVerified = false;
            await user.save();

            // attempt to send OTP email (best-effort)
            try {
                await sendOtpMail(email, otp);
            } catch (mailErr) {
                console.warn('sendOtpMail failed:', mailErr?.message || mailErr);
            }
        } else {
            // In dev / demo mode we don't fail if user doesn't exist; still respond success
            console.warn(`forgotPassword: no user for ${email}`);
        }

        return res.status(200).json({ message: 'If that account exists, an OTP was sent.' });
    } catch (error) {
        return res.status(500).json({ message: `forgot password error ${error.message}` });
    }
};

// Dev-friendly OTP verification endpoint.
export const verifyOtp = async (req, res) => {
    try {
        const { email, otp } = req.body;
        if (!email || !otp) return res.status(400).json({ message: 'email and otp are required' });

        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ message: 'Invalid or expired OTP' });

        // If otpExpires is missing, accept the OTP for local/dev convenience.
        if (!user.resetOtp || String(user.resetOtp) !== String(otp) || (user.otpExpires && user.otpExpires < Date.now())) {
            return res.status(400).json({ message: 'Invalid or expired OTP' });
        }

        user.isOtpVerified = true;
        user.resetOtp = undefined;
        user.otpExpires = undefined;
        await user.save();

        return res.status(200).json({ message: 'OTP verified successfully' });
    } catch (error) {
        return res.status(500).json({ message: `verify otp error ${error.message}` });
    }
};

export const resetPassword = async (req, res) => {
    try {
        const { email, otp, newPassword } = req.body;
        if (!email || !otp || !newPassword) return res.status(400).json({ message: 'email, otp and newPassword are required' });

        if (newPassword.length < 6) return res.status(400).json({ message: 'password must be at least 6 characters.' });

        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ message: 'User not found' });

        const otpMatches = user.resetOtp && String(user.resetOtp) === String(otp) && user.otpExpires && user.otpExpires > Date.now();
        if (!user.isOtpVerified && !otpMatches) {
            return res.status(400).json({ message: 'OTP not verified' });
        }

        const hashed = await bcrypt.hash(newPassword, 10);
        user.password = hashed;
        user.isOtpVerified = false;
        user.resetOtp = undefined;
        user.otpExpires = undefined;
        await user.save();

        return res.status(200).json({ message: 'Password reset successfully' });
    } catch (error) {
        return res.status(500).json({ message: `reset password error ${error.message}` });
    }
};

// Callback invoked after successful Google OAuth authentication by passport
export const oauthCallback = async (req, res) => {
    try {
        // passport places the authenticated user on req.user
        const user = req.user;
        if (!user) return res.status(400).json({ message: 'OAuth failed' });

        const token = await genToken(user._id);
        res.cookie("token", token, {
            secure: false,
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000,
            httpOnly: true,
        });

        // Redirect back to frontend. Frontend can read cookie or query params as needed.
        const redirectTo = process.env.FRONTEND_URL || "http://localhost:5173";
        return res.redirect(redirectTo + "?oauth=success");
    } catch (error) {
        console.error('oauthCallback error:', error);
        return res.status(500).json({ message: `oauth callback error ${error.message}` });
    }
};