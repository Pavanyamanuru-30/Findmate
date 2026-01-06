import { useState, useEffect } from 'react';
import api from '../services/api';

export default function AdminPanel() {
    const [items, setItems] = useState([]);
    const [matches, setMatches] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('items');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [itemsRes, matchesRes, usersRes] = await Promise.all([
                api.get('/api/admin/items'),
                api.get('/api/admin/matches'),
                api.get('/api/admin/users')
            ]);
            setItems(itemsRes.data);
            setMatches(matchesRes.data);
            setUsers(usersRes.data);
        } catch (error) {
            console.error('Error fetching admin data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyItem = async (itemId) => {
        try {
            await api.patch(`/api/admin/items/${itemId}/verify`);
            fetchData();
        } catch (error) {
            console.error('Error verifying item:', error);
        }
    };

    const handleDeleteItem = async (itemId) => {
        if (!confirm('Are you sure you want to delete this item?')) return;
        try {
            await api.delete(`/api/admin/items/${itemId}`);
            fetchData();
        } catch (error) {
            console.error('Error deleting item:', error);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-dark-900">
                <div className="flex flex-col items-center">
                    <div className="w-16 h-16 border-4 border-primary-100 border-t-primary-600 rounded-full animate-spin mb-4 dark:border-primary-900/30 dark:border-t-primary-500"></div>
                    <p className="text-slate-500 font-medium dark:text-slate-400">Loading admin panel...</p>
                </div>
            </div>
        );
    }

    const stats = {
        totalItems: items.length,
        totalUsers: users.length,
        totalMatches: matches.length,
        pendingVerification: items.filter(i => !i.verified).length
    };

    return (
        <div className="max-w-7xl mx-auto px-4 py-8 mt-20">
            <div className="mb-10 animate-fade-in-up">
                <h1 className="text-4xl font-bold text-slate-900 mb-2 dark:text-white">Admin Dashboard</h1>
                <p className="text-slate-500 text-lg dark:text-slate-400">Manage users, items, and verification requests</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 relative overflow-hidden group dark:bg-dark-800 dark:border-dark-700">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                        <svg className="w-16 h-16 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                    </div>
                    <p className="text-slate-500 text-sm font-bold uppercase tracking-wider mb-2 dark:text-slate-400">Total Users</p>
                    <p className="text-4xl font-bold text-slate-900 dark:text-white">{stats.totalUsers}</p>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 relative overflow-hidden group dark:bg-dark-800 dark:border-dark-700">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                        <svg className="w-16 h-16 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
                    </div>
                    <p className="text-slate-500 text-sm font-bold uppercase tracking-wider mb-2 dark:text-slate-400">Total Items</p>
                    <p className="text-4xl font-bold text-slate-900 dark:text-white">{stats.totalItems}</p>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 relative overflow-hidden group dark:bg-dark-800 dark:border-dark-700">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                        <svg className="w-16 h-16 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                    </div>
                    <p className="text-slate-500 text-sm font-bold uppercase tracking-wider mb-2 dark:text-slate-400">Total Matches</p>
                    <p className="text-4xl font-bold text-slate-900 dark:text-white">{stats.totalMatches}</p>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-yellow-200 relative overflow-hidden group dark:bg-dark-800 dark:border-yellow-900/30">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                        <svg className="w-16 h-16 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    </div>
                    <p className="text-yellow-600 text-sm font-bold uppercase tracking-wider mb-2 dark:text-yellow-500">Pending Verification</p>
                    <p className="text-4xl font-bold text-yellow-500">{stats.pendingVerification}</p>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-6 border-b border-slate-200 animate-fade-in-up dark:border-dark-700" style={{ animationDelay: '0.2s' }}>
                <button
                    onClick={() => setActiveTab('items')}
                    className={`px-6 py-3 font-semibold transition-all border-b-2 ${activeTab === 'items'
                        ? 'border-primary-600 text-primary-600 dark:text-primary-400 dark:border-primary-400'
                        : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:border-dark-600'
                        }`}
                >
                    Items Database
                </button>
                <button
                    onClick={() => setActiveTab('matches')}
                    className={`px-6 py-3 font-semibold transition-all border-b-2 ${activeTab === 'matches'
                        ? 'border-primary-600 text-primary-600 dark:text-primary-400 dark:border-primary-400'
                        : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:border-dark-600'
                        }`}
                >
                    Match History
                </button>
                <button
                    onClick={() => setActiveTab('users')}
                    className={`px-6 py-3 font-semibold transition-all border-b-2 ${activeTab === 'users'
                        ? 'border-primary-600 text-primary-600 dark:text-primary-400 dark:border-primary-400'
                        : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:border-dark-600'
                        }`}
                >
                    Users
                </button>
            </div>

            {/* Content */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden animate-fade-in-up dark:bg-dark-800 dark:border-dark-700" style={{ animationDelay: '0.3s' }}>
                {activeTab === 'items' && (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50 border-b border-slate-200 dark:bg-dark-900 dark:border-dark-700">
                                <tr>
                                    <th className="px-6 py-4 text-slate-500 font-bold text-sm uppercase tracking-wider dark:text-slate-400">Title</th>
                                    <th className="px-6 py-4 text-slate-500 font-bold text-sm uppercase tracking-wider dark:text-slate-400">Type</th>
                                    <th className="px-6 py-4 text-slate-500 font-bold text-sm uppercase tracking-wider dark:text-slate-400">Category</th>
                                    <th className="px-6 py-4 text-slate-500 font-bold text-sm uppercase tracking-wider dark:text-slate-400">Status</th>
                                    <th className="px-6 py-4 text-slate-500 font-bold text-sm uppercase tracking-wider dark:text-slate-400">User</th>
                                    <th className="px-6 py-4 text-slate-500 font-bold text-sm uppercase tracking-wider dark:text-slate-400">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-dark-700">
                                {items.map((item) => (
                                    <tr key={item._id} className="hover:bg-slate-50 transition-colors group dark:hover:bg-dark-750">
                                        <td className="px-6 py-4 text-slate-900 font-medium dark:text-white">{item.title}</td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${item.type === 'lost'
                                                ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400'
                                                : 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400'
                                                }`}>
                                                {item.type}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-slate-600 dark:text-slate-300">{item.category}</td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 rounded-full text-xs font-semibold flex w-fit items-center gap-1 ${item.verified
                                                ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'
                                                : 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400'
                                                }`}>
                                                <span className={`w-1.5 h-1.5 rounded-full ${item.verified ? 'bg-blue-500' : 'bg-yellow-500'}`}></span>
                                                {item.verified ? 'Verified' : 'Pending'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-slate-600 dark:text-slate-300">{item.user?.name}</td>
                                        <td className="px-6 py-4">
                                            <div className="flex gap-2 opacity-60 group-hover:opacity-100 transition-opacity">
                                                {!item.verified && (
                                                    <button
                                                        onClick={() => handleVerifyItem(item._id)}
                                                        className="px-3 py-1.5 bg-green-100 text-green-700 rounded hover:bg-green-200 transition-colors text-xs font-bold uppercase tracking-wider dark:bg-green-900/30 dark:text-green-400 dark:hover:bg-green-900/50"
                                                    >
                                                        Verify
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => handleDeleteItem(item._id)}
                                                    className="px-3 py-1.5 bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors text-xs font-bold uppercase tracking-wider dark:bg-red-900/30 dark:text-red-400 dark:hover:bg-red-900/50"
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {activeTab === 'matches' && (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50 border-b border-slate-200 dark:bg-dark-900 dark:border-dark-700">
                                <tr>
                                    <th className="px-6 py-4 text-slate-500 font-bold text-sm uppercase tracking-wider dark:text-slate-400">Lost Item</th>
                                    <th className="px-6 py-4 text-slate-500 font-bold text-sm uppercase tracking-wider dark:text-slate-400">Found Item</th>
                                    <th className="px-6 py-4 text-slate-500 font-bold text-sm uppercase tracking-wider dark:text-slate-400">Score</th>
                                    <th className="px-6 py-4 text-slate-500 font-bold text-sm uppercase tracking-wider dark:text-slate-400">Status</th>
                                    <th className="px-6 py-4 text-slate-500 font-bold text-sm uppercase tracking-wider dark:text-slate-400">Date</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-dark-700">
                                {matches.map((match) => (
                                    <tr key={match._id} className="hover:bg-slate-50 transition-colors dark:hover:bg-dark-750">
                                        <td className="px-6 py-4 text-slate-900 font-medium dark:text-white">{match.lostItem?.title}</td>
                                        <td className="px-6 py-4 text-slate-900 font-medium dark:text-white">{match.foundItem?.title}</td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-24 bg-slate-100 rounded-full h-1.5 overflow-hidden dark:bg-dark-700">
                                                    <div
                                                        className={`h-full rounded-full ${match.matchScore >= 0.75 ? 'bg-green-500' :
                                                            match.matchScore >= 0.5 ? 'bg-yellow-500' : 'bg-orange-500'
                                                            }`}
                                                        style={{ width: `${match.matchScore * 100}%` }}
                                                    />
                                                </div>
                                                <span className="text-slate-700 font-bold text-sm dark:text-slate-300">
                                                    {(match.matchScore * 100).toFixed(0)}%
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${match.status === 'confirmed'
                                                ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                                : match.status === 'rejected'
                                                    ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                                                    : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                                                }`}>
                                                {match.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-slate-500 text-sm dark:text-slate-400">
                                            {new Date(match.createdAt).toLocaleDateString()}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {activeTab === 'users' && (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50 border-b border-slate-200 dark:bg-dark-900 dark:border-dark-700">
                                <tr>
                                    <th className="px-6 py-4 text-slate-500 font-bold text-sm uppercase tracking-wider dark:text-slate-400">Name</th>
                                    <th className="px-6 py-4 text-slate-500 font-bold text-sm uppercase tracking-wider dark:text-slate-400">Email</th>
                                    <th className="px-6 py-4 text-slate-500 font-bold text-sm uppercase tracking-wider dark:text-slate-400">Phone</th>
                                    <th className="px-6 py-4 text-slate-500 font-bold text-sm uppercase tracking-wider dark:text-slate-400">Role</th>
                                    <th className="px-6 py-4 text-slate-500 font-bold text-sm uppercase tracking-wider dark:text-slate-400">Joined</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-dark-700">
                                {users.map((user) => (
                                    <tr key={user._id} className="hover:bg-slate-50 transition-colors dark:hover:bg-dark-750">
                                        <td className="px-6 py-4 text-slate-900 font-medium dark:text-white">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 font-bold text-xs dark:bg-primary-900/30 dark:text-primary-400">
                                                    {user.name.charAt(0)}
                                                </div>
                                                {user.name}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-slate-600 dark:text-slate-300">{user.email}</td>
                                        <td className="px-6 py-4 text-slate-600 dark:text-slate-300">{user.phone}</td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${user.role === 'admin'
                                                ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400'
                                                : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                                                }`}>
                                                {user.role}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-slate-500 text-sm dark:text-slate-400">
                                            {new Date(user.createdAt).toLocaleDateString()}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
