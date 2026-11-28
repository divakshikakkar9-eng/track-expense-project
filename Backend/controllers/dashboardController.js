import Expense from "../models/Expense.js";
import mongoose from "mongoose";

// 1. GET DASHBOARD SUMMARY
export const getDashboardSummary = async (req, res) => {
    try {
        const userId = req.userId;

        const expenses = await Expense.find({ userId });

        const totalExpenses = expenses.length;

        const totalSpent = expenses.reduce(
            (total, expense) => total + expense.amount,
            0
        );

        const highestExpense = expenses.length > 0
            ? Math.max(...expenses.map(expense => expense.amount))
            : 0;

        res.status(200).json({
            success: true,
            data: {
                totalExpenses,
                totalSpent,
                highestExpense
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// 2. GET MONTHLY EXPENSE ANALYTICS
export const getMonthlyAnalytics = async (req, res) => {
    try {
        const { month, year } = req.query;
        const userId = req.userId;

        const numericMonth = Number(month);
        const numericYear = Number(year);

        if (
            !month ||
            !year ||
            !Number.isInteger(numericMonth) ||
            numericMonth < 1 ||
            numericMonth > 12 ||
            !Number.isInteger(numericYear) ||
            numericYear < 1
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid month and year"
            });
        }

        const startDate = new Date(
            numericYear,
            numericMonth - 1,
            1
        );

        const endDate = new Date(
            numericYear,
            numericMonth,
            1
        );

        const expenses = await Expense.find({
            userId,
            date: {
                $gte: startDate,
                $lt: endDate
            }
        });

        const totalExpenses = expenses.length;

        const totalSpent = expenses.reduce(
            (total, expense) => total + expense.amount,
            0
        );

        res.status(200).json({
            success: true,
            data: {
                month: numericMonth,
                year: numericYear,
                totalExpenses,
                totalSpent
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// 3. GET CATEGORY-WISE EXPENSE ANALYTICS
export const getCategoryAnalytics = async (req, res) => {
    try {
        const userId = new mongoose.Types.ObjectId(req.userId);

        const categoryData = await Expense.aggregate([
            {
                $match: {
                    userId
                }
            },
            {
                $group: {
                    _id: "$category",
                    totalAmount: { $sum: "$amount" },
                    totalExpenses: { $sum: 1 }
                }
            },
            {
                $sort: { totalAmount: -1 }
            }
        ]);

        res.status(200).json({
            success: true,
            data: categoryData
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
// 4. GET HIGHEST EXPENSE DETAILS
export const getHighestExpense = async (req, res) => {
    try {
        const userId = req.userId;

        const highestExpense = await Expense.findOne({ userId })
            .sort({ amount: -1 });

        return res.status(200).json({
            success: true,
            data: highestExpense || null
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// 5. GET RECENT EXPENSES
export const getRecentExpenses = async (req, res) => {
    try {
        const userId = req.userId;

        const recentExpenses = await Expense.find({ userId })
            .sort({ date: -1 })
            .limit(5);

        res.status(200).json({
            success: true,
            count: recentExpenses.length,
            data: recentExpenses
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};