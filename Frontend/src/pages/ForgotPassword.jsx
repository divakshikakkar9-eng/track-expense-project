import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";
import { LockKeyhole, Wallet } from "lucide-react";

function ForgotPassword() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        email: "",
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
    });

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (formData.newPassword !== formData.confirmPassword) {
            setError("New passwords do not match.");
            return;
        }

        setLoading(true);

        try {
            const response = await API.post("/auth/reset-password", {
                email: formData.email,
                currentPassword: formData.currentPassword,
                newPassword: formData.newPassword
            });

            setSuccess(response.data.message);

            setTimeout(() => {
                navigate("/login");
            }, 1500);

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Password reset failed."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            className="container-fluid d-flex align-items-center justify-content-center"
            style={{
                minHeight: "100vh",
                background: "linear-gradient(135deg, #e9e7ff, #f5eaff, #e0e7ff)",
                padding: "30px"
            }}
        >
            <div
                className="card p-4 p-md-5"
                style={{
                    width: "100%",
                    maxWidth: "430px",
                    borderRadius: "20px",
                    background: "#ffffff"
                }}
            >
                <div className="text-center mb-4">
                    <div
                        className="d-inline-flex align-items-center justify-content-center mb-3"
                        style={{
                            width: "60px",
                            height: "60px",
                            borderRadius: "16px",
                            background: "#eef2ff",
                            color: "#4f46e5"
                        }}
                    >
                        <Wallet size={30} />
                    </div>

                    <h3 className="fw-bold">Reset Password</h3>
                    <p className="text-muted">
                        Enter your details to create a new password.
                    </p>
                </div>

                {error && (
                    <div className="alert alert-danger">{error}</div>
                )}

                {success && (
                    <div className="alert alert-success">{success}</div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                        <label className="form-label">Registered Email</label>
                        <input
                            type="email"
                            name="email"
                            className="form-control"
                            placeholder="Enter your registered email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <label className="form-label">Current Password</label>
                        <input
                            type="password"
                            name="currentPassword"
                            className="form-control"
                            placeholder="Enter current password"
                            value={formData.currentPassword}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <label className="form-label">New Password</label>
                        <input
                            type="password"
                            name="newPassword"
                            className="form-control"
                            placeholder="Enter new password"
                            value={formData.newPassword}
                            onChange={handleChange}
                            minLength={6}
                            required
                        />
                    </div>

                    <div className="mb-4">
                        <label className="form-label">Confirm New Password</label>
                        <input
                            type="password"
                            name="confirmPassword"
                            className="form-control"
                            placeholder="Confirm new password"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            minLength={6}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="btn w-100 text-white fw-semibold"
                        disabled={loading}
                        style={{
                            background: "linear-gradient(90deg, #4f46e5, #818cf8)",
                            padding: "12px",
                            border: "none"
                        }}
                    >
                        {loading ? "Updating..." : "Update Password"}
                    </button>
                </form>

                <div className="text-center mt-4">
                    <Link
                        to="/login"
                        className="text-decoration-none fw-semibold"
                        style={{ color: "#4f46e5" }}
                    >
                        Back to Login
                    </Link>
                </div>
            </div>
        </div>
    );
}

export default ForgotPassword;