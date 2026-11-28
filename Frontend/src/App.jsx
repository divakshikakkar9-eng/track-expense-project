import { Routes, Route, Navigate } from "react-router-dom";
import Dashboard from "./pages/Dashboard.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Expenses from "./pages/Expenses.jsx";
import AddExpense from "./pages/AddExpenses.jsx";
import ForgotPassword from "./pages/ForgotPassword.jsx";
import Budgets from "./pages/Budgets.jsx";
import Profile from "./pages/Profile.jsx";


function App() {
    return (
        <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />

            <Route path="/login" element={<Login />} />

            <Route path="/register" element={<Register />} />
           <Route
               path="/dashboard"
               element={
                   <ProtectedRoute>
                       <Dashboard />
                   </ProtectedRoute>
               }
           />
            <Route
               path="/expenses"
               element={
                   <ProtectedRoute>
                       <Expenses />
                   </ProtectedRoute>
               }
           />
            <Route
               path="/add-expense"
               element={
                   <ProtectedRoute>
                       <AddExpense />
                   </ProtectedRoute>
               }
           />
           <Route path="*" element={<Navigate to="/login" replace />} 
           />
           <Route path="/forgot-password" element={<ForgotPassword />} 
           />

           <Route
    path="/budgets"
    element={
        <ProtectedRoute>
            <Budgets />
        </ProtectedRoute>
    }
/>
<Route
    path="/profile"
    element={
        <ProtectedRoute>
            <Profile />
        </ProtectedRoute>
    }
/>
           
        </Routes>
    );
}

export default App;