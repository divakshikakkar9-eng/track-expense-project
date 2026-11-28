import { Link, useLocation, useNavigate } from "react-router-dom";
import {
    LayoutDashboard,
    Wallet,
    LogOut,
    PiggyBank,
    UserRound
} from "lucide-react";

function Sidebar() {
    const location = useLocation();
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem("token");
        navigate("/login");
    };

    const menuItems = [
        {
            name: "Dashboard",
            path: "/dashboard",
            icon: LayoutDashboard
        },
        {
            name: "Expenses",
            path: "/expenses",
            icon: Wallet
        },
        {
            name: "Budgets",
            path: "/budgets",
            icon: PiggyBank
        },
        {
            name: "Profile",
            path: "/profile",
            icon: UserRound
        }
    ];

    return (
        <div
            style={{
                width: "250px",
                minHeight: "100vh",
                background: "linear-gradient(180deg, #172554, #1e1b4b)",
                color: "white",
                padding: "25px 15px",
                flexShrink: 0
            }}
        >
            {/* Logo */}
            <div className="d-flex align-items-center gap-2 mb-5 px-2">
                <div
                    style={{
                        background: "#ffffff",
                        color: "#312e81",
                        borderRadius: "12px",
                        padding: "9px",
                        display: "flex"
                    }}
                >
                    <Wallet size={24} />
                </div>

                <h5 className="mb-0 fw-bold">
                    Track Expenses
                </h5>
            </div>

            {/* Navigation */}
            <nav className="d-flex flex-column gap-2">
                {menuItems.map((item) => {
                    const Icon = item.icon;
                    const active = location.pathname === item.path;

                    return (
                        <Link
                            key={item.path}
                            to={item.path}
                            className="d-flex align-items-center gap-3 text-decoration-none"
                            style={{
                                color: "white",
                                padding: "12px 15px",
                                borderRadius: "12px",
                                background: active
                                    ? "linear-gradient(90deg, #6366f1, #818cf8)"
                                    : "transparent",
                                transition: "0.2s"
                            }}
                        >
                            <Icon size={20} />
                            <span>{item.name}</span>
                        </Link>
                    );
                })}
            </nav>

            {/* Logout */}
            <div
                style={{
                    borderTop: "1px solid rgba(255,255,255,0.2)",
                    marginTop: "35px",
                    paddingTop: "20px"
                }}
            >
                <button
                    onClick={handleLogout}
                    className="btn w-100 text-white text-start d-flex align-items-center gap-3"
                    style={{
                        borderRadius: "12px",
                        padding: "12px 15px"
                    }}
                >
                    <LogOut size={20} />
                    Logout
                </button>
            </div>
        </div>
    );
}

export default Sidebar;