import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        fullName: {
            type: String,
            required: true,
        },
        email: {
            type: String,
            required: true,
            unique: true,
        },
        password: {
            type: String,
        },
        mobile: {
            type: String,
            required: false,
        },
        role: {
            type: String,
            enum: ["user", "owner", "deliveryBoy"],
            default: "user",
        },
        googleId: {
            type: String,
            index: true,
        },
        avatar: {
            type: String,
        },
        resetOtp: {
            type: String,
        },
        otpExpires: {
            type: Date,
        },
        isOtpVerified: {
            type: Boolean,
            default: false,
        },
    },
    { timestamps: true }
);

const User = mongoose.model("User", userSchema);
export default User;
