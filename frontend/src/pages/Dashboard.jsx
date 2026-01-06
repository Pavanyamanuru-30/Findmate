import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import ItemCard from '../components/ItemCard';

export default function Dashboard() {
    const { user } = useAuth();
    const [items, setItems] = useState([]);
    const [matches, setMatches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // all, lost, found

    useEffect(() => {
        if (user) {
            fetchData();
        }
    }, [user]);

    const fetchData = async () => {
        try {
            const [itemsRes, matchesRes] = await Promise.all([
                api.get('/items/user/my-items'),
                api.get('/match/results')
            ]);
            setItems(itemsRes.data);
            setMatches(matchesRes.data);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    const filteredItems = filter === 'all'
        ? items
        : items.filter(item => item.type === filter);

    const stats = {
        total: items.length,
        lost: items.filter(i => i.type === 'lost').length,
        found: items.filter(i => i.type === 'found').length,
        matches: matches.length
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="flex flex-col items-center">
                    <div className="w-16 h-16 border-4 border-primary-100 border-t-primary-600 rounded-full animate-spin mb-4"></div>
                    <p className="text-slate-500 font-medium">Loading your dashboard...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 py-8 mt-20 relative">
            {/* Welcome Section */}
            <div className="mb-12 animate-fade-in-up">
                <div className="flex items-end gap-4 mb-2">
                    <h1 className="text-4xl lg:text-5xl font-bold text-slate-900 dark:text-white">
                        Welcome back, <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-secondary-600 dark:from-primary-400 dark:to-secondary-400">{user?.name}</span>
                    </h1>
                </div>
                <p className="text-slate-500 text-lg max-w-2xl dark:text-slate-400">Here's what's happening with your reported items and matches.</p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                <StatsCard
                    title="Total Items"
                    value={stats.total}
                    icon={<path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />}
                    color="primary"
                    delay="0s"
                />
                <StatsCard
                    title="Lost Items"
                    value={stats.lost}
                    icon={<path d="M6 18L18 6M6 6l12 12" />}
                    color="red"
                    delay="0.1s"
                />
                <StatsCard
                    title="Found Items"
                    value={stats.found}
                    icon={<path d="M5 13l4 4L19 7" />}
                    color="green"
                    delay="0.2s"
                />
                <StatsCard
                    title="New Matches"
                    value={stats.matches}
                    icon={<path d="M13 10V3L4 14h7v7l9-11h-7z" />}
                    color="amber"
                    delay="0.3s"
                />
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16 animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
                <Link to="/submit?type=lost" className="group relative overflow-hidden rounded-2xl p-8 bg-white border border-red-50 hover:border-red-200 shadow-sm hover:shadow-2xl hover:shadow-red-500/10 transition-all duration-300 hover:-translate-y-1 dark:bg-zinc-900 dark:border-zinc-800 dark:hover:border-red-500/30">
                    <div className="absolute inset-0 bg-gradient-to-br from-red-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 dark:from-red-900/10 dark:to-transparent"></div>
                    <div className="relative flex items-center justify-between z-10">
                        <div>
                            <div className="w-14 h-14 rounded-2xl bg-red-50 text-red-500 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:-rotate-6 transition-transform duration-300 shadow-sm dark:bg-red-900/20 dark:text-red-400">
                                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                            </div>
                            <h3 className="text-2xl font-bold text-slate-900 mb-2 dark:text-white group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors">Report Lost Item</h3>
                            <p className="text-slate-500 text-sm dark:text-zinc-400 font-medium">Submit details about something you've lost</p>
                        </div>
                        <div className="w-12 h-12 rounded-full border border-slate-100 flex items-center justify-center group-hover:bg-red-500 group-hover:border-red-500 transition-all duration-300 text-slate-300 group-hover:text-white dark:border-zinc-700 dark:group-hover:bg-red-500 dark:group-hover:text-white shadow-sm group-hover:shadow-red-500/30">
                            <svg className="w-6 h-6 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                        </div>
                    </div>
                </Link>

                <Link to="/submit?type=found" className="group relative overflow-hidden rounded-2xl p-8 bg-white border border-green-50 hover:border-green-200 shadow-sm hover:shadow-2xl hover:shadow-green-500/10 transition-all duration-300 hover:-translate-y-1 dark:bg-zinc-900 dark:border-zinc-800 dark:hover:border-green-500/30">
                    <div className="absolute inset-0 bg-gradient-to-br from-green-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 dark:from-green-900/10 dark:to-transparent"></div>
                    <div className="relative flex items-center justify-between z-10">
                        <div>
                            <div className="w-14 h-14 rounded-2xl bg-green-50 text-green-600 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300 shadow-sm dark:bg-green-900/20 dark:text-green-400">
                                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                            </div>
                            <h3 className="text-2xl font-bold text-slate-900 mb-2 dark:text-white group-hover:text-green-600 dark:group-hover:text-green-400 transition-colors">Report Found Item</h3>
                            <p className="text-slate-500 text-sm dark:text-zinc-400 font-medium">Help return an item you've found</p>
                        </div>
                        <div className="w-12 h-12 rounded-full border border-slate-100 flex items-center justify-center group-hover:bg-green-500 group-hover:border-green-500 transition-all duration-300 text-slate-300 group-hover:text-white dark:border-zinc-700 dark:group-hover:bg-green-500 dark:group-hover:text-white shadow-sm group-hover:shadow-green-500/30">
                            <svg className="w-6 h-6 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                        </div>
                    </div>
                </Link>
            </div>

            {/* My Items Section */}
            <div className="animate-fade-in-up" style={{ animationDelay: '0.5s' }}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                    <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-3 dark:text-white">
                        My Items
                        <span className="text-sm font-normal text-slate-500 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 dark:bg-dark-800 dark:border-dark-700 dark:text-slate-400">{filteredItems.length}</span>
                    </h2>

                    <div className="bg-white p-1 rounded-xl flex gap-1 border border-slate-200 shadow-sm self-start dark:bg-dark-800 dark:border-dark-700">
                        {['all', 'lost', 'found'].map((f) => (
                            <button
                                key={f}
                                onClick={() => setFilter(f)}
                                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all capitalization ${filter === f
                                    ? 'bg-slate-900 text-white shadow-md dark:bg-primary-600'
                                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-white dark:hover:bg-dark-700'
                                    }`}
                            >
                                {f}
                            </button>
                        ))}
                    </div>
                </div>

                {filteredItems.length === 0 ? (
                    <div className="bg-white rounded-2xl p-16 text-center border-dashed border-2 border-slate-200 flex flex-col items-center justify-center dark:bg-dark-800 dark:border-dark-700">
                        <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6 animate-pulse-slow dark:bg-dark-700">
                            <svg className="w-10 h-10 text-slate-300 dark:text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                            </svg>
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-2 dark:text-white">No items found</h3>
                        <p className="text-slate-500 mb-8 max-w-sm dark:text-slate-400">You haven't reported any {filter !== 'all' ? filter : ''} items yet.</p>
                        <Link to="/submit" className="btn-primary">
                            Report First Item
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredItems.map((item, idx) => (
                            <div key={item._id} className="animate-fade-in-up fill-mode-backwards" style={{ animationDelay: `${0.1 * idx}s` }}>
                                <ItemCard item={item} onUpdate={fetchData} />
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

function StatsCard({ title, value, icon, color, delay }) {
    const colorClasses = {
        primary: { bg: 'bg-primary-50 dark:bg-primary-900/20', text: 'text-primary-600 dark:text-primary-400', ring: 'ring-primary-100 dark:ring-primary-900/30' },
        secondary: { bg: 'bg-secondary-50 dark:bg-secondary-900/20', text: 'text-secondary-600 dark:text-secondary-400', ring: 'ring-secondary-100 dark:ring-secondary-900/30' },
        red: { bg: 'bg-red-50 dark:bg-red-900/20', text: 'text-red-600 dark:text-red-400', ring: 'ring-red-100 dark:ring-red-900/30' },
        amber: { bg: 'bg-amber-50 dark:bg-amber-900/20', text: 'text-amber-600 dark:text-amber-400', ring: 'ring-amber-100 dark:ring-amber-900/30' },
        green: { bg: 'bg-green-50 dark:bg-green-900/20', text: 'text-green-600 dark:text-green-400', ring: 'ring-green-100 dark:ring-green-900/30' },
    };

    const scheme = colorClasses[color] || colorClasses.primary;

    return (
        <div className="group bg-white border border-slate-100 shadow-sm rounded-2xl p-6 animate-fade-in-up hover:shadow-xl hover:border-primary-100/50 transition-all duration-300 dark:bg-zinc-900 dark:border-zinc-800 dark:hover:border-accent-400/30 dark:hover:bg-zinc-800/80 hover:-translate-y-1" style={{ animationDelay: delay }}>
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-slate-500 text-xs font-bold mb-1 uppercase tracking-wider dark:text-zinc-400 transition-colors">{title}</p>
                    <p className="text-4xl font-black text-slate-900 dark:text-white tracking-tight">{value}</p>
                </div>
                <div className={`w-12 h-12 ${scheme.bg} rounded-xl flex items-center justify-center ${scheme.text} ring-1 ${scheme.ring} group-hover:scale-110 group-hover:rotate-6 transition-all duration-300 shadow-sm group-hover:shadow-md`}>
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} viewBox="0 0 24 24">
                        {icon}
                    </svg>
                </div>
            </div>
        </div>
    )
}
