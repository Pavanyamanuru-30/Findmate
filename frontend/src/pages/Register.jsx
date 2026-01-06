import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        phone: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (formData.password !== formData.confirmPassword) {
            return setError('Passwords do not match');
        }

        setLoading(true);

        const { name, email, password, phone } = formData;

        try {
            const res = await register(name, email, password, phone);

            if (res.success) {
                navigate('/dashboard');
            } else {
                setError(res.message);
            }
        } catch (err) {
            console.error('Registration Error:', err);
            setError('An unexpected error occurred');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-slate-50 dark:bg-dark-900">
            {/* Background Decorations */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
                <div className="absolute top-[20%] right-[15%] w-72 h-72 bg-secondary-200/40 rounded-full blur-3xl animate-float dark:bg-secondary-900/20"></div>
                <div className="absolute bottom-[10%] left-[10%] w-96 h-96 bg-primary-200/40 rounded-full blur-3xl animate-pulse-slow dark:bg-primary-900/20"></div>
            </div>

            <div className="max-w-md w-full animate-fade-in-up z-10">
                {/* Logo/Brand */}
                <div className="text-center mb-10">
                    <Link to="/" className="inline-block mb-4 animate-float group">
                        <img src="/logo.png" alt="FindMate" className="w-32 h-32 object-contain mx-auto group-hover:scale-110 transition-transform duration-300 drop-shadow-xl" />
                    </Link>
                    <h1 className="text-4xl font-bold text-slate-900 dark:text-white">
                        Find<span className="text-primary-600 dark:text-primary-400">Mate</span>
                    </h1>
                </div>

                {/* Registration Form */}
                <div className="glass-card p-8 sm:p-10 relative overflow-hidden bg-white shadow-xl shadow-slate-200/50 border border-slate-100 dark:bg-dark-800 dark:border-dark-700 dark:shadow-none">
                    <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-secondary-500 to-transparent opacity-50 dark:via-secondary-600"></div>

                    <h2 className="text-2xl font-bold text-slate-800 mb-2 text-center dark:text-white">Create Account</h2>
                    <p className="text-slate-400 text-center mb-8 text-sm dark:text-slate-500">Join the community</p>

                    {error && (
                        <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-xl mb-6 text-sm flex items-center gap-2 animate-shake dark:bg-red-900/20 dark:border-red-900/30 dark:text-red-300">
                            <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="space-y-1.5">
                            <label htmlFor="name" className="block text-xs font-bold text-slate-600 uppercase tracking-wider ml-1 dark:text-slate-300">
                                Full Name
                            </label>
                            <input
                                id="name"
                                name="name"
                                type="text"
                                required
                                value={formData.name}
                                onChange={handleChange}
                                className="glass-input dark:[color-scheme:dark]"
                                placeholder="John Doe"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <label htmlFor="email" className="block text-xs font-bold text-slate-600 uppercase tracking-wider ml-1 dark:text-slate-300">
                                Email Address
                            </label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                required
                                value={formData.email}
                                onChange={handleChange}
                                className="glass-input dark:[color-scheme:dark]"
                                placeholder="name@example.com"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <label htmlFor="phone" className="block text-xs font-bold text-slate-600 uppercase tracking-wider ml-1 dark:text-slate-300">
                                Phone Number
                            </label>
                            <input
                                id="phone"
                                name="phone"
                                type="tel"
                                required
                                value={formData.phone}
                                onChange={handleChange}
                                className="glass-input dark:[color-scheme:dark]"
                                placeholder="+1234567890"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <label htmlFor="password" className="block text-xs font-bold text-slate-600 uppercase tracking-wider ml-1 dark:text-slate-300">
                                    Password
                                </label>
                                <input
                                    id="password"
                                    name="password"
                                    type="password"
                                    required
                                    value={formData.password}
                                    onChange={handleChange}
                                    className="glass-input dark:[color-scheme:dark]"
                                    placeholder="••••••••"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label htmlFor="confirmPassword" className="block text-xs font-bold text-slate-600 uppercase tracking-wider ml-1 dark:text-slate-300">
                                    Confirm
                                </label>
                                <input
                                    id="confirmPassword"
                                    name="confirmPassword"
                                    type="password"
                                    required
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    className="glass-input dark:[color-scheme:dark]"
                                    placeholder="••••••••"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full btn-primary disabled:opacity-70 disabled:cursor-not-allowed group flex items-center justify-center gap-2 mt-4"
                        >
                            {loading ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                    <span>Creating account...</span>
                                </>
                            ) : (
                                <>
                                    <span>Sign Up</span>
                                    <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                                    </svg>
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-8 pt-6 border-t border-slate-100 text-center dark:border-dark-700">
                        <p className="text-slate-500 text-sm dark:text-slate-400">
                            Already have an account?{' '}
                            <Link to="/login" className="text-primary-600 hover:text-primary-700 font-bold transition-colors hover:underline dark:text-primary-400 dark:hover:text-primary-300">
                                Sign in
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
