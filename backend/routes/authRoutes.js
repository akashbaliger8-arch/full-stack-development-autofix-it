
import crypto from "crypto";
import { Router } from "express";
import User from "../models/User.js";
import { isDbConnected } from "../config/db.js";

const router = Router();

// Hash password
function hashPassword(password) {
    const salt = crypto.randomBytes(16).toString("hex");
    const derived = crypto.scryptSync(password, salt, 32).toString("hex");
    return `${salt}:${derived}`;
}

// Verify password
function verifyPassword(password, storedHash) {
    const [salt, keyHex] = String(storedHash || "").split(":");

    if (!salt || !keyHex) return false;

    const derived = crypto.scryptSync(password, salt, 32);
    const storedBuf = Buffer.from(keyHex, "hex");

    if (derived.length !== storedBuf.length) return false;

    return crypto.timingSafeEqual(derived, storedBuf);
}

// Demo user for memory fallback
const memoryUsers = [
    {
        id: "USR-DEMO-1",
        name: "Alex Mercer",
        email: "driver@autofix-it.local",
        passwordHash: hashPassword("autofix2026"),
        role: "Owner & Lead Tech",
        bayId: "GARAGE-01",
    },
];

// Build user response
function buildUserResponse(user) {
    return {
        id: user._id || user.id,
        name: user.name,
        email: user.email,
        role: user.role || "Vehicle Owner",
        bayId: user.bayId || "GARAGE-01",
        token: Buffer.from(
            `${user.email}:${user.bayId}:${Date.now()}`
        ).toString("base64"),
    };
}

// REGISTER
router.post("/register", async (req, res) => {
    try {
        const {
            name = "",
            email = "",
            password = "",
            role = "Vehicle Owner",
            bayId = "GARAGE-01",
        } = req.body || {};

        const cleanName = String(name).trim();
        const cleanEmail = String(email).trim().toLowerCase();
        const cleanPassword = String(password);

        const cleanRole = String(role);
        const cleanBayId = String(bayId);

        if (
            !cleanName ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) ||
            cleanPassword.length < 4
        ) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid name, email and password (at least 4 characters)."
            });
        }

        const passwordHash = hashPassword(cleanPassword);

        if (isDbConnected()) {
            const exists = await User.findOne({
                email: cleanEmail
            });

            if (exists) {
                return res.status(409).json({
                    success: false,
                    message: "An account with this email already exists."
                });
            }

            const created = await User.create({
                name: cleanName,
                email: cleanEmail,
                passwordHash,
                role: cleanRole,
                bayId: cleanBayId,
            });

            console.log("New user saved to MongoDB:", cleanEmail);

            return res.status(201).json({
                success: true,
                authenticated: true,
                message: "Account created successfully!",
                user: buildUserResponse(created),
            });
        }

        // In-memory fallback
        if (memoryUsers.some(u => u.email === cleanEmail)) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists."
            });
        }

        const newUser = {
            id: `USR-${Date.now()}`,
            name: cleanName,
            email: cleanEmail,
            passwordHash,
            role: cleanRole,
            bayId: cleanBayId,
        };

        memoryUsers.push(newUser);

        console.log("New user saved in memory:", cleanEmail);

        return res.status(201).json({
            success: true,
            authenticated: true,
            message: "Account created successfully!",
            user: buildUserResponse(newUser),
        });

    } catch (error) {
        console.error("Registration Error:", error);

        return res.status(500).json({
            success: false,
            message: "Registration failed. Please try again."
        });
    }
});

// LOGIN
router.post("/login", async (req, res) => {
    try {
        const {
            email = "",
            password = "",
            bayId
        } = req.body || {};

        const cleanEmail = String(email).trim().toLowerCase();
        const cleanPassword = String(password);

        if (!cleanEmail || !cleanPassword) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }

        let user = null;

        if (isDbConnected()) {
            user = await User.findOne({
                email: cleanEmail
            }).lean();

            // Seed demo user if necessary
            if (
                !user &&
                cleanEmail === "driver@autofix-it.local" &&
                cleanPassword === "autofix2026"
            ) {
                const seeded = await User.create({
                    name: "Alex Mercer",
                    email: cleanEmail,
                    passwordHash: hashPassword(cleanPassword),
                    role: "Owner & Lead Tech",
                    bayId: bayId || "GARAGE-01",
                });

                user = seeded.toObject();
            }

        } else {
            user = memoryUsers.find(
                u => u.email === cleanEmail
            );
        }

        if (!user || !verifyPassword(cleanPassword, user.passwordHash)) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        console.log("User logged in:", cleanEmail);

        return res.status(200).json({
            success: true,
            authenticated: true,
            message: "Login successful!",
            user: buildUserResponse({
                ...user,
                bayId: bayId || user.bayId
            }),
        });

    } catch (error) {
        console.error("Login Error:", error);

        return res.status(500).json({
            success: false,
            message: "Login failed. Please try again."
        });
    }
});

export default router;
