import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import expenseRoutes from "./routes/expenseRoutes.js";
import budgetRoutes from "./routes/budgetRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import authRoutes from "./routes/auth/authRoutes.js";
import authMiddleware from "./middleware/authMiddleware.js";
import profileRoutes from "./routes/auth/profileRoutes.js";
import helmet from "helmet";
import authLimiter from "./middleware/rateLimiter.js";
dotenv.config();
if (!process.env.JWT_SECRET) {
    console.error("JWT_SECRET is missing in .env file");
    process.exit(1);
}

const app = express();

app.use(helmet());
app.use(cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:5173"
}));
app.use(express.json());
app.use("/api/expenses", authMiddleware, expenseRoutes);
app.use("/api/budgets", authMiddleware, budgetRoutes);
app.use("/api/dashboard", authMiddleware, dashboardRoutes);
app.use("/api/profile", authMiddleware, profileRoutes);
app.use("/api/auth", authLimiter, authRoutes);
app.get("/", (req, res) => {
    res.json({ message: "Track Expense Backend is Running!" });
});

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "API route not found"
    });
});

app.use((error, req, res, next) => {
    console.error(error);
    res.status(error.status || 500).json({
        success: false,
        message: error.status ? error.message : "Internal Server Error"
    });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error);
        process.exit(1);
    }
};

startServer();