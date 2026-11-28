import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import API from "../services/api";
import { User, Save, LockKeyhole, Eye, EyeOff } from "lucide-react";

function Profile() {
const [profile, setProfile] = useState({
name: "",
username: "",
email: "",
phone: ""
});

const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
});

const [showPassword, setShowPassword] = useState({
    currentPassword: false,
    newPassword: false,
    confirmPassword: false
});

const [loading, setLoading] = useState(true);
const [saving, setSaving] = useState(false);
const [changingPassword, setChangingPassword] = useState(false);

const [error, setError] = useState("");
const [success, setSuccess] = useState("");

useEffect(() => {
    fetchProfile();
}, []);

// GET PROFILE
const fetchProfile = async () => {
    try {
        const response = await API.get("/profile/me");

        setProfile({
            name: response.data.data.name || "",
            username: response.data.data.username || "",
            email: response.data.data.email || "",
            phone: response.data.data.phone || ""
        });

    } catch (err) {
        setError(err.response?.data?.message || "Unable to load profile");
    } finally {
        setLoading(false);
    }
};

// PROFILE INPUT
const handleProfileChange = (e) => {
    setProfile({
        ...profile,
        [e.target.name]: e.target.value
    });
};

// UPDATE PROFILE
const handleProfileSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");
    setSaving(true);

    try {
        const response = await API.put("/profile/me", {
            name: profile.name,
            email: profile.email
        });

        setProfile({
            ...profile,
            name: response.data.data.name,
            email: response.data.data.email
        });

        setSuccess("Profile updated successfully!");

    } catch (err) {
        setError(err.response?.data?.message || "Profile update failed");
    } finally {
        setSaving(false);
    }
};

// PASSWORD INPUT
const handlePasswordChange = (e) => {
    setPasswordData({
        ...passwordData,
        [e.target.name]: e.target.value
    });
};

// SHOW / HIDE PASSWORD
const togglePassword = (field) => {
    setShowPassword({
        ...showPassword,
        [field]: !showPassword[field]
    });
};

// CHANGE PASSWORD
const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (passwordData.newPassword !== passwordData.confirmPassword) {
        setError("New password and confirm password do not match");
        return;
    }

    if (passwordData.newPassword.length < 6) {
        setError("Password must be at least 6 characters");
        return;
    }

    setChangingPassword(true);

    try {
        const response = await API.put("/profile/change-password", {
            currentPassword: passwordData.currentPassword,
            newPassword: passwordData.newPassword
        });

        setSuccess(response.data.message || "Password changed successfully!");

        setPasswordData({
            currentPassword: "",
            newPassword: "",
            confirmPassword: ""
        });

        setShowPassword({
            currentPassword: false,
            newPassword: false,
            confirmPassword: false
        });

    } catch (err) {
        setError(err.response?.data?.message || "Password change failed");
    } finally {
        setChangingPassword(false);
    }
};

const inputStyle = {
    borderRadius: "10px",
    padding: "12px",
    border: "1px solid #dcdcf5"
};

const passwordFields = [
    {
        label: "Current Password",
        name: "currentPassword"
    },
    {
        label: "New Password",
        name: "newPassword"
    },
    {
        label: "Confirm New Password",
        name: "confirmPassword"
    }
];

if (loading) {
    return (
        <div className="d-flex">
            <Sidebar />
            <div className="p-5">Loading profile...</div>
        </div>
    );
}

return (
    <div className="d-flex" style={{ minHeight: "100vh" }}>
        <Sidebar />

        <div className="flex-grow-1 p-4" style={{ minWidth: 0 }}>

            <h2 className="fw-bold mb-1">My Profile</h2>
            <p className="text-muted mb-4">
                Manage your personal information and password.
            </p>

            {error && (
                <div className="alert alert-danger">{error}</div>
            )}

            {success && (
                <div className="alert alert-success">{success}</div>
            )}

            <div className="row g-4">

                {/* PERSONAL INFORMATION */}
                <div className="col-lg-7">
                    <div className="card p-4 h-100">

                        <div className="d-flex align-items-center gap-2 mb-4">
                            <User size={24} color="#6366f1" />
                            <h4 className="fw-bold mb-0">
                                Personal Information
                            </h4>
                        </div>

                        <form onSubmit={handleProfileSubmit}>

                            <div className="mb-3">
                                <label className="form-label fw-semibold">
                                    Full Name
                                </label>
                                <input
                                    type="text"
                                    name="name"
                                    className="form-control"
                                    style={inputStyle}
                                    value={profile.name}
                                    onChange={handleProfileChange}
                                    required
                                />
                            </div>

                            <div className="mb-3">
                                <label className="form-label fw-semibold">
                                    Username
                                </label>
                                <input
                                    type="text"
                                    className="form-control"
                                    style={inputStyle}
                                    value={profile.username}
                                    readOnly
                                />
                                <small className="text-muted">
                                    Username cannot be changed here.
                                </small>
                            </div>

                            <div className="mb-3">
                                <label className="form-label fw-semibold">
                                    Email Address
                                </label>
                                <input
                                    type="email"
                                    name="email"
                                    className="form-control"
                                    style={inputStyle}
                                    value={profile.email}
                                    onChange={handleProfileChange}
                                    required
                                />
                            </div>

                            <div className="mb-4">
                                <label className="form-label fw-semibold">
                                    Phone Number
                                </label>
                                <input
                                    type="text"
                                    className="form-control"
                                    style={inputStyle}
                                    value={profile.phone}
                                    readOnly
                                />
                                <small className="text-muted">
                                    Phone number cannot be changed here.
                                </small>
                            </div>

                            <button
                                type="submit"
                                className="btn text-white px-4"
                                disabled={saving}
                                style={{
                                    background: "linear-gradient(135deg, #6366f1, #818cf8)",
                                    border: "none"
                                }}
                            >
                                <Save size={17} className="me-2" />
                                {saving ? "Saving..." : "Save Changes"}
                            </button>

                        </form>
                    </div>
                </div>

                {/* CHANGE PASSWORD */}
                <div className="col-lg-5">
                    <div className="card p-4 h-100">

                        <div className="d-flex align-items-center gap-2 mb-4">
                            <LockKeyhole size={24} color="#6366f1" />
                            <h4 className="fw-bold mb-0">
                                Change Password
                            </h4>
                        </div>

                        <form onSubmit={handlePasswordSubmit}>

                            {passwordFields.map((field) => (
                                <div className="mb-3" key={field.name}>

                                    <label className="form-label fw-semibold">
                                        {field.label}
                                    </label>

                                    <div className="position-relative">
                                        <input
                                            type={
                                                showPassword[field.name]
                                                    ? "text"
                                                    : "password"
                                            }
                                            name={field.name}
                                            className="form-control"
                                            style={{
                                                ...inputStyle,
                                                paddingRight: "45px"
                                            }}
                                            value={passwordData[field.name]}
                                            onChange={handlePasswordChange}
                                            minLength={
                                                field.name === "currentPassword"
                                                    ? undefined
                                                    : 6
                                            }
                                            required
                                        />

                                        <button
                                            type="button"
                                            onClick={() => togglePassword(field.name)}
                                            className="btn position-absolute"
                                            style={{
                                                right: "8px",
                                                top: "50%",
                                                transform: "translateY(-50%)",
                                                border: "none",
                                                color: "#6366f1",
                                                padding: "5px"
                                            }}
                                            aria-label={
                                                showPassword[field.name]
                                                    ? "Hide password"
                                                    : "Show password"
                                            }
                                        >
                                            {showPassword[field.name]
                                                ? <EyeOff size={19} />
                                                : <Eye size={19} />
                                            }
                                        </button>
                                    </div>

                                </div>
                            ))}

                            <button
                                type="submit"
                                className="btn text-white px-4 mt-2"
                                disabled={changingPassword}
                                style={{
                                    background: "linear-gradient(135deg, #6366f1, #818cf8)",
                                    border: "none"
                                }}
                            >
                                <LockKeyhole size={17} className="me-2" />
                                {changingPassword
                                    ? "Updating..."
                                    : "Update Password"}
                            </button>

                        </form>
                    </div>
                </div>

            </div>
        </div>
    </div>
);

}

export default Profile;