import { useState, useEffect } from 'react';
import api from '../services/api';
import MatchCard from '../components/MatchCard';

export default function Matches() {
    const [matches, setMatches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // all, high, medium, low

    useEffect(() => {
        fetchMatches();
    }, []);

    const fetchMatches = async () => {
        try {
            const response = await api.get('/match/results');
            setMatches(response.data);
        } catch (error) {
            console.error('Error fetching matches:', error);
        } finally {
            setLoading(false);
        }
    };

    const getScoreLabel = (score) => {
        if (score >= 0.75) return 'high';
        if (score >= 0.5) return 'medium';
        return 'low';
    };

    const filteredMatches = filter === 'all'
        ? matches
        : matches.filter(match => getScoreLabel(match.score) === filter);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="flex flex-col items-center">
                    <div className="w-16 h-16 border-4 border-primary-100 border-t-primary-600 rounded-full animate-spin mb-4"></div>
                    <p className="text-slate-500 font-medium">Finding potential matches...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 py-8 mt-20 relative">
            {/* Decor */}
            <div className="absolute top-20 right-0 w-[600px] h-[600px] bg-secondary-100/50 rounded-full blur-[120px] pointer-events-none -z-10 dark:bg-secondary-900/20"></div>

            <div className="mb-12 animate-fade-in-up">
                <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4 dark:text-white">AI-Powered Matches</h1>
                <p className="text-slate-500 text-lg max-w-2xl dark:text-slate-400">
                    Our machine learning algorithm automatically analyzes reported items to find potential matches based on image similarity, description, and location.
                </p>
            </div>

            {/* Filter Buttons */}
            <div className="flex flex-wrap gap-3 mb-10 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
                <button
                    onClick={() => setFilter('all')}
                    className={`px-6 py-2.5 rounded-xl font-semibold transition-all duration-300 ${filter === 'all'
                        ? 'bg-primary-600 text-white shadow-lg shadow-primary-500/25 scale-105'
                        : 'bg-white border border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-900 dark:bg-dark-800 dark:border-dark-700 dark:text-slate-400 dark:hover:bg-dark-700 dark:hover:text-slate-200'
                        }`}
                >
                    All Matches <span className="ml-2 opacity-60 text-sm">({matches.length})</span>
                </button>
                <button
                    onClick={() => setFilter('high')}
                    className={`px-6 py-2.5 rounded-xl font-semibold transition-all duration-300 ${filter === 'high'
                        ? 'bg-green-500 text-white shadow-lg shadow-green-500/25 scale-105'
                        : 'bg-white border border-slate-200 text-slate-500 hover:bg-green-50 hover:text-green-600 hover:border-green-200 dark:bg-dark-800 dark:border-dark-700 dark:text-slate-400 dark:hover:bg-green-900/30 dark:hover:text-green-400 dark:hover:border-green-900/50'
                        }`}
                >
                    High Confidence <span className="ml-2 opacity-60 text-sm">({matches.filter(m => getScoreLabel(m.score) === 'high').length})</span>
                </button>
                <button
                    onClick={() => setFilter('medium')}
                    className={`px-6 py-2.5 rounded-xl font-semibold transition-all duration-300 ${filter === 'medium'
                        ? 'bg-yellow-500 text-white shadow-lg shadow-yellow-500/25 scale-105'
                        : 'bg-white border border-slate-200 text-slate-500 hover:bg-yellow-50 hover:text-yellow-600 hover:border-yellow-200 dark:bg-dark-800 dark:border-dark-700 dark:text-slate-400 dark:hover:bg-yellow-900/30 dark:hover:text-yellow-400 dark:hover:border-yellow-900/50'
                        }`}
                >
                    Medium <span className="ml-2 opacity-60 text-sm">({matches.filter(m => getScoreLabel(m.score) === 'medium').length})</span>
                </button>
                <button
                    onClick={() => setFilter('low')}
                    className={`px-6 py-2.5 rounded-xl font-semibold transition-all duration-300 ${filter === 'low'
                        ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/25 scale-105'
                        : 'bg-white border border-slate-200 text-slate-500 hover:bg-orange-50 hover:text-orange-600 hover:border-orange-200 dark:bg-dark-800 dark:border-dark-700 dark:text-slate-400 dark:hover:bg-orange-900/30 dark:hover:text-orange-400 dark:hover:border-orange-900/50'
                        }`}
                >
                    Low <span className="ml-2 opacity-60 text-sm">({matches.filter(m => getScoreLabel(m.score) === 'low').length})</span>
                </button>
            </div>

            {/* Matches Grid */}
            {filteredMatches.length === 0 ? (
                <div className="bg-white rounded-2xl p-16 text-center border-dashed border-2 border-slate-200 flex flex-col items-center justify-center animate-fade-in-up dark:bg-dark-800 dark:border-dark-700" style={{ animationDelay: '0.2s' }}>
                    <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-6 animate-pulse-slow dark:bg-dark-700">
                        <svg className="w-12 h-12 text-slate-300 dark:text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </div>
                    <p className="text-slate-900 text-xl font-bold mb-2 dark:text-white">No matches found</p>
                    <p className="text-slate-500 max-w-md mx-auto dark:text-slate-400">
                        {filter === 'all'
                            ? 'We haven\'t found any potential matches for your items yet. Check back later!'
                            : `No matches found with ${filter} confidence score at this time.`}
                    </p>
                </div>
            ) : (
                <div className="space-y-8 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
                    {filteredMatches.map((match, idx) => (
                        <div key={match._id} style={{ animationDelay: `${0.1 * idx}s` }} className="animate-fade-in-up fill-mode-backwards">
                            <MatchCard match={match} onUpdate={fetchMatches} />
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
