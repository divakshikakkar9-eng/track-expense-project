import { useEffect, useState } from "react";
import API from "../services/api";
import Sidebar from "../components/Sidebar";
import { Wallet, TrendingDown, PiggyBank } from "lucide-react";

const categories = [
    "Food",
    "Shopping",
    "Travel",
    "Bills",
    "Entertainment",
    "Healthcare",
    "Education",
    "Other"
];

function Budgets() {
    const today = new Date();

    const [month, setMonth] = useState(today.getMonth() + 1);
    const [year, setYear] = useState(today.getFullYear());

    const [totalBudget, setTotalBudget] = useState("");
    const [categoryBudgets, setCategoryBudgets] = useState({});
    const [budgetData, setBudgetData] = useState(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const fetchBudget = async () => {
        setLoading(true);
        setError("");

        try {
            const response = await API.get(
                `/budgets/status?month=${month}&year=${year}`
            );

            const data = response.data.data;

            setBudgetData(data);
            setTotalBudget(data.totalBudget || "");

            const updatedCategories = {};

            data.categoryStatus?.forEach((item) => {
                updatedCategories[item.category] = item.budget;
            });

            setCategoryBudgets(updatedCategories);

        } catch (error) {
            setBudgetData(null);
            setTotalBudget("");
            setCategoryBudgets({});

            if (error.response?.status !== 404) {
                setError(
                    error.response?.data?.message ||
                    "Unable to load budget."
                );
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBudget();
    }, [month, year]);

    const handleCategoryChange = (category, value) => {
        setCategoryBudgets({
            ...categoryBudgets,
            [category]: value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (!totalBudget || Number(totalBudget) <= 0) {
            setError("Enter a valid total monthly budget.");
            return;
        }

        const formattedCategories = Object.entries(categoryBudgets)
            .filter(([, amount]) => amount !== "" && Number(amount) > 0)
            .map(([category, amount]) => ({
                category,
                amount: Number(amount)
            }));

        setSaving(true);

        try {
            await API.post("/budgets", {
                month: Number(month),
                year: Number(year),
                totalBudget: Number(totalBudget),
                categoryBudgets: formattedCategories
            });

            setSuccess("Budget saved successfully!");
            await fetchBudget();

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to save budget."
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="d-flex">
            <Sidebar />

            <div className="container-fluid p-4">

                <div className="mb-4">
                    <h2 className="fw-bold">Monthly Budget</h2>
                    <p className="text-muted">
                        Set and manage your monthly spending limits.
                    </p>
                </div>

                <div className="card p-3 mb-4">
                    <label className="form-label fw-semibold">
                        Select Budget Month
                    </label>

                    <input
                        type="month"
                        className="form-control"
                        value={`${year}-${String(month).padStart(2, "0")}`}
                        onChange={(e) => {
                            const [selectedYear, selectedMonth] =
                                e.target.value.split("-");

                            setYear(Number(selectedYear));
                            setMonth(Number(selectedMonth));
                        }}
                        style={{ maxWidth: "300px" }}
                    />
                </div>

                {error && (
                    <div className="alert alert-danger">{error}</div>
                )}

                {success && (
                    <div className="alert alert-success">{success}</div>
                )}

                {loading ? (
                    <p>Loading budget...</p>
                ) : (
                    <>
                        {budgetData && (
                            <div className="row g-3 mb-4">

                                <div className="col-md-4">
                                    <div className="card p-4 h-100">
                                        <Wallet color="#4f46e5" size={28} />
                                        <p className="text-muted mt-3 mb-1">
                                            Total Budget
                                        </p>
                                        <h3 className="fw-bold">
                                            ₹{budgetData.totalBudget}
                                        </h3>
                                    </div>
                                </div>

                                <div className="col-md-4">
                                    <div className="card p-4 h-100">
                                        <TrendingDown color="#ef4444" size={28} />
                                        <p className="text-muted mt-3 mb-1">
                                            Total Spent
                                        </p>
                                        <h3 className="fw-bold">
                                            ₹{budgetData.totalSpent}
                                        </h3>
                                    </div>
                                </div>

                                <div className="col-md-4">
                                    <div className="card p-4 h-100">
                                        <PiggyBank color="#16a34a" size={28} />
                                        <p className="text-muted mt-3 mb-1">
                                            Remaining Budget
                                        </p>
                                        <h3 className="fw-bold">
                                            ₹{budgetData.remainingBudget}
                                        </h3>
                                    </div>
                                </div>

                            </div>
                        )}

                        <div className="card p-4">
                            <h5 className="fw-bold mb-3">
                                {budgetData ? "Update Budget" : "Set Monthly Budget"}
                            </h5>

                            <form onSubmit={handleSubmit}>

                                <div className="mb-4">
                                    <label className="form-label fw-semibold">
                                        Total Monthly Budget (₹)
                                    </label>

                                    <input
                                        type="number"
                                        className="form-control"
                                        placeholder="Enter total budget"
                                        min="1"
                                        value={totalBudget}
                                        onChange={(e) =>
                                            setTotalBudget(e.target.value)
                                        }
                                        required
                                    />
                                </div>

                                <h6 className="fw-bold mb-3">
                                    Category-wise Budget
                                </h6>

                                <div className="row g-3">
                                    {categories.map((category) => (
                                        <div className="col-md-6" key={category}>
                                            <label className="form-label">
                                                {category}
                                            </label>

                                            <input
                                                type="number"
                                                className="form-control"
                                                placeholder={`Budget for ${category}`}
                                                min="1"
                                                value={categoryBudgets[category] || ""}
                                                onChange={(e) =>
                                                    handleCategoryChange(
                                                        category,
                                                        e.target.value
                                                    )
                                                }
                                            />
                                        </div>
                                    ))}
                                </div>

                                <button
                                    type="submit"
                                    className="btn text-white mt-4"
                                    disabled={saving}
                                    style={{
                                        background: "linear-gradient(90deg, #4f46e5, #818cf8)",
                                        padding: "11px 25px"
                                    }}
                                >
                                    {saving ? "Saving..." : "Save Budget"}
                                </button>

                            </form>
                        </div>

                        {budgetData?.categoryStatus?.length > 0 && (
                            <div className="card p-4 mt-4">
                                <h5 className="fw-bold mb-3">
                                    Category-wise Spending
                                </h5>

                                {budgetData.categoryStatus.map((item) => (
                                    <div key={item.category} className="mb-4">
                                        <div className="d-flex justify-content-between mb-2">
                                            <strong>{item.category}</strong>
                                            <span>
                                                ₹{item.spent} / ₹{item.budget}
                                            </span>
                                        </div>

                                        <div
                                            className="progress"
                                            style={{ height: "9px" }}
                                        >
                                            <div
                                                className="progress-bar"
                                                style={{
                                                    width: `${Math.min(item.percentage, 100)}%`,
                                                    background: "#6366f1"
                                                }}
                                            />
                                        </div>

                                        <small className="text-muted">
                                            Remaining: ₹{item.remaining}
                                        </small>
                                    </div>
                                ))}
                            </div>
                        )}
                    </>
                )}

            </div>
        </div>
    );
}

export default Budgets;