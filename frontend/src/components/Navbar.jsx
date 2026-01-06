import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useState, useEffect, useRef } from 'react';
import api from '../services/api';

export default function Navbar() {
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const location = useLocation();
    const navigate = useNavigate();
    const [scrolled, setScrolled] = useState(false);
    const wrapperRef = useRef(null);

    const handleLogout = () => {
        logout();
        window.location.href = '/login';
    };

    const [notifications, setNotifications] = useState([]);
    const [showNotifications, setShowNotifications] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);

    const isActive = (path) => location.pathname === path;

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 20);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Close notifications on click outside
    useEffect(() => {
        function handleClickOutside(event) {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
                setShowNotifications(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [wrapperRef]);

    useEffect(() => {
        if (user) {
            fetchNotifications();
            const interval = setInterval(fetchNotifications, 30000);
            return () => clearInterval(interval);
        }
    }, [user]);

    const fetchNotifications = async () => {
        try {
            const res = await api.get('/notifications');
            setNotifications(res.data);
            setUnreadCount(res.data.filter(n => !n.isRead).length);
        } catch (error) {
            console.error('Error fetching notifications:', error);
        }
    };

    const handleRead = async (id) => {
        try {
            await api.patch(`/notifications/${id}/read`);
            setNotifications(prev => prev.map(n =>
                n._id === id ? { ...n, isRead: true } : n
            ));
            setUnreadCount(prev => Math.max(0, prev - 1));
        } catch (error) {
            console.error('Error marking notification read:', error);
        }
    };

    const handleMatchAction = async (e, notification, action) => {
        e.stopPropagation();
        try {
            await api.patch(`/match/${notification.relatedMatchId}/status`, {
                status: action
            });
            await handleRead(notification._id);
            setNotifications(prev => prev.map(n =>
                n._id === notification._id
                    ? { ...n, message: action === 'confirmed' ? '✅ You confirmed this match' : '❌ You rejected this match' }
                    : n
            ));
        } catch (error) {
            console.error(`Error ${action} match:`, error);
        }
    };

    return (
        <div className={`fixed top-0 w-full z-50 transition-all duration-300 ${scrolled ? 'pt-4 px-4' : 'pt-6 px-6'}`}>
            <nav className={`mx-auto max-w-7xl glass-card transition-all duration-300 ${scrolled ? 'py-3 px-6' : 'py-5 px-8'}`}>
                <div className="flex items-center justify-between">
                    {/* Logo */}
                    <Link to="/dashboard" className="flex items-center gap-3 group">
                        <img src="/logo.png" alt="FindMate" className="w-10 h-10 object-contain group-hover:scale-110 transition-transform duration-300" />
                        <span className="text-2xl font-brand font-bold tracking-tight text-slate-900 dark:text-white">
                            Find<span className="text-primary-600 dark:text-primary-400">Mate</span>
                        </span>
                    </Link>

                    {/* Navigation Links */}
                    <div className="hidden md:flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
                        <NavLink to="/dashboard" isActive={isActive('/dashboard')}>Dashboard</NavLink>
                        <NavLink to="/submit" isActive={isActive('/submit')}>Submit Item</NavLink>
                        <NavLink to="/matches" isActive={isActive('/matches')}>Matches</NavLink>
                        {user?.role === 'admin' && (
                            <NavLink to="/admin" isActive={isActive('/admin')}>Admin</NavLink>
                        )}
                    </div>

                    {/* Right Section */}
                    <div className="flex items-center gap-4">
                        {/* Theme Toggle - Animated Sun/Moon */}
                        <button
                            onClick={toggleTheme}
                            className="btn-icon group relative overflow-hidden transition-all duration-500 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-full w-10 h-10 flex items-center justify-center border border-transparent hover:border-slate-200 dark:hover:border-zinc-700"
                            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                        >
                            <div className="relative w-6 h-6">
                                {/* Sun Icon (expands/shrinks) */}
                                <svg
                                    className={`absolute inset-0 w-6 h-6 text-orange-500 transition-all duration-500 ease-spring ${theme === 'dark' ? 'opacity-0 scale-50 rotate-90' : 'opacity-100 scale-100 rotate-0'}`}
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                                </svg>

                                {/* Moon Icon (shrinks/expands) */}
                                <svg
                                    className={`absolute inset-0 w-6 h-6 text-accent-400 transition-all duration-500 ease-spring ${theme === 'dark' ? 'opacity-100 scale-100 rotate-0' : 'opacity-0 scale-50 -rotate-90'}`}
                                    fill="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                                </svg>
                            </div>
                        </button>

                        {/* Notifications */}
                        <div className="relative" ref={wrapperRef}>
                            <button
                                onClick={() => setShowNotifications(!showNotifications)}
                                className="relative btn-icon group dark:text-gray-300 dark:hover:text-white"
                            >
                                <svg className="w-6 h-6 group-hover:text-primary-600 dark:group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                                </svg>
                                {unreadCount > 0 && (
                                    <span className="absolute top-1 right-1 flex h-2.5 w-2.5">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
                                    </span>
                                )}
                            </button>

                            {/* Notifications Dropdown */}
                            {showNotifications && (
                                <div className="absolute right-0 mt-4 w-96 glass-card overflow-hidden z-50 animate-fade-in-up origin-top-right border-slate-200 shadow-xl shadow-slate-200/50 dark:border-zinc-800 dark:bg-zinc-900">
                                    <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 dark:bg-zinc-800/50 dark:border-zinc-700">
                                        <h3 className="text-sm font-semibold text-slate-800 dark:text-white">Notifications</h3>
                                        {unreadCount > 0 && <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-medium">({unreadCount})</span>}
                                    </div>
                                    <div className="max-h-[400px] overflow-y-auto bg-white dark:bg-zinc-900">
                                        {notifications.length === 0 ? (
                                            <div className="p-8 text-center text-slate-400 dark:text-zinc-500 text-sm flex flex-col items-center">
                                                <svg className="w-8 h-8 mb-2 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                                                </svg>
                                                No new notifications
                                            </div>
                                        ) : (
                                            notifications.map((notification, idx) => (
                                                <div
                                                    key={notification._id}
                                                    style={{ animationDelay: `${idx * 0.05}s` }}
                                                    onClick={() => !notification.isRead && handleRead(notification._id)}
                                                    className={`p-4 border-b border-slate-100 cursor-pointer hover:bg-slate-50 dark:hover:bg-zinc-800/50 transition-colors animate-slide-in-right fill-mode-backwards dark:border-zinc-800 ${!notification.isRead ? 'bg-primary-50 border-l-2 border-l-primary-500 dark:bg-zinc-800 dark:border-l-accent-400' : 'opacity-80'}`}
                                                >
                                                    <p className="text-sm text-slate-700 mb-2 leading-relaxed dark:text-zinc-300">{notification.message}</p>
                                                    {notification.type === 'match_found' && !notification.isRead && (
                                                        <div className="flex gap-2 mt-3 mb-1">
                                                            <button
                                                                onClick={(e) => handleMatchAction(e, notification, 'confirmed')}
                                                                className="flex-1 py-1.5 bg-green-100 text-green-700 text-xs font-medium rounded hover:bg-green-200 transition-colors dark:bg-green-900/30 dark:text-green-400 dark:hover:bg-green-900/50"
                                                            >
                                                                Confirm
                                                            </button>
                                                            <button
                                                                onClick={(e) => handleMatchAction(e, notification, 'rejected')}
                                                                className="flex-1 py-1.5 bg-red-100 text-red-700 text-xs font-medium rounded hover:bg-red-200 transition-colors dark:bg-red-900/30 dark:text-red-400 dark:hover:bg-red-900/50"
                                                            >
                                                                Reject
                                                            </button>
                                                        </div>
                                                    )}
                                                    <span className="text-[10px] text-slate-400 uppercase tracking-wider font-medium dark:text-zinc-600">
                                                        {new Date(notification.createdAt).toLocaleDateString()}
                                                    </span>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* User Profile */}
                        <div className="flex items-center gap-4 pl-4 border-l border-slate-200 dark:border-zinc-700">
                            <div className="text-right hidden lg:block">
                                <p className="text-slate-900 font-semibold text-sm leading-none mb-1 dark:text-white transition-colors">{user?.name}</p>
                                <p className="text-slate-500 text-xs leading-none dark:text-zinc-400 transition-colors">{user?.email}</p>
                            </div>
                            <button
                                onClick={handleLogout}
                                className="group relative p-2 rounded-xl overflow-hidden bg-slate-100 hover:bg-red-50 text-slate-500 hover:text-red-500 transition-colors duration-300 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-red-900/30 dark:hover:text-red-400"
                                title="Logout"
                            >
                                <svg className="w-5 h-5 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>
            </nav>
        </div>
    );
}

function NavLink({ to, children, isActive }) {
    return (
        <Link
            to={to}
            className={`relative px-5 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${isActive
                ? 'text-primary-700 bg-white shadow-sm dark:bg-dark-800 dark:text-primary-400 dark:shadow-none'
                : 'text-slate-500 hover:text-slate-900 hover:bg-white/50 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-dark-800/50'
                }`}
        >
            {children}
        </Link>
    );
}
