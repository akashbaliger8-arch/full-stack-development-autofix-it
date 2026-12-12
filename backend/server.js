
import "dotenv/config";
import express from "express";
import cors from "cors";

import { connectDB } from "./config/db.js";

import authRoutes from "./routes/authRoutes.js";
import carRoutes from "./routes/carRoutes.js";
import dtcRoutes from "./routes/dtcRoutes.js";
import diagnosisRoutes from "./routes/diagnosisRoutes.js";
import problemRoutes from "./routes/problemRoutes.js";
import { requireAuth } from "./middleware/auth.js";

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        status: "ok",
        service: "AutoFix-It 3D Diagnostics & Repair Backend"
    });
});

// API routes
app.use("/api/cars", requireAuth, carRoutes);
app.use("/api/cars", carRoutes);
app.use("/api/dtc", dtcRoutes);
app.use("/api/diagnosis", diagnosisRoutes);
app.use("/api/problems", problemRoutes);

// Handle unknown routes
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Route not found: ${req.method} ${req.originalUrl}`
    });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error("Backend Error:", err);

    if (res.headersSent) {
        return next(err);
    }

    res.status(err.status || 500).json({
        success: false,
        message: err.message || "Internal server error"
    });
});

// Start server
try {
    await connectDB();

    app.listen(PORT, "0.0.0.0", () => {
        console.log("-----------------------------------");
        console.log("AutoFix-It Backend Started");
        console.log(`Server: http://localhost:${PORT}`);
        console.log(`Health: http://localhost:${PORT}/api/health`);
        console.log(`Database: Connected`);
        console.log("-----------------------------------");
    });

} catch (error) {
    console.error("Backend startup failed:", error.message);
    process.exit(1);
}
