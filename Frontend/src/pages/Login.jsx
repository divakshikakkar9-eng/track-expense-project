import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";
import { Eye, EyeOff, Wallet } from "lucide-react";

function Login() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        identifier: "",
        password: ""
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const response = await API.post("/auth/login", formData);

            localStorage.setItem("token", response.data.token);

            navigate("/dashboard");

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Login failed. Please check your details."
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

                    <h3 className="fw-bold">Welcome Back!</h3>
                    <p className="text-muted">
                        Login to manage your expenses
                    </p>
                </div>

                {error && (
                    <div className="alert alert-danger">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                        <label className="form-label">
                            Email / Username / Phone
                        </label>

                        <input
                            type="text"
                            name="identifier"
                            className="form-control"
                            placeholder="Enter email, username or phone"
                            value={formData.identifier}
                            onChange={handleChange}
                            autoComplete="username"
                            required
                        />
                    </div>

                    <div className="mb-2">
                        <label className="form-label">Password</label>

                        <div className="position-relative">
                            <input
                                type={showPassword ? "text" : "password"}
                                name="password"
                                className="form-control"
                                placeholder="Enter your password"
                                value={formData.password}
                                onChange={handleChange}
                                autoComplete="current-password"
                                style={{
                                    backgroundColor: "#ffffff",
                                    backgroundImage: "none",
                                    paddingRight: "45px"
                                }}
                                required
                            />

                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="btn position-absolute top-50 end-0 translate-middle-y"
                                style={{
                                    border: "none",
                                    background: "white",
                                    color: "#64748b"
                                }}
                            >
                                {showPassword
                                    ? <EyeOff size={19} />
                                    : <Eye size={19} />
                                }
                            </button>
                        </div>
                    </div>

                    <div className="text-end mb-4">
                        <Link
                            to="/forgot-password"
                            className="text-decoration-none fw-semibold"
                            style={{ color: "#4f46e5", fontSize: "14px" }}
                        >
                            Forgot Password?
                        </Link>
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
                        {loading ? "Logging in..." : "Login"}
                    </button>
                </form>

                <p className="text-center mt-4 mb-0">
                    Don't have an account?{" "}
                    <Link
                        to="/register"
                        className="fw-semibold text-decoration-none"
                        style={{ color: "#4f46e5" }}
                    >
                        Register
                    </Link>
                </p>
            </div>
        </div>
    );
}

export default Login;