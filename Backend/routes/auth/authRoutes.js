import express from "express";

import {
    registerUser,
    loginUser,
    resetPassword
} from "../../controllers/auth/authController.js";

const router = express.Router();

// Register User
router.post("/register", registerUser);

// Reset Password
router.post("/reset-password", resetPassword);

// Login User
router.post("/login", loginUser);

export default router;
