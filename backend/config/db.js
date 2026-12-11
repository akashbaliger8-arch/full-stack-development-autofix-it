
import mongoose from "mongoose";
import dns from "node:dns";
import dotenv from "dotenv";

dotenv.config();

// Configure DNS for MongoDB Atlas
dns.setServers(["8.8.8.8", "8.8.4.4"]);

// Export a function, not a boolean
export const isDbConnected = () => {
    return mongoose.connection.readyState === 1;
};

// Connect to MongoDB Atlas
export const connectDB = async () => {
    try {
        console.log("Connecting to MongoDB Atlas...");

        await mongoose.connect(process.env.MONGO_URI, {
            serverSelectionTimeoutMS: 15000
        });

        console.log("MongoDB Connected Successfully!");
        console.log("Database:", mongoose.connection.name);

    } catch (error) {
        console.error("MongoDB Connection Failed:", error.message);
        throw error;
    }
};
