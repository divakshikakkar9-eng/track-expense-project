import express from "express";

import {
    getDashboardSummary,
     getMonthlyAnalytics,
      getCategoryAnalytics,
      getHighestExpense,
        getRecentExpenses
} from "../controllers/dashboardController.js";

const router = express.Router();

// Get Dashboard Summary
router.get("/summary", getDashboardSummary);

// Get Monthly Analytics
router.get("/monthly-analytics", getMonthlyAnalytics)   ;

// Get Category-Wise Analytics
router.get("/category-analytics", getCategoryAnalytics);

// Get Highest Expense Details
router.get("/highest-expense", getHighestExpense);

// Get Recent Expenses
router.get("/recent-expenses", getRecentExpenses);

export default router;