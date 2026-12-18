import { GoogleGenAI } from "@google/genai";
import Expense from "../models/Expense.js";
import Budget from "../models/Budget.js";

export const chatWithAI = async (req, res) => {
    try {
        const { message } = req.body;

        if (typeof message !== "string" || !message.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please enter a message."
            });
        }

        // Logged-in user's ID
        const userId = req.userId;

        // Current month and year
        const now = new Date();
        const month = now.getMonth() + 1;
        const year = now.getFullYear();

        const startDate = new Date(year, month - 1, 1);
        const endDate = new Date(year, month, 1);

        // Fetch current month's expenses
        const expenses = await Expense.find({
            userId,
            date: {
                $gte: startDate,
                $lt: endDate
            }
        }).sort({ date: -1 });

        // Calculate total spending
        const totalSpent = expenses.reduce(
            (total, expense) => total + expense.amount,
            0
        );

        // Category-wise spending
        const categorySpending = {};

        expenses.forEach((expense) => {
            categorySpending[expense.category] =
                (categorySpending[expense.category] || 0) +
                expense.amount;
        });

        // Highest expense
        const highestExpense = expenses.reduce(
            (highest, expense) =>
                !highest || expense.amount > highest.amount
                    ? expense
                    : highest,
            null
        );

        // Fetch current month's budget
        const budget = await Budget.findOne({
            userId,
            month,
            year
        });

        const totalBudget = budget?.totalBudget || 0;

        const remainingBudget = budget
            ? totalBudget - totalSpent
            : null;

        // Category budget analysis
        const categoryBudgetAnalysis = budget
            ? budget.categoryBudgets.map((item) => ({
                category: item.category,
                budget: item.amount,
                spent: categorySpending[item.category] || 0,
                remaining:
                    item.amount -
                    (categorySpending[item.category] || 0)
            }))
            : [];

        // Prepare financial data for AI
        const financialData = {
            month,
            year,
            currency: "INR",
            totalExpenses: expenses.length,
            totalSpent,
            totalBudget,
            remainingBudget,
            categorySpending,
            categoryBudgetAnalysis,
            highestExpense: highestExpense
                ? {
                    title: highestExpense.title,
                    amount: highestExpense.amount,
                    category: highestExpense.category,
                    date: highestExpense.date
                }
                : null,
            recentExpenses: expenses.slice(0, 10).map((expense) => ({
                title: expense.title,
                amount: expense.amount,
                category: expense.category,
                date: expense.date
            }))
        };

        // Gemini AI
        const ai = new GoogleGenAI({
            apiKey: process.env.GEMINI_API_KEY
        });

        const response = await ai.models.generateContent({
            model: "gemini-3.8-flash",
            contents: `
                User's question:
                ${message}

                User's actual financial data:
                ${JSON.stringify(financialData)}
            `,
            config: {
                systemInstruction: `
                    You are Expense Assistant, an AI assistant
                    inside a personal expense tracking application.

                    You receive actual financial data from MongoDB.

                    RULES:
                    1. Answer using the provided financial data.
                    2. Never invent expenses, budgets or amounts.
                    3. If budget is 0, explain that no budget is set.
                    4. If there are no expenses, clearly mention it.
                    5. Calculate remaining budget accurately.
                    6. Give practical expense-saving suggestions.
                    7. Respond in simple English or Hinglish,
                       depending on the user's language.
                    8. Use ₹ for Indian currency.
                    9. Keep answers clear and easy to understand.
                    10. Never guarantee investment returns.
                `
            }
        });

        res.status(200).json({
            success: true,
            reply: response.text
        });

    } catch (error) {
        console.error("Chatbot Error:", error);

        res.status(500).json({
            success: false,
            message: "AI assistant is temporarily unavailable."
        });
    }
};