import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import SubmitItem from './pages/SubmitItem';
import Matches from './pages/Matches';
import AdminPanel from './pages/AdminPanel';
import Navbar from './components/Navbar';

// Protected Route Component
function ProtectedRoute({ children }) {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-primary-500"></div>
            </div>
        );
    }

    return user ? children : <Navigate to="/login" />;
}

// Admin Route Component
function AdminRoute({ children }) {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-primary-500"></div>
            </div>
        );
    }

    return user?.role === 'admin' ? children : <Navigate to="/dashboard" />;
}

function App() {
    const { user } = useAuth();

    return (
        <div className="min-h-screen text-slate-900">
            {user && <Navbar />}

            <Routes>
                {/* Public Routes */}
                <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login />} />
                <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <Register />} />

                {/* Protected Routes */}
                <Route
                    path="/dashboard"
                    element={
                        <ProtectedRoute>
                            <Dashboard />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/submit"
                    element={
                        <ProtectedRoute>
                            <SubmitItem />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/matches"
                    element={
                        <ProtectedRoute>
                            <Matches />
                        </ProtectedRoute>
                    }
                />

                {/* Admin Routes */}
                <Route
                    path="/admin"
                    element={
                        <AdminRoute>
                            <AdminPanel />
                        </AdminRoute>
                    }
                />

                {/* Default Route */}
                <Route path="/" element={<Navigate to={user ? "/dashboard" : "/login"} />} />
            </Routes>
        </div>
    );
}

export default App;
