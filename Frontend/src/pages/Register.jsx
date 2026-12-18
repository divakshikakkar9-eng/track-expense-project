import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";
import { Eye, EyeOff, Wallet } from "lucide-react";
import PhoneInputModule from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";

const PhoneInput = PhoneInputModule.default || PhoneInputModule;

function Register() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: "",
        username: "",
        email: "",
        phone: "91",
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

        const phoneNumber = "+" + formData.phone;

        if (!/^\+[1-9]\d{7,14}$/.test(phoneNumber)) {
            setError("Please enter a valid phone number with country code.");
            return;
        }

        setLoading(true);

        try {
            const registrationData = {
                ...formData,
                phone: phoneNumber
            };

            await API.post("/auth/register", registrationData);

            alert("Registration successful! Please login.");
            navigate("/login");

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Registration failed. Please try again."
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
                    maxWidth: "450px",
                    borderRadius: "20px",
                    background: "#ffffff",
                    border: "none",
                    boxShadow: "0 15px 45px rgba(0,0,0,0.08)"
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

                    <h3 className="fw-bold">Create Account</h3>

                    <p className="text-muted">
                        Start managing your expenses today
                    </p>
                </div>

                {error && (
                    <div className="alert alert-danger">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>

                    <div className="mb-3">
                        <label className="form-label">Full Name</label>

                        <input
                            type="text"
                            name="name"
                            className="form-control"
                            placeholder="Enter your full name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <label className="form-label">Username</label>

                        <input
                            type="text"
                            name="username"
                            className="form-control"
                            placeholder="Choose a username"
                            value={formData.username}
                            onChange={handleChange}
                            minLength={3}
                            maxLength={20}
                            pattern="[a-zA-Z0-9_]{3,20}"
                            title="Use 3-20 letters, numbers or underscores"
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <label className="form-label">Email Address</label>

                        <input
                            type="email"
                            name="email"
                            className="form-control"
                            placeholder="Enter your email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <label className="form-label">Phone Number</label>

                        <PhoneInput
                            country="in"
                            value={formData.phone}
                            onChange={(value) => {
                                setFormData({
                                    ...formData,
                                    phone: value
                                });
                            }}
                            enableSearch={true}
                            countryCodeEditable={false}
                            preferredCountries={[
                                "in",
                                "us",
                                "gb",
                                "ca",
                                "au"
                            ]}
                            inputProps={{
                                name: "phone",
                                required: true
                            }}
                            containerStyle={{
                                width: "100%"
                            }}
                            inputStyle={{
                                width: "100%",
                                height: "45px",
                                borderRadius: "7px",
                                border: "1px solid #dee2e6",
                                fontSize: "14px",
                                backgroundColor: "#ffffff"
                            }}
                            buttonStyle={{
                                border: "1px solid #dee2e6",
                                borderRadius: "7px 0 0 7px",
                                background: "#ffffff"
                            }}
                            dropdownStyle={{
                                borderRadius: "8px"
                            }}
                        />

                        <small className="text-muted">
                            Select your country code and enter your number.
                        </small>
                    </div>

                    <div className="mb-4">
                        <label className="form-label">Password</label>

                        <div className="position-relative">
                            <input
                                type={showPassword ? "text" : "password"}
                                name="password"
                                className="form-control"
                                placeholder="Create a password"
                                value={formData.password}
                                onChange={handleChange}
                                minLength={6}
                                style={{
                                    backgroundColor: "#ffffff",
                                    backgroundImage: "none",
                                    paddingRight: "45px"
                                }}
                                required
                            />

                            <button
                                type="button"
                                onClick={() =>
                                    setShowPassword(!showPassword)
                                }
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

                    <button
                        type="submit"
                        className="btn w-100 text-white fw-semibold"
                        disabled={loading}
                        style={{
                            background: "linear-gradient(90deg, #4f46e5, #818cf8)",
                            padding: "12px",
                            border: "none",
                            borderRadius: "8px"
                        }}
                    >
                        {loading ? "Creating Account..." : "Create Account"}
                    </button>

                </form>

                <p className="text-center mt-4 mb-0">
                    Already have an account?{" "}

                    <Link
                        to="/login"
                        className="fw-semibold text-decoration-none"
                        style={{ color: "#4f46e5" }}
                    >
                        Login
                    </Link>
                </p>

            </div>
        </div>
    );
}

export default Register;