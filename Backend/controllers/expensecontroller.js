import Expense from "../models/Expense.js";

// 1. ADD EXPENSE (POST)
export const addExpense = async (req, res) => {
    try {
        const {
            title,
            amount,
            category,
            paymentMethod,
            date,
            description
        } = req.body;

        // Required fields validation
        if (!title || !amount || !category || !paymentMethod) {
            return res.status(400).json({
                success: false,
                message: "Title, amount, category and payment method are required"
            });
        }

        // Title validation
        if (typeof title !== "string" || !title.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid title"
            });
        }

        // Amount validation
        if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Amount must be greater than zero"
            });
        }

        // Category validation
        if (typeof category !== "string" || !category.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid category"
            });
        }

        // Payment method validation
        if (typeof paymentMethod !== "string" || !paymentMethod.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid payment method"
            });
        }

        // Date validation
        if (date && Number.isNaN(new Date(date).getTime())) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid date"
            });
        }

        const expense = await Expense.create({
            userId: req.userId,
            title: title.trim(),
            amount: Number(amount),
            category: category.trim(),
            paymentMethod: paymentMethod.trim(),
            date,
            description
        });

        res.status(201).json({
            success: true,
            message: "Expense added successfully",
            data: expense
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// 2. GET ALL EXPENSES WITH FILTERING, SORTING AND PAGINATION
export const getExpenses = async (req, res) => {
    try {
        const {
            category,
            paymentMethod,
            startDate,
            endDate,
            sort
        } = req.query;

        // Pagination
        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.min(
            100,
            Math.max(1, Number(req.query.limit) || 10)
        );

        const skip = (page - 1) * limit;

        const filter = {
            userId: req.userId
        };

        // Category Filtering
        if (category) {
            filter.category = category;
        }

        // Payment Method Filtering
        if (paymentMethod) {
            filter.paymentMethod = paymentMethod;
        }

      // Date Filtering with Validation
if (startDate || endDate) {

    if (
        (startDate && Number.isNaN(new Date(startDate).getTime())) ||
        (endDate && Number.isNaN(new Date(endDate).getTime()))
    ) {
        return res.status(400).json({
            success: false,
            message: "Please provide valid startDate and endDate"
        });
    }

    if (
        startDate &&
        endDate &&
        new Date(startDate) > new Date(endDate)
    ) {
        return res.status(400).json({
            success: false,
            message: "startDate cannot be after endDate"
        });
    }

    filter.date = {};

    if (startDate) {
        filter.date.$gte = new Date(startDate);
    }

    if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        filter.date.$lte = end;
    }
}

        // Sorting
        let sortOption = {};

        if (sort === "latest") {
            sortOption = { date: -1 };
        } else if (sort === "oldest") {
            sortOption = { date: 1 };
        } else if (sort === "highest") {
            sortOption = { amount: -1 };
        } else if (sort === "lowest") {
            sortOption = { amount: 1 };
        } else {
            sortOption = { date: -1 };
        }

        // Fetch Expenses and Total Count
        const [expenses, totalExpenses] = await Promise.all([
            Expense.find(filter)
                .sort(sortOption)
                .skip(skip)
                .limit(limit),

            Expense.countDocuments(filter)
        ]);

        res.status(200).json({
            success: true,
            pagination: {
                currentPage: page,
                limit,
                totalExpenses,
                totalPages: Math.ceil(totalExpenses / limit)
            },
            count: expenses.length,
            data: expenses
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// 3. GET SINGLE EXPENSE BY ID
export const getExpenseById = async (req, res) => {
    try {
        const expense = await Expense.findOne({
            _id: req.params.id,
            userId: req.userId
        });

        if (!expense) {
            return res.status(404).json({
                success: false,
                message: "Expense not found"
            });
        }

        res.status(200).json({
            success: true,
            data: expense
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// 4. UPDATE EXPENSE WITH VALIDATION
export const updateExpense = async (req, res) => {
    try {
        const {
            title,
            amount,
            category,
            paymentMethod,
            date,
            description
        } = req.body;

        const updateData = {};

        // Title validation
        if (title !== undefined) {
            if (typeof title !== "string" || !title.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Please enter a valid title"
                });
            }
            updateData.title = title.trim();
        }

        // Amount validation
        if (amount !== undefined) {
            if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
                return res.status(400).json({
                    success: false,
                    message: "Amount must be greater than zero"
                });
            }
            updateData.amount = Number(amount);
        }

        // Category validation
        if (category !== undefined) {
            if (typeof category !== "string" || !category.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Please enter a valid category"
                });
            }
            updateData.category = category.trim();
        }

        // Payment method validation
        if (paymentMethod !== undefined) {
            if (typeof paymentMethod !== "string" || !paymentMethod.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Please enter a valid payment method"
                });
            }
            updateData.paymentMethod = paymentMethod.trim();
        }

        // Date validation
        if (date !== undefined) {
            if (Number.isNaN(new Date(date).getTime())) {
                return res.status(400).json({
                    success: false,
                    message: "Please enter a valid date"
                });
            }
            updateData.date = date;
        }

        if (description !== undefined) {
            updateData.description = description;
        }

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please provide at least one valid field to update"
            });
        }

        const expense = await Expense.findOneAndUpdate(
            {
                _id: req.params.id,
                userId: req.userId
            },
            updateData,
            {
                new: true,
                runValidators: true
            }
        );

        if (!expense) {
            return res.status(404).json({
                success: false,
                message: "Expense not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Expense updated successfully",
            data: expense
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// 5. DELETE EXPENSE
export const deleteExpense = async (req, res) => {
    try {
        const expense = await Expense.findOneAndDelete({
            _id: req.params.id,
            userId: req.userId
        });

        if (!expense) {
            return res.status(404).json({
                success: false,
                message: "Expense not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Expense deleted successfully"
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};