import Budget from "../models/Budget.js";
import Expense from "../models/Expense.js";

// 1. SET MONTHLY BUDGET
export const setBudget = async (req, res) => {
    try {
        const {
            month,
            year,
            totalBudget,
            categoryBudgets
        } = req.body;

        const userId = req.userId;

        const numericMonth = Number(month);
        const numericYear = Number(year);
        const numericTotalBudget = Number(totalBudget);

        // Validate month, year and total budget
        if (
            !Number.isInteger(numericMonth) ||
            numericMonth < 1 ||
            numericMonth > 12 ||
            !Number.isInteger(numericYear) ||
            numericYear < 1 ||
            !Number.isFinite(numericTotalBudget) ||
            numericTotalBudget <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid month, year and totalBudget"
            });
        }

        // Category Budget Validation
        if (
            categoryBudgets !== undefined &&
            !Array.isArray(categoryBudgets)
        ) {
            return res.status(400).json({
                success: false,
                message: "categoryBudgets must be an array"
            });
        }

        const normalizedCategoryBudgets = (categoryBudgets || []).map(
            (categoryBudget) => ({
                category: typeof categoryBudget?.category === "string"
                    ? categoryBudget.category.trim()
                    : "",
                amount: Number(categoryBudget?.amount)
            })
        );

        // Validate each category
        for (const item of normalizedCategoryBudgets) {
            if (
                !item.category ||
                !Number.isFinite(item.amount) ||
                item.amount <= 0
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Each category must have a valid name and positive amount"
                });
            }
        }

        // Prevent duplicate categories
        const categoryNames = normalizedCategoryBudgets.map(
            item => item.category.toLowerCase()
        );

        if (new Set(categoryNames).size !== categoryNames.length) {
            return res.status(400).json({
                success: false,
                message: "Duplicate categories are not allowed"
            });
        }

        // Save or Update Budget
        const budget = await Budget.findOneAndUpdate(
            {
                userId,
                month: numericMonth,
                year: numericYear
            },
            {
                userId,
                month: numericMonth,
                year: numericYear,
                totalBudget: numericTotalBudget,
                categoryBudgets: normalizedCategoryBudgets
            },
            {
                new: true,
                upsert: true,
                runValidators: true
            }
        );

        res.status(200).json({
            success: true,
            message: "Budget saved successfully",
            data: budget
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// 2. GET MONTHLY BUDGET AND SPENDING STATUS
export const getBudgetStatus = async (req, res) => {
    try {
        const { month, year } = req.query;
        const userId = req.userId;

        const numericMonth = Number(month);
        const numericYear = Number(year);

        if (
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

        const budget = await Budget.findOne({
            userId,
            month: numericMonth,
            year: numericYear
        });

        if (!budget) {
            return res.status(404).json({
                success: false,
                message: "Budget not found for this month"
            });
        }

        // Start and end date of selected month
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

        // Get expenses for selected month
        const expenses = await Expense.find({
            userId,
            date: {
                $gte: startDate,
                $lt: endDate
            }
        });

        // Calculate total monthly spending
        const totalSpent = expenses.reduce(
            (total, expense) => total + expense.amount,
            0
        );

        const remainingBudget = budget.totalBudget - totalSpent;

        const spendingPercentage =
            (totalSpent / budget.totalBudget) * 100;

        // Overall budget alert
        let alert = "Normal";

        if (spendingPercentage >= 100) {
            alert = "Budget Exceeded";
        } else if (spendingPercentage >= 90) {
            alert = "High Spending";
        } else if (spendingPercentage >= 75) {
            alert = "Warning";
        } else if (spendingPercentage >= 50) {
            alert = "Half Budget Used";
        }

        // Calculate category-wise spending
        const categoryStatus = (budget.categoryBudgets || []).map(
            (categoryBudget) => {

                const categoryExpenses = expenses.filter(
                    (expense) =>
                        expense.category === categoryBudget.category
                );

                const categorySpent = categoryExpenses.reduce(
                    (total, expense) => total + expense.amount,
                    0
                );

                const categoryRemaining =
                    categoryBudget.amount - categorySpent;

                const categoryPercentage =
                    categoryBudget.amount > 0
                        ? (categorySpent / categoryBudget.amount) * 100
                        : 0;

                let categoryAlert = "Normal";

                if (categoryPercentage >= 100) {
                    categoryAlert = "Budget Exceeded";
                } else if (categoryPercentage >= 90) {
                    categoryAlert = "High Spending";
                } else if (categoryPercentage >= 75) {
                    categoryAlert = "Warning";
                } else if (categoryPercentage >= 50) {
                    categoryAlert = "Half Budget Used";
                }

                return {
                    category: categoryBudget.category,
                    budget: categoryBudget.amount,
                    spent: categorySpent,
                    remaining: categoryRemaining,
                    percentage: Number(categoryPercentage.toFixed(2)),
                    alert: categoryAlert
                };
            }
        );

        res.status(200).json({
            success: true,
            data: {
                totalBudget: budget.totalBudget,
                totalSpent,
                remainingBudget,
                spendingPercentage: Number(
                    spendingPercentage.toFixed(2)
                ),
                alert,
                categoryStatus
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// 3. DELETE MONTHLY BUDGET
export const deleteBudget = async (req, res) => {
    try {
        const { month, year } = req.body;
        const userId = req.userId;

        const numericMonth = Number(month);
        const numericYear = Number(year);

        if (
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

        const budget = await Budget.findOneAndDelete({
            userId,
            month: numericMonth,
            year: numericYear
        });

        if (!budget) {
            return res.status(404).json({
                success: false,
                message: "Budget not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Budget deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};