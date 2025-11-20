
import mongoose from "mongoose";

const connectDb = async () => {
    try {
        const uri = process.env.MONGODB_URL;
        if (!uri) {
            console.warn('MONGODB_URL is not set — skipping DB connection (dev mode)');
            return;
        }
        await mongoose.connect(uri);
        console.log("DB connected");
    } catch (error) {
        // Log full error so the root cause is visible
        console.error("DB connection error:", error);
        // Re-throw so callers can decide how to handle startup failure
        throw error;
    }
};

export default connectDb;