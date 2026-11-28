import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    Wallet,
    TrendingUp,
    TrendingDown,
    Plus,
    CalendarDays,
    IndianRupee,
    PiggyBank
} from "lucide-react";

import {
    PieChart,
    Pie,
    Cell,
    Tooltip,
    Legend,
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid
} from "recharts";

import Sidebar from "../components/Sidebar";
import API from "../services/api";

const CHART_COLORS = [
    "#6366f1",
    "#8b5cf6",
    "#ec4899",
    "#f59e0b",
    "#10b981",
    "#06b6d4",
    "#f97316"
];

function Dashboard() {

    const [summary, setSummary] = useState({
        totalExpenses: 0,
        totalSpent: 0,
        highestExpense: 0
    });

    const [monthlyAnalytics, setMonthlyAnalytics] = useState({
        totalExpenses: 0,
        totalSpent: 0,
        month: new Date().getMonth() + 1,
        year: new Date().getFullYear()
    });

    const [recentExpenses, setRecentExpenses] = useState([]);
    const [highestExpense, setHighestExpense] = useState(null);
    const [categoryAnalytics, setCategoryAnalytics] = useState([]);
    const [monthlyTrend, setMonthlyTrend] = useState([]);
    const [budgetStatus, setBudgetStatus] = useState(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const currentMonth = new Date().getMonth() + 1;
    const currentYear = new Date().getFullYear();

    const formatAmount = (amount) => {
        return Number(amount || 0).toLocaleString("en-IN", {
            maximumFractionDigits: 2
        });
    };

    const getMonthName = (month) => {
        return new Date(2000, month - 1).toLocaleString("en-IN", {
            month: "short"
        });
    };

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {

        try {
            setLoading(true);
            setError("");

            // Last 6 months requests
            const monthlyRequests = [];

            for (let i = 5; i >= 0; i--) {

                const date = new Date(
                    currentYear,
                    currentMonth - 1 - i,
                    1
                );

                const month = date.getMonth() + 1;
                const year = date.getFullYear();

                monthlyRequests.push(
                    API.get(
                        `/dashboard/monthly-analytics?month=${month}&year=${year}`
                    )
                );
            }

            // Main dashboard requests
            const [
                summaryResponse,
                recentResponse,
                monthlyResponse,
                categoryResponse,
                ...trendResponses
            ] = await Promise.all([
                API.get("/dashboard/summary"),
                API.get("/dashboard/recent-expenses"),
                API.get(
                    `/dashboard/monthly-analytics?month=${currentMonth}&year=${currentYear}`
                ),
                API.get("/dashboard/category-analytics"),
                ...monthlyRequests
            ]);

            setSummary(summaryResponse.data.data);

            setRecentExpenses(
                recentResponse.data.data || []
            );

            setMonthlyAnalytics(monthlyResponse.data.data);

            setCategoryAnalytics(
                categoryResponse.data.data || []
            );

            // Monthly trend data
            const trendData = trendResponses.map((response) => {

                const data = response.data.data;

                return {
                    month: getMonthName(data.month),
                    totalSpent: Number(data.totalSpent || 0)
                };
            });

            setMonthlyTrend(trendData);

            // Highest Expense
            try {

                const highestResponse = await API.get(
                    "/dashboard/highest-expense"
                );

                setHighestExpense(
                    highestResponse.data.data || null
                );

            } catch (highestError) {

                if (highestError.response?.status === 404) {
                    setHighestExpense(null);
                } else {
                    throw highestError;
                }
            }

            // Budget Status
            try {

                const budgetResponse = await API.get(
                    `/budgets/status?month=${currentMonth}&year=${currentYear}`
                );

                setBudgetStatus(
                    budgetResponse.data.data || null
                );

            } catch (budgetError) {

                if (budgetError.response?.status === 404) {
                    setBudgetStatus(null);
                } else {
                    throw budgetError;
                }
            }

        } catch (err) {

            console.error("Dashboard Error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load dashboard data."
            );

        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="d-flex">
                <Sidebar />

                <div className="flex-grow-1 p-5 text-center">
                    <div className="spinner-border text-primary"></div>
                    <h5 className="mt-3">Loading Dashboard...</h5>
                </div>
            </div>
        );
    }

    return (

        <div className="d-flex">

            <Sidebar />

            <div
                className="flex-grow-1 p-4"
                style={{ minWidth: 0 }}
            >

                {/* Header */}

                <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">

                    <div>
                        <h2 className="fw-bold mb-1">
                            Dashboard
                        </h2>

                        <p className="text-muted mb-0">
                            Welcome back! Here's your expense overview.
                        </p>
                    </div>

                    <Link
                        to="/add-expense"
                        className="btn btn-primary d-flex align-items-center gap-2"
                    >
                        <Plus size={18} />
                        Add Expense
                    </Link>

                </div>

                {error && (
                    <div className="alert alert-danger">
                        {error}
                    </div>
                )}

                {/* Summary Cards */}

                <div className="row g-4 mb-4">

                    <div className="col-md-4">

                        <div className="card border-0 shadow-sm rounded-4 p-3 h-100">

                            <div className="d-flex justify-content-between align-items-center">

                                <div>
                                    <p className="text-muted mb-2">
                                        Total Expenses
                                    </p>

                                    <h3 className="fw-bold mb-0">
                                        {summary.totalExpenses || 0}
                                    </h3>
                                </div>

                                <div className="bg-primary bg-opacity-10 p-3 rounded-4 text-primary">
                                    <Wallet size={28} />
                                </div>

                            </div>

                        </div>

                    </div>

                    <div className="col-md-4">

                        <div className="card border-0 shadow-sm rounded-4 p-3 h-100">

                            <div className="d-flex justify-content-between align-items-center">

                                <div>
                                    <p className="text-muted mb-2">
                                        Total Money Spent
                                    </p>

                                    <h3 className="fw-bold mb-0">
                                        ₹{formatAmount(summary.totalSpent)}
                                    </h3>
                                </div>

                                <div className="bg-danger bg-opacity-10 p-3 rounded-4 text-danger">
                                    <TrendingDown size={28} />
                                </div>

                            </div>

                        </div>

                    </div>

                    <div className="col-md-4">

                        <div className="card border-0 shadow-sm rounded-4 p-3 h-100">

                            <div className="d-flex justify-content-between align-items-center">

                                <div>
                                    <p className="text-muted mb-2">
                                        Highest Expense
                                    </p>

                                    <h3 className="fw-bold mb-0">
                                        ₹{formatAmount(summary.highestExpense)}
                                    </h3>
                                </div>

                                <div className="bg-success bg-opacity-10 p-3 rounded-4 text-success">
                                    <TrendingUp size={28} />
                                </div>

                            </div>

                        </div>

                    </div>

                </div>

                {/* Monthly Overview */}

                <div className="card border-0 shadow-sm rounded-4 p-4 mb-4">

                    <h5 className="fw-bold mb-3">
                        <CalendarDays
                            size={20}
                            className="me-2 text-primary"
                        />
                        Monthly Overview
                    </h5>

                    <div className="row g-3">

                        <div className="col-md-4">
                            <p className="text-muted mb-1">
                                Month
                            </p>

                            <h5 className="fw-bold">
                                {getMonthName(monthlyAnalytics.month)} {monthlyAnalytics.year}
                            </h5>
                        </div>

                        <div className="col-md-4">
                            <p className="text-muted mb-1">
                                Monthly Expenses
                            </p>

                            <h5 className="fw-bold">
                                {monthlyAnalytics.totalExpenses || 0}
                            </h5>
                        </div>

                        <div className="col-md-4">
                            <p className="text-muted mb-1">
                                Monthly Spending
                            </p>

                            <h5 className="fw-bold text-danger">
                                ₹{formatAmount(monthlyAnalytics.totalSpent)}
                            </h5>
                        </div>

                    </div>

                </div>

                {/* Highest Expense Details */}

                <div className="card border-0 shadow-sm rounded-4 p-4 mb-4">

                    <h5 className="fw-bold mb-3">
                        Highest Expense Details
                    </h5>

                    {highestExpense ? (

                        <div className="p-3 rounded-3 bg-light">

                            <div className="d-flex justify-content-between flex-wrap gap-3">

                                <div>
                                    <h6 className="fw-bold mb-1">
                                        {highestExpense.title}
                                    </h6>

                                    <p className="text-muted mb-1">
                                        {highestExpense.category}
                                    </p>

                                    <small className="text-muted">
                                        {highestExpense.date
                                            ? new Date(highestExpense.date).toLocaleDateString("en-IN")
                                            : ""}
                                    </small>
                                </div>

                                <div className="text-end">
                                    <h5 className="fw-bold text-danger">
                                        ₹{formatAmount(highestExpense.amount)}
                                    </h5>

                                    <small className="text-muted">
                                        {highestExpense.paymentMethod}
                                    </small>
                                </div>

                            </div>

                        </div>

                    ) : (

                        <p className="text-muted mb-0">
                            No highest expense available yet.
                        </p>

                    )}

                </div>

                {/* Budget Overview */}

                <div className="card border-0 shadow-sm rounded-4 p-4 mb-4">

                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">

                        <h5 className="fw-bold mb-0">
                            <PiggyBank
                                size={21}
                                className="me-2 text-primary"
                            />
                            Budget Overview
                        </h5>

                        <Link
                            to="/budgets"
                            className="btn btn-outline-primary btn-sm"
                        >
                            Manage Budget
                        </Link>

                    </div>

                    {budgetStatus ? (

                        <>

                            <div className="row g-3 mb-3">

                                <div className="col-md-4">
                                    <p className="text-muted mb-1">
                                        Total Budget
                                    </p>

                                    <h5 className="fw-bold">
                                        ₹{formatAmount(budgetStatus.totalBudget)}
                                    </h5>
                                </div>

                                <div className="col-md-4">
                                    <p className="text-muted mb-1">
                                        Total Spent
                                    </p>

                                    <h5 className="fw-bold text-danger">
                                        ₹{formatAmount(budgetStatus.totalSpent)}
                                    </h5>
                                </div>

                                <div className="col-md-4">
                                    <p className="text-muted mb-1">
                                        Remaining Budget
                                    </p>

                                    <h5 className="fw-bold text-success">
                                        ₹{formatAmount(budgetStatus.remainingBudget)}
                                    </h5>
                                </div>

                            </div>

                            <div className="d-flex justify-content-between mb-2">

                                <span className="fw-semibold">
                                    Budget Usage
                                </span>

                                <span className="fw-bold">
                                    {formatAmount(budgetStatus.spendingPercentage)}%
                                </span>

                            </div>

                            <div
                                className="progress rounded-pill"
                                style={{ height: "12px" }}
                            >

                                <div
                                    className="progress-bar bg-primary rounded-pill"
                                    role="progressbar"
                                    style={{
                                        width: `${Math.min(
                                            Number(budgetStatus.spendingPercentage || 0),
                                            100
                                        )}%`
                                    }}
                                ></div>

                            </div>

                            <p className="mt-3 mb-0 text-muted">
                                Budget Status:{" "}
                                <strong className="text-primary">
                                    {budgetStatus.alert || "Normal"}
                                </strong>
                            </p>

                        </>

                    ) : (

                        <div className="text-center py-3">

                            <p className="text-muted">
                                No budget set for this month.
                            </p>

                            <Link
                                to="/budgets"
                                className="btn btn-primary btn-sm"
                            >
                                Set Your Budget
                            </Link>

                        </div>

                    )}

                </div>

                {/* Charts */}

                <div className="row g-4 mb-4">

                    {/* Monthly Bar Chart */}

                    <div className="col-lg-7">

                        <div className="card border-0 shadow-sm rounded-4 p-4 h-100">

                            <h5 className="fw-bold mb-4">
                                Monthly Expense Trend
                            </h5>

                            {monthlyTrend.length > 0 ? (

                                <ResponsiveContainer width="100%" height={300}>

                                    <BarChart data={monthlyTrend}>

                                        <CartesianGrid
                                            strokeDasharray="3 3"
                                            vertical={false}
                                        />

                                        <XAxis dataKey="month" />

                                        <YAxis />

                                        <Tooltip
                                            formatter={(value) => `₹${formatAmount(value)}`}
                                        />

                                        <Bar
                                            dataKey="totalSpent"
                                            fill="#6366f1"
                                            radius={[8, 8, 0, 0]}
                                        />

                                    </BarChart>

                                </ResponsiveContainer>

                            ) : (

                                <p className="text-muted">
                                    No monthly data available.
                                </p>

                            )}

                        </div>

                    </div>

                    {/* Category Pie Chart */}

                    <div className="col-lg-5">

                        <div className="card border-0 shadow-sm rounded-4 p-4 h-100">

                            <h5 className="fw-bold mb-4">
                                Category-wise Expenses
                            </h5>

                            {categoryAnalytics.length > 0 ? (

                                <ResponsiveContainer width="100%" height={300}>

                                    <PieChart>

                                        <Pie
                                            data={categoryAnalytics}
                                            dataKey="totalAmount"
                                            nameKey="_id"
                                            cx="50%"
                                            cy="45%"
                                            outerRadius={90}
                                            label
                                        >

                                            {categoryAnalytics.map((entry, index) => (

                                                <Cell
                                                    key={`cell-${index}`}
                                                    fill={CHART_COLORS[index % CHART_COLORS.length]}
                                                />

                                            ))}

                                        </Pie>

                                        <Tooltip
                                            formatter={(value) => `₹${formatAmount(value)}`}
                                        />

                                        <Legend />

                                    </PieChart>

                                </ResponsiveContainer>

                            ) : (

                                <p className="text-muted">
                                    No category data available.
                                </p>

                            )}

                        </div>

                    </div>

                </div>

                {/* Recent Expenses */}

                <div className="card border-0 shadow-sm rounded-4 p-4">

                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">

                        <h5 className="fw-bold mb-0">
                            Recent Expenses
                        </h5>

                        <Link
                            to="/expenses"
                            className="btn btn-outline-primary btn-sm"
                        >
                            View All
                        </Link>

                    </div>

                    {recentExpenses.length > 0 ? (

                        <div className="table-responsive">

                            <table className="table align-middle">

                                <thead>
                                    <tr>
                                        <th>Title</th>
                                        <th>Category</th>
                                        <th>Date</th>
                                        <th>Payment</th>
                                        <th className="text-end">Amount</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {recentExpenses.map((expense) => (

                                        <tr key={expense._id}>

                                            <td className="fw-semibold">
                                                {expense.title}
                                            </td>

                                            <td>
                                                {expense.category}
                                            </td>

                                            <td>
                                                {expense.date
                                                    ? new Date(expense.date).toLocaleDateString("en-IN")
                                                    : "-"}
                                            </td>

                                            <td>
                                                {expense.paymentMethod}
                                            </td>

                                            <td className="text-end fw-bold text-danger">
                                                ₹{formatAmount(expense.amount)}
                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        </div>

                    ) : (

                        <p className="text-muted mb-0">
                            No expenses added yet.
                        </p>

                    )}

                </div>

            </div>

        </div>

    );
}

export default Dashboard;