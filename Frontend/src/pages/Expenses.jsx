import { useEffect, useState } from "react";
import API from "../services/api";
import Sidebar from "../components/Sidebar";
import { Link } from "react-router-dom";
import {
    Search,
    Pencil,
    Trash2,
    X,
    Save
} from "lucide-react";

function Expenses() {
    const [expenses, setExpenses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("");
    const [paymentMethod, setPaymentMethod] = useState("");
    const [sort, setSort] = useState("latest");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");

    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState({
        currentPage: 1,
        totalPages: 1,
        totalExpenses: 0
    });

    const [editingExpense, setEditingExpense] = useState(null);
    const [editData, setEditData] = useState({
        title: "",
        amount: "",
        category: "",
        paymentMethod: "",
        date: "",
        description: ""
    });

    const [saving, setSaving] = useState(false);

    // FETCH EXPENSES
    const fetchExpenses = async () => {
        setLoading(true);
        setError("");

        try {
            const response = await API.get("/expenses", {
                params: {
                    page,
                    limit: 10,
                    category: category || undefined,
                    paymentMethod: paymentMethod || undefined,
                    startDate: startDate || undefined,
                    endDate: endDate || undefined,
                    sort
                }
            });

            setExpenses(response.data.data || []);

            setPagination(
                response.data.pagination || {
                    currentPage: 1,
                    totalPages: 1,
                    totalExpenses: 0
                }
            );

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to load expenses."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchExpenses();
    }, [page, category, paymentMethod, sort, startDate, endDate]);

    // SEARCH
    const filteredExpenses = expenses.filter((expense) =>
        expense.title.toLowerCase().includes(search.toLowerCase())
    );

    // OPEN EDIT FORM
    const handleEdit = (expense) => {
        setEditingExpense(expense._id);

        setEditData({
            title: expense.title,
            amount: expense.amount,
            category: expense.category,
            paymentMethod: expense.paymentMethod,
            date: expense.date
                ? new Date(expense.date).toISOString().split("T")[0]
                : "",
            description: expense.description || ""
        });

        setError("");
        setSuccess("");
    };

    // EDIT INPUT
    const handleEditChange = (e) => {
        setEditData({
            ...editData,
            [e.target.name]: e.target.value
        });
    };

    // UPDATE EXPENSE
    const handleUpdate = async (e) => {
        e.preventDefault();

        setSaving(true);
        setError("");
        setSuccess("");

        try {
            await API.put(`/expenses/${editingExpense}`, {
                ...editData,
                amount: Number(editData.amount)
            });

            setSuccess("Expense updated successfully!");
            setEditingExpense(null);

            await fetchExpenses();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to update expense."
            );
        } finally {
            setSaving(false);
        }
    };

    // DELETE EXPENSE
    const handleDelete = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this expense?"
        );

        if (!confirmDelete) return;

        setError("");
        setSuccess("");

        try {
            await API.delete(`/expenses/${id}`);

            setSuccess("Expense deleted successfully!");

            if (expenses.length === 1 && page > 1) {
                setPage(page - 1);
            } else {
                await fetchExpenses();
            }

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to delete expense."
            );
        }
    };

    // RESET FILTERS
    const resetFilters = () => {
        setSearch("");
        setCategory("");
        setPaymentMethod("");
        setSort("latest");
        setStartDate("");
        setEndDate("");
        setPage(1);
    };

    const inputStyle = {
        borderRadius: "10px",
        border: "1px solid #dcdcf5",
        padding: "10px"
    };

    return (
        <div className="d-flex" style={{ minHeight: "100vh" }}>
            <Sidebar />

            <div className="container-fluid p-4">

                {/* HEADER */}
                <div className="d-flex justify-content-between align-items-center flex-wrap mb-4">
                    <div>
                        <h2 className="fw-bold">My Expenses</h2>
                        <p className="text-muted mb-0">
                            Manage all your expenses here.
                        </p>
                    </div>

                    <Link
                        to="/add-expense"
                        className="btn text-white mt-2"
                        style={{
                            background: "linear-gradient(90deg, #4f46e5, #818cf8)",
                            borderRadius: "10px",
                            padding: "10px 20px"
                        }}
                    >
                        + Add Expense
                    </Link>
                </div>

                {/* ALERTS */}
                {error && (
                    <div className="alert alert-danger">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="alert alert-success">
                        {success}
                    </div>
                )}

                {/* EDIT FORM */}
                {editingExpense && (
                    <div className="card p-4 mb-4">

                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <h4 className="fw-bold mb-0">
                                Edit Expense
                            </h4>

                            <button
                                className="btn btn-light"
                                onClick={() => setEditingExpense(null)}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleUpdate}>
                            <div className="row g-3">

                                <div className="col-md-6">
                                    <label className="form-label">
                                        Title
                                    </label>
                                    <input
                                        type="text"
                                        name="title"
                                        className="form-control"
                                        style={inputStyle}
                                        value={editData.title}
                                        onChange={handleEditChange}
                                        required
                                    />
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label">
                                        Amount (₹)
                                    </label>
                                    <input
                                        type="number"
                                        name="amount"
                                        className="form-control"
                                        style={inputStyle}
                                        value={editData.amount}
                                        onChange={handleEditChange}
                                        min="0.01"
                                        step="0.01"
                                        required
                                    />
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label">
                                        Category
                                    </label>
                                    <select
                                        name="category"
                                        className="form-select"
                                        style={inputStyle}
                                        value={editData.category}
                                        onChange={handleEditChange}
                                        required
                                    >
                                        {[
                                            "Food",
                                            "Shopping",
                                            "Travel",
                                            "Bills",
                                            "Entertainment",
                                            "Healthcare",
                                            "Education",
                                            "Other"
                                        ].map((item) => (
                                            <option key={item} value={item}>
                                                {item}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label">
                                        Payment Method
                                    </label>
                                    <select
                                        name="paymentMethod"
                                        className="form-select"
                                        style={inputStyle}
                                        value={editData.paymentMethod}
                                        onChange={handleEditChange}
                                        required
                                    >
                                        {[
                                            "Cash",
                                            "UPI",
                                            "Card",
                                            "Net Banking"
                                        ].map((item) => (
                                            <option key={item} value={item}>
                                                {item}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label">
                                        Date
                                    </label>
                                    <input
                                        type="date"
                                        name="date"
                                        className="form-control"
                                        style={inputStyle}
                                        value={editData.date}
                                        onChange={handleEditChange}
                                        required
                                    />
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label">
                                        Description
                                    </label>
                                    <input
                                        type="text"
                                        name="description"
                                        className="form-control"
                                        style={inputStyle}
                                        value={editData.description}
                                        onChange={handleEditChange}
                                    />
                                </div>

                                <div className="col-12">
                                    <button
                                        type="submit"
                                        className="btn text-white"
                                        disabled={saving}
                                        style={{
                                            background: "#6366f1"
                                        }}
                                    >
                                        <Save size={17} className="me-2" />
                                        {saving ? "Saving..." : "Save Changes"}
                                    </button>
                                </div>

                            </div>
                        </form>
                    </div>
                )}

                {/* FILTERS */}
                <div className="card p-3 mb-4">
                    <h5 className="fw-bold mb-3">
                        Search & Filters
                    </h5>

                    <div className="row g-3">

                        <div className="col-lg-4">
                            <label className="form-label">
                                Search by Title
                            </label>

                            <div className="input-group">
                                <span className="input-group-text bg-white">
                                    <Search size={18} />
                                </span>

                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Search expense..."
                                    style={inputStyle}
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="col-lg-2 col-md-4">
                            <label className="form-label">
                                Category
                            </label>

                            <select
                                className="form-select"
                                style={inputStyle}
                                value={category}
                                onChange={(e) => {
                                    setCategory(e.target.value);
                                    setPage(1);
                                }}
                            >
                                <option value="">All Categories</option>
                                {[
                                    "Food",
                                    "Shopping",
                                    "Travel",
                                    "Bills",
                                    "Entertainment",
                                    "Healthcare",
                                    "Education",
                                    "Other"
                                ].map((item) => (
                                    <option key={item} value={item}>
                                        {item}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="col-lg-2 col-md-4">
                            <label className="form-label">
                                Payment
                            </label>

                            <select
                                className="form-select"
                                style={inputStyle}
                                value={paymentMethod}
                                onChange={(e) => {
                                    setPaymentMethod(e.target.value);
                                    setPage(1);
                                }}
                            >
                                <option value="">All Methods</option>
                                <option value="Cash">Cash</option>
                                <option value="UPI">UPI</option>
                                <option value="Card">Card</option>
                                <option value="Net Banking">Net Banking</option>
                            </select>
                        </div>

                        <div className="col-lg-2 col-md-4">
                            <label className="form-label">
                                Sort By
                            </label>

                            <select
                                className="form-select"
                                style={inputStyle}
                                value={sort}
                                onChange={(e) => setSort(e.target.value)}
                            >
                                <option value="latest">Latest</option>
                                <option value="oldest">Oldest</option>
                                <option value="highest">Highest Amount</option>
                                <option value="lowest">Lowest Amount</option>
                            </select>
                        </div>

                        <div className="col-lg-2 d-flex align-items-end">
                            <button
                                className="btn btn-outline-secondary w-100"
                                onClick={resetFilters}
                            >
                                Reset Filters
                            </button>
                        </div>

                        <div className="col-md-6">
                            <label className="form-label">
                                Start Date
                            </label>
                            <input
                                type="date"
                                className="form-control"
                                style={inputStyle}
                                value={startDate}
                                onChange={(e) => {
                                    setStartDate(e.target.value);
                                    setPage(1);
                                }}
                            />
                        </div>

                        <div className="col-md-6">
                            <label className="form-label">
                                End Date
                            </label>
                            <input
                                type="date"
                                className="form-control"
                                style={inputStyle}
                                value={endDate}
                                onChange={(e) => {
                                    setEndDate(e.target.value);
                                    setPage(1);
                                }}
                            />
                        </div>

                    </div>
                </div>

                {/* EXPENSE TABLE */}
                <div className="card shadow-sm">
                    <div className="card-body">

                        <h5 className="fw-bold mb-3">
                            Expense List
                        </h5>

                        {loading ? (
                            <p>Loading expenses...</p>
                        ) : filteredExpenses.length === 0 ? (
                            <p className="text-muted mt-3">
                                No expenses found.
                            </p>
                        ) : (
                            <div className="table-responsive">
                                <table className="table table-hover align-middle">
                                    <thead>
                                        <tr>
                                            <th>Title</th>
                                            <th>Category</th>
                                            <th>Payment</th>
                                            <th>Amount</th>
                                            <th>Date</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {filteredExpenses.map((expense) => (
                                            <tr key={expense._id}>
                                                <td className="fw-semibold">
                                                    {expense.title}
                                                </td>

                                                <td>{expense.category}</td>

                                                <td>{expense.paymentMethod}</td>

                                                <td className="fw-bold">
                                                    ₹{expense.amount}
                                                </td>

                                                <td>
                                                    {new Date(
                                                        expense.date
                                                    ).toLocaleDateString()}
                                                </td>

                                                <td>
                                                    <div className="d-flex gap-2">
                                                        <button
                                                            className="btn btn-sm btn-outline-primary"
                                                            title="Edit"
                                                            onClick={() => handleEdit(expense)}
                                                        >
                                                            <Pencil size={16} />
                                                        </button>

                                                        <button
                                                            className="btn btn-sm btn-outline-danger"
                                                            title="Delete"
                                                            onClick={() => handleDelete(expense._id)}
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {/* PAGINATION */}
                        {!loading && pagination.totalPages > 1 && (
                            <div className="d-flex justify-content-between align-items-center flex-wrap mt-3">

                                <span className="text-muted">
                                    Page {pagination.currentPage} of {pagination.totalPages}
                                </span>

                                <div className="d-flex gap-2">
                                    <button
                                        className="btn btn-outline-primary"
                                        disabled={page <= 1}
                                        onClick={() => setPage(page - 1)}
                                    >
                                        Previous
                                    </button>

                                    <button
                                        className="btn btn-outline-primary"
                                        disabled={page >= pagination.totalPages}
                                        onClick={() => setPage(page + 1)}
                                    >
                                        Next
                                    </button>
                                </div>

                            </div>
                        )}

                        {!loading && (
                            <p className="text-muted small mt-3 mb-0">
                                Total Expenses: {pagination.totalExpenses}
                            </p>
                        )}

                    </div>
                </div>

            </div>
        </div>
    );
}

export default Expenses;