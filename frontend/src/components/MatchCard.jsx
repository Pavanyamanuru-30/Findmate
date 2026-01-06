import { useState } from 'react';
import api from '../services/api';

export default function MatchCard({ match, onUpdate }) {
    const [status, setStatus] = useState(match.status);
    const [updating, setUpdating] = useState(false);

    const handleStatusUpdate = async (newStatus) => {
        setUpdating(true);
        try {
            const response = await api.patch(`/match/${match._id}/status`, { status: newStatus });
            const finalStatus = response.data.status;
            setStatus(finalStatus);

            if (newStatus === 'confirmed' && finalStatus === 'rejected') {
                alert('This match has been automatically rejected because one of the items was deleted.');
            }

            onUpdate();
        } catch (error) {
            console.error('Error updating match status:', error);
            const errMsg = error.response?.data?.message || error.message;
            alert(`Failed: ${errMsg}`);
        } finally {
            setUpdating(false);
        }
    };

    const getScoreColor = () => {
        if (match.score >= 0.75) return 'from-green-500 to-green-600';
        if (match.score >= 0.5) return 'from-yellow-500 to-yellow-600';
        return 'from-orange-500 to-orange-600';
    };

    const getScoreLabel = () => {
        if (match.score >= 0.75) return 'High Match';
        if (match.score >= 0.5) return 'Medium Match';
        return 'Possible Match';
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    };

    return (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 hover:-translate-y-1 hover:shadow-xl transition-all duration-300 dark:bg-dark-800 dark:border-dark-700 dark:hover:shadow-none dark:hover:bg-dark-750">
            {/* Match Score Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                <div className="flex items-center gap-4">
                    <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${getScoreColor()} flex items-center justify-center shadow-lg ring-4 ring-slate-50 dark:ring-dark-700`}>
                        <span className="text-white font-bold text-xl drop-shadow-md">
                            {(match.score * 100).toFixed(0)}%
                        </span>
                    </div>
                    <div>
                        <h3 className="text-slate-800 font-bold text-xl leading-tight dark:text-white">{getScoreLabel()}</h3>
                        <p className="text-slate-500 text-sm dark:text-slate-400">AI Confidence Score</p>
                    </div>
                </div>
                {status !== 'pending' && (
                    <span className={`px-4 py-2 rounded-full text-sm font-bold uppercase tracking-wider self-start sm:self-center flex items-center gap-2 ${status === 'confirmed'
                        ? 'bg-green-100 text-green-700 border border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800'
                        : status === 'rejected'
                            ? 'bg-red-100 text-red-700 border border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800'
                            : 'bg-yellow-100 text-yellow-800 border border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400 dark:border-yellow-800'
                        }`}>
                        {status === 'confirmed' && <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                        {status === 'rejected' && <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg>}
                        {status}
                    </span>
                )}
            </div>

            {/* Items Comparison */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8 relative">
                {/* Connector Line (Desktop) */}
                <div className="hidden md:block absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white border-4 border-slate-100 z-10 flex items-center justify-center shadow-sm dark:bg-dark-800 dark:border-dark-600">
                    <svg className="w-4 h-4 text-slate-300 dark:text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" /></svg>
                </div>

                {/* Lost Item */}
                <div className="group rounded-2xl bg-red-50 p-6 border border-red-100 dark:bg-red-900/10 dark:border-red-900/20">
                    <div className="flex items-center gap-2 mb-4">
                        <div className="p-2 bg-white rounded-lg shadow-sm text-red-500 dark:bg-dark-800 dark:text-red-400">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </div>
                        <h3 className="text-red-700 font-bold uppercase tracking-wider text-sm dark:text-red-400">Lost Item</h3>
                    </div>

                    {match.lostItemId?.imageUrl && (
                        <div className="aspect-video rounded-lg overflow-hidden mb-4 bg-white border border-red-100 dark:bg-dark-800 dark:border-red-900/30">
                            <img
                                src={match.lostItemId.imageUrl}
                                alt={match.lostItemId.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                        </div>
                    )}

                    <h4 className="text-slate-800 font-bold text-lg mb-2 dark:text-white">{match.lostItemId?.title}</h4>
                    <p className="text-slate-600 text-sm mb-4 line-clamp-2 leading-relaxed dark:text-slate-400">{match.lostItemId?.description}</p>

                    <div className="space-y-2 pt-4 border-t border-red-200/50 dark:border-red-900/30">
                        <div className="flex items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
                            <svg className="w-4 h-4 shrink-0 text-red-300 dark:text-red-400/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            <span className="truncate">{match.lostItemId?.location}</span>
                        </div>
                        <div className="flex items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
                            <svg className="w-4 h-4 shrink-0 text-red-300 dark:text-red-400/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            <span>{formatDate(match.lostItemId?.date)}</span>
                        </div>
                    </div>
                </div>

                {/* Found Item */}
                <div className="group rounded-2xl bg-secondary-50 p-6 border border-secondary-100 dark:bg-secondary-900/10 dark:border-secondary-900/20">
                    <div className="flex items-center gap-2 mb-4">
                        <div className="p-2 bg-white rounded-lg shadow-sm text-secondary-500 dark:bg-dark-800 dark:text-secondary-400">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                        </div>
                        <h3 className="text-secondary-700 font-bold uppercase tracking-wider text-sm dark:text-secondary-400">Found Item</h3>
                    </div>

                    {match.foundItemId?.imageUrl && (
                        <div className="aspect-video rounded-lg overflow-hidden mb-4 bg-white border border-secondary-100 dark:bg-dark-800 dark:border-secondary-900/30">
                            <img
                                src={match.foundItemId.imageUrl}
                                alt={match.foundItemId.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                        </div>
                    )}

                    <h4 className="text-slate-800 font-bold text-lg mb-2 dark:text-white">{match.foundItemId?.title}</h4>
                    <p className="text-slate-600 text-sm mb-4 line-clamp-2 leading-relaxed dark:text-slate-400">{match.foundItemId?.description}</p>

                    <div className="space-y-2 pt-4 border-t border-secondary-200/50 dark:border-secondary-900/30">
                        <div className="flex items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
                            <svg className="w-4 h-4 shrink-0 text-secondary-300 dark:text-secondary-400/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            <span className="truncate">{match.foundItemId?.location}</span>
                        </div>
                        <div className="flex items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
                            <svg className="w-4 h-4 shrink-0 text-secondary-300 dark:text-secondary-400/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            <span>{formatDate(match.foundItemId?.date)}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Actions */}
            {status === 'pending' && (
                <div className="flex flex-col sm:flex-row gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100 mt-4 dark:bg-dark-750 dark:border-dark-600">
                    <p className="text-slate-600 text-sm self-center sm:mr-auto py-2 dark:text-slate-300">Does this look like a match?</p>
                    <button
                        onClick={() => handleStatusUpdate('rejected')}
                        disabled={updating}
                        className="px-6 py-2.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 transition-colors font-semibold disabled:opacity-50 text-sm dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-900/20"
                    >
                        Not a Match
                    </button>
                    <button
                        onClick={() => handleStatusUpdate('confirmed')}
                        disabled={updating}
                        className="px-6 py-2.5 rounded-lg bg-green-600 text-white shadow-lg shadow-green-500/30 hover:bg-green-700 hover:scale-105 transition-all font-semibold disabled:opacity-50 text-sm"
                    >
                        Confirm Match
                    </button>
                </div>
            )}

            {match.status === 'confirmed' && (
                <div className="mt-6 p-6 bg-green-50 border border-green-100 rounded-xl relative overflow-hidden animate-fade-in dark:bg-green-900/10 dark:border-green-900/20">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-green-100 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 dark:bg-green-500/10"></div>

                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-600 dark:bg-green-900/30 dark:text-green-400">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                        </div>
                        <div>
                            <h4 className="text-green-800 font-bold text-lg leading-none dark:text-green-400">Match Confirmed!</h4>
                            <p className="text-green-600 text-sm mt-1 dark:text-green-500/80">Both items have been verified as a match.</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-white rounded-lg p-4 shadow-sm border border-green-100 dark:bg-dark-800 dark:border-green-900/20">
                            <p className="text-xs text-slate-400 uppercase font-bold tracking-wider mb-2 dark:text-slate-500">Lost Item Owner</p>
                            <p className="text-slate-800 font-medium text-lg dark:text-white">{match.lostItemId?.userId?.name || 'Unknown'}</p>
                            <div className="flex flex-col gap-1 mt-1">
                                <a href={`mailto:${match.lostItemId?.userId?.email}`} className="text-slate-500 text-sm hover:text-primary-600 transition-colors flex items-center gap-2 dark:text-slate-400 dark:hover:text-primary-400">
                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                                    {match.lostItemId?.userId?.email || 'No Email'}
                                </a>
                                {match.lostItemId?.userId?.phone && (
                                    <span className="text-slate-500 text-sm flex items-center gap-2 dark:text-slate-400">
                                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                                        {match.lostItemId?.userId?.phone}
                                    </span>
                                )}
                            </div>
                        </div>
                        <div className="bg-white rounded-lg p-4 shadow-sm border border-green-100 dark:bg-dark-800 dark:border-green-900/20">
                            <p className="text-xs text-slate-400 uppercase font-bold tracking-wider mb-2 dark:text-slate-500">Found Item Reporter</p>
                            <p className="text-slate-800 font-medium text-lg dark:text-white">{match.foundItemId?.userId?.name || 'Unknown'}</p>
                            <div className="flex flex-col gap-1 mt-1">
                                <a href={`mailto:${match.foundItemId?.userId?.email}`} className="text-slate-500 text-sm hover:text-primary-600 transition-colors flex items-center gap-2 dark:text-slate-400 dark:hover:text-primary-400">
                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                                    {match.foundItemId?.userId?.email || 'No Email'}
                                </a>
                                {match.foundItemId?.userId?.phone && (
                                    <span className="text-slate-500 text-sm flex items-center gap-2 dark:text-slate-400">
                                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                                        {match.foundItemId?.userId?.phone}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
