import { useState } from 'react';
import api from '../services/api';

export default function ItemCard({ item, onUpdate }) {
    const [deleting, setDeleting] = useState(false);

    const handleDelete = async () => {
        if (!confirm('Are you sure you want to delete this item?')) return;

        setDeleting(true);
        try {
            await api.delete(`/items/${item._id}`);
            onUpdate();
        } catch (error) {
            console.error('Error deleting item:', error);
            const errMsg = error.response?.data?.message || error.message;
            alert(`Failed: ${errMsg}`);
        } finally {
            setDeleting(false);
        }
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    };

    return (
        <div className="glass-card overflow-hidden group hover:-translate-y-2 hover:shadow-xl hover:shadow-slate-200 transition-all duration-300 flex flex-col h-full bg-white border border-slate-200 dark:bg-dark-800 dark:border-dark-700 dark:hover:shadow-none dark:hover:bg-dark-750">
            {item.imageUrl && (
                <div className="h-48 overflow-hidden bg-slate-100 relative dark:bg-dark-900">
                    <img
                        src={`http://localhost:5000${item.imageUrl}`}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </div>
            )}

            <div className="p-6 flex-1 flex flex-col">
                <div className="mb-4">
                    <div className="flex items-start justify-between gap-2 mb-2">
                        <h3 className="text-xl font-bold text-slate-800 leading-tight dark:text-white">{item.title}</h3>
                        <div className="flex flex-col items-end gap-2">
                            <span className={`badge ${item.type === 'lost' ? 'badge-lost' : 'badge-found'}`}>
                                {item.type}
                            </span>
                        </div>
                    </div>

                    <div className="flex gap-2 flex-wrap mb-3">
                        <span className="badge bg-slate-100 text-slate-600 border-slate-200 dark:bg-dark-700 dark:text-slate-300 dark:border-dark-600">
                            {item.category}
                        </span>
                        {item.verified && (
                            <span className="badge badge-success">
                                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                                Verified
                            </span>
                        )}
                    </div>
                </div>

                <p className="text-slate-500 mb-6 line-clamp-3 text-sm flex-1 leading-relaxed dark:text-slate-400">{item.description}</p>

                <div className="space-y-3 mb-6 pt-4 border-t border-slate-100 dark:border-dark-700">
                    <div className="flex items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
                        <div className="p-1.5 rounded-lg bg-slate-50 text-slate-400 dark:bg-dark-700 dark:text-slate-500">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                        </div>
                        <span>{item.location}</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
                        <div className="p-1.5 rounded-lg bg-slate-50 text-slate-400 dark:bg-dark-700 dark:text-slate-500">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                        </div>
                        <span>{formatDate(item.date)}</span>
                    </div>
                </div>

                <button
                    onClick={handleDelete}
                    disabled={deleting}
                    className="w-full btn-secondary text-sm py-2 hover:bg-red-50 hover:text-red-600 hover:border-red-200 disabled:opacity-50 dark:hover:bg-red-900/20 dark:hover:text-red-400 dark:hover:border-red-900/30"
                >
                    {deleting ? 'Deleting...' : 'Delete Item'}
                </button>
            </div>
        </div>
    );
}
