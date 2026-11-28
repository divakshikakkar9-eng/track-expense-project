import express from "express";

import {
    addExpense,
    getExpenses,
    getExpenseById,
    updateExpense,
    deleteExpense
} from "../controllers/expensecontroller.js";

const router = express.Router();

// Add Expense
router.post("/", addExpense);

// Get All Expenses + Filtering
router.get("/", getExpenses);

// Get Single Expense By ID
router.get("/:id", getExpenseById);

// Update Expense
router.put("/:id", updateExpense);

// Delete Expense
router.delete("/:id", deleteExpense);

export default router;