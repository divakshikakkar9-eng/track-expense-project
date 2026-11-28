import mongoose from "mongoose";

const budgetSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    month: {
        type: Number,
        required: true,
        min: 1,
        max: 12
    },

    year: {
        type: Number,
        required: true
    },

    totalBudget: {
        type: Number,
        required: true,
        min: 1
    },

    categoryBudgets: [
        {
            category: {
                type: String,
                required: true,
                trim: true
            },

            amount: {
                type: Number,
                required: true,
                min: 1
            }
        }
    ]

}, { timestamps: true });

// Prevent duplicate monthly budgets for the same user
budgetSchema.index(
    { userId: 1, month: 1, year: 1 },
    { unique: true }
);

const Budget = mongoose.model("Budget", budgetSchema);

export default Budget;