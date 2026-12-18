import { lazy, Suspense } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute.jsx";
import FloatingAssistant from "./components/FloatingAssistant.jsx";

// Lazy Loading
const Dashboard = lazy(() => import("./pages/Dashboard.jsx"));
const Login = lazy(() => import("./pages/Login.jsx"));
const Register = lazy(() => import("./pages/Register.jsx"));
const Expenses = lazy(() => import("./pages/Expenses.jsx"));
const AddExpense = lazy(() => import("./pages/AddExpenses.jsx"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword.jsx"));
const Budgets = lazy(() => import("./pages/Budgets.jsx"));
const Profile = lazy(() => import("./pages/Profile.jsx"));
const Chatbot = lazy(() => import("./components/Chatbot.jsx"));

function App() {
    const location = useLocation();

    const showAssistant = ![
        "/",
        "/login",
        "/register",
        "/forgot-password"
    ].includes(location.pathname);

    return (
        <>
            <Suspense fallback={
                <div style={{
                    textAlign: "center",
                    marginTop: "100px",
                    fontSize: "18px"
                }}>
                    Loading...
                </div>
            }>
                <Routes>
                    <Route path="/" element={<Navigate to="/login" replace />} />

                    <Route path="/login" element={<Login />} />

                    <Route path="/register" element={<Register />} />

                    <Route path="/dashboard" element={
                        <ProtectedRoute>
                            <Dashboard />
                        </ProtectedRoute>
                    } />

                    <Route path="/expenses" element={
                        <ProtectedRoute>
                            <Expenses />
                        </ProtectedRoute>
                    } />

                    <Route path="/add-expense" element={
                        <ProtectedRoute>
                            <AddExpense />
                        </ProtectedRoute>
                    } />

                    <Route path="/budgets" element={
                        <ProtectedRoute>
                            <Budgets />
                        </ProtectedRoute>
                    } />

                    <Route path="/profile" element={
                        <ProtectedRoute>
                            <Profile />
                        </ProtectedRoute>
                    } />

                    <Route path="/chatbot" element={
                        <ProtectedRoute>
                            <Chatbot />
                        </ProtectedRoute>
                    } />

                    <Route path="/forgot-password" element={<ForgotPassword />} />

                    <Route path="*" element={<Navigate to="/login" replace />} />
                </Routes>
            </Suspense>

            {showAssistant && <FloatingAssistant />}
        </>
    );
}

export default App;