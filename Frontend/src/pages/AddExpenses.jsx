import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import Sidebar from "../components/Sidebar";
import {
    Wallet,
    ArrowLeft,
    PlusCircle,
    IndianRupee,
    CalendarDays,
    FileText
} from "lucide-react";

function AddExpense() {
    const navigate = useNavigate();

    const today = new Date().toISOString().split("T")[0];

    const [formData, setFormData] = useState({
        title: "",
        amount: "",
        category: "",
        paymentMethod: "",
        date: today,
        description: ""
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");

        if (Number(formData.amount) <= 0) {
            setError("Amount must be greater than zero.");
            return;
        }

        try {
            setLoading(true);

            await API.post("/expenses", {
                ...formData,
                amount: Number(formData.amount)
            });

            navigate("/expenses");

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to add expense. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    const inputStyle = {
        borderRadius: "10px",
        border: "1px solid #dcdcf5",
        padding: "12px"
    };

    return (
        <div className="d-flex" style={{ minHeight: "100vh" }}>
            <Sidebar />

            <div className="container-fluid p-4">

                {/* HEADER */}
                <div className="d-flex justify-content-between align-items-center flex-wrap mb-4">

                    <div>
                        <h2 className="fw-bold">
                            Add New Expense
                        </h2>

                        <p className="text-muted mb-0">
                            Record and manage your spending.
                        </p>
                    </div>

                    <button
                        className="btn btn-outline-primary mt-2"
                        onClick={() => navigate("/expenses")}
                    >
                        <ArrowLeft size={17} className="me-2" />
                        Back to Expenses
                    </button>

                </div>

                {/* FORM CARD */}
                <div
                    className="card p-4"
                    style={{
                        maxWidth: "850px",
                        borderRadius: "18px"
                    }}
                >

                    <div className="d-flex align-items-center gap-3 mb-4">

                        <div
                            className="rounded-3 p-3"
                            style={{
                                background: "#eef2ff",
                                color: "#4f46e5"
                            }}
                        >
                            <Wallet size={28} />
                        </div>

                        <div>
                            <h4 className="fw-bold mb-1">
                                Expense Details
                            </h4>

                            <p className="text-muted mb-0">
                                Fill in the information below.
                            </p>
                        </div>

                    </div>

                    {error && (
                        <div className="alert alert-danger">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>

                        <div className="row g-4">

                            {/* TITLE */}
                            <div className="col-md-6">

                                <label className="form-label fw-semibold">
                                    Expense Title *
                                </label>

                                <input
                                    type="text"
                                    name="title"
                                    className="form-control"
                                    style={inputStyle}
                                    placeholder="e.g. Grocery Shopping"
                                    value={formData.title}
                                    onChange={handleChange}
                                    maxLength={100}
                                    required
                                />

                            </div>

                            {/* AMOUNT */}
                            <div className="col-md-6">

                                <label className="form-label fw-semibold">
                                    Amount (₹) *
                                </label>

                                <div className="input-group">

                                    <span className="input-group-text bg-white">
                                        <IndianRupee size={17} />
                                    </span>

                                    <input
                                        type="number"
                                        name="amount"
                                        className="form-control"
                                        style={inputStyle}
                                        placeholder="Enter amount"
                                        value={formData.amount}
                                        onChange={handleChange}
                                        min="0.01"
                                        step="0.01"
                                        required
                                    />

                                </div>

                            </div>

                            {/* CATEGORY */}
                            <div className="col-md-6">

                                <label className="form-label fw-semibold">
                                    Category *
                                </label>

                                <select
                                    name="category"
                                    className="form-select"
                                    style={inputStyle}
                                    value={formData.category}
                                    onChange={handleChange}
                                    required
                                >

                                    <option value="">
                                        Select Category
                                    </option>

                                    <option value="Food">Food</option>
                                    <option value="Shopping">Shopping</option>
                                    <option value="Travel">Travel</option>
                                    <option value="Bills">Bills</option>
                                    <option value="Entertainment">Entertainment</option>
                                    <option value="Healthcare">Healthcare</option>
                                    <option value="Education">Education</option>
                                    <option value="Other">Other</option>

                                </select>

                            </div>

                            {/* PAYMENT */}
                            <div className="col-md-6">

                                <label className="form-label fw-semibold">
                                    Payment Method *
                                </label>

                                <select
                                    name="paymentMethod"
                                    className="form-select"
                                    style={inputStyle}
                                    value={formData.paymentMethod}
                                    onChange={handleChange}
                                    required
                                >

                                    <option value="">
                                        Select Payment Method
                                    </option>

                                    <option value="Cash">Cash</option>
                                    <option value="UPI">UPI</option>
                                    <option value="Card">Card</option>
                                    <option value="Net Banking">Net Banking</option>

                                </select>

                            </div>

                            {/* DATE */}
                            <div className="col-md-6">

                                <label className="form-label fw-semibold">
                                    Expense Date *
                                </label>

                                <div className="input-group">

                                    <span className="input-group-text bg-white">
                                        <CalendarDays size={17} />
                                    </span>

                                    <input
                                        type="date"
                                        name="date"
                                        className="form-control"
                                        style={inputStyle}
                                        value={formData.date}
                                        onChange={handleChange}
                                        required
                                    />

                                </div>

                            </div>

                            {/* DESCRIPTION */}
                            <div className="col-12">

                                <label className="form-label fw-semibold">
                                    Description
                                </label>

                                <textarea
                                    name="description"
                                    className="form-control"
                                    style={inputStyle}
                                    placeholder="Add some details about this expense..."
                                    rows="4"
                                    value={formData.description}
                                    onChange={handleChange}
                                    maxLength={500}
                                />

                            </div>

                        </div>

                        {/* BUTTONS */}
                        <div className="d-flex gap-3 mt-4 flex-wrap">

                            <button
                                type="submit"
                                className="btn text-white px-4 py-2"
                                disabled={loading}
                                style={{
                                    background: "linear-gradient(90deg, #4f46e5, #818cf8)",
                                    borderRadius: "10px"
                                }}
                            >

                                <PlusCircle size={18} className="me-2" />

                                {loading ? "Adding Expense..." : "Add Expense"}

                            </button>

                            <button
                                type="button"
                                className="btn btn-light px-4 py-2"
                                onClick={() => navigate("/expenses")}
                            >
                                Cancel
                            </button>

                        </div>

                    </form>

                </div>

            </div>
        </div>
    );
}

export default AddExpense;