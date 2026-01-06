import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../services/api';

export default function SubmitItem() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const [image, setImage] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [type, setType] = useState(searchParams.get('type') || 'lost');
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        category: '',
        location: '',
        date: ''
    });

    const categories = [
        'Electronics',
        'Clothing',
        'Accessories',
        'Documents',
        'Keys',
        'Bags',
        'Books',
        'Jewelry',
        'Sports Equipment',
        'Pets',
        'Other'
    ];

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImage(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        if (type === 'found' && !image) {
            setError('Image is required when reporting a found item');
            setLoading(false);
            return;
        }

        try {
            const payload = new FormData();

            payload.append('type', type);
            payload.append('title', formData.title);
            payload.append('description', formData.description);
            payload.append('category', formData.category);
            payload.append('location', formData.location);
            payload.append('date', formData.date);

            if (image) {
                payload.append('image', image);
            }

            const res = await api.post('/items', payload);
            navigate('/dashboard');

        } catch (err) {
            console.error('Submission Error:', err);
            const errorMessage = err.response
                ? `Server Error (${err.response.status}): ${err.response.data.message || err.response.statusText}`
                : `Network Error: ${err.message}`;
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto px-4 py-8 mt-20 relative">
            <div className="mb-8 text-center animate-fade-in-up">
                <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4 dark:text-white">
                    Report <span className={type === 'lost' ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'}>{type === 'lost' ? 'Lost' : 'Found'}</span> Item
                </h1>
                <p className="text-slate-500 text-lg dark:text-slate-400">
                    {type === 'lost'
                        ? 'Provide details about the item you lost to help us find it.'
                        : 'Provide details about the item you found to help return it.'}
                </p>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 px-6 py-4 rounded-xl mb-8 flex items-center gap-3 animate-shake dark:bg-red-900/20 dark:border-red-900/50 dark:text-red-300">
                    <svg className="w-6 h-6 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {error}
                </div>
            )}

            <div className="glass-card p-8 md:p-10 animate-fade-in-up shadow-xl" style={{ animationDelay: '0.1s' }}>
                {/* Type Toggle */}
                <div className="flex bg-slate-100 p-1.5 rounded-xl mb-8 relative border border-slate-200 dark:bg-dark-900 dark:border-dark-700">
                    <button
                        type="button"
                        onClick={() => setType('lost')}
                        className={`flex-1 py-3 px-6 rounded-lg font-semibold transition-all duration-300 relative z-10 flex items-center justify-center gap-2 ${type === 'lost'
                            ? 'bg-white text-red-600 shadow-sm ring-1 ring-slate-200 dark:bg-dark-800 dark:text-red-400 dark:ring-dark-700'
                            : 'text-slate-500 hover:text-slate-700 hover:bg-white/50 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-dark-800/50'
                            }`}
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                        Lost Item
                    </button>
                    <button
                        type="button"
                        onClick={() => setType('found')}
                        className={`flex-1 py-3 px-6 rounded-lg font-semibold transition-all duration-300 relative z-10 flex items-center justify-center gap-2 ${type === 'found'
                            ? 'bg-white text-green-600 shadow-sm ring-1 ring-slate-200 dark:bg-dark-800 dark:text-green-400 dark:ring-dark-700'
                            : 'text-slate-500 hover:text-slate-700 hover:bg-white/50 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-dark-800/50'
                            }`}
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                        Found Item
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                    {/* Image Upload */}
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2 dark:text-slate-300">
                            Item Photo {type === 'found' ? '(Required)' : '(Optional)'}
                        </label>
                        <div className="group relative">
                            <input
                                type="file"
                                id="image-upload"
                                accept="image/*"
                                onChange={handleImageChange}
                                className="hidden"
                            />
                            <label
                                htmlFor="image-upload"
                                className={`flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-2xl cursor-pointer transition-all duration-300 overflow-hidden ${imagePreview
                                    ? 'border-primary-500 bg-slate-50 dark:bg-dark-900'
                                    : 'border-slate-300 bg-slate-50 hover:bg-slate-100 hover:border-primary-500 dark:border-dark-600 dark:bg-dark-900 dark:hover:bg-dark-800'
                                    }`}
                            >
                                {imagePreview ? (
                                    <div className="relative w-full h-full">
                                        <img src={imagePreview} alt="Preview" className="w-full h-full object-contain p-2" />
                                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                            <p className="text-white font-medium flex items-center gap-2">
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                                                Change Photo
                                            </p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center px-4">
                                        <div className="w-16 h-16 rounded-full bg-slate-200 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300 group-hover:bg-primary-100 group-hover:text-primary-600 dark:bg-dark-700 dark:group-hover:bg-primary-900/30">
                                            <svg className="w-8 h-8 text-slate-400 group-hover:text-primary-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                            </svg>
                                        </div>
                                        <p className="mb-2 text-sm text-slate-600 font-medium dark:text-slate-400">Click to upload or drag and drop</p>
                                        <p className="text-xs text-slate-400 dark:text-slate-500">SVG, PNG, JPG or GIF (MAX. 800x400px)</p>
                                    </div>
                                )}
                            </label>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Title */}
                        <div className="md:col-span-2">
                            <label htmlFor="title" className="block text-sm font-bold text-slate-700 mb-2 dark:text-slate-300">
                                Item Title *
                            </label>
                            <input
                                id="title"
                                name="title"
                                type="text"
                                required
                                value={formData.title}
                                onChange={handleChange}
                                className="glass-input w-full"
                                placeholder="e.g., Blue iPhone 13 Pro"
                            />
                        </div>

                        {/* Category */}
                        <div>
                            <label htmlFor="category" className="block text-sm font-bold text-slate-700 mb-2 dark:text-slate-300">
                                Category *
                            </label>
                            <div className="relative">
                                <select
                                    id="category"
                                    name="category"
                                    required
                                    value={formData.category}
                                    onChange={handleChange}
                                    className="glass-input w-full appearance-none cursor-pointer"
                                >
                                    <option value="" className="text-slate-400">Select a category</option>
                                    {categories.map(cat => (
                                        <option key={cat} value={cat} className="text-slate-900 dark:text-white dark:bg-dark-800">{cat}</option>
                                    ))}
                                </select>
                                <div className="absolute inset-y-0 right-0 flex items-center px-4 pointer-events-none text-slate-500">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                                </div>
                            </div>
                        </div>

                        {/* Date */}
                        <div>
                            <label htmlFor="date" className="block text-sm font-bold text-slate-700 mb-2 dark:text-slate-300">
                                Date {type === 'lost' ? 'Lost' : 'Found'} *
                            </label>
                            <input
                                id="date"
                                name="date"
                                type="date"
                                required
                                value={formData.date}
                                onChange={handleChange}
                                max={new Date().toISOString().split('T')[0]}
                                className="glass-input w-full dark:[color-scheme:dark]"
                            />
                        </div>

                        {/* Location */}
                        <div className="md:col-span-2">
                            <label htmlFor="location" className="block text-sm font-bold text-slate-700 mb-2 dark:text-slate-300">
                                Location *
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                                </div>
                                <input
                                    id="location"
                                    name="location"
                                    type="text"
                                    required
                                    value={formData.location}
                                    onChange={handleChange}
                                    className="glass-input w-full pl-11"
                                    placeholder="e.g., Central Library, 3rd floor"
                                />
                            </div>
                        </div>

                        {/* Description */}
                        <div className="md:col-span-2">
                            <label htmlFor="description" className="block text-sm font-bold text-slate-700 mb-2 dark:text-slate-300">
                                Detailed Description *
                            </label>
                            <textarea
                                id="description"
                                name="description"
                                required
                                value={formData.description}
                                onChange={handleChange}
                                rows={5}
                                className="glass-input w-full resize-none"
                                placeholder="Provide as many details as possible (color, brand, distinctive features, serial number, etc.)"
                            />
                            <p className="text-slate-400 text-xs mt-2 flex items-center gap-1">
                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                Detailed descriptions improve match accuracy by 40%
                            </p>
                        </div>
                    </div>

                    {/* Submit Button */}
                    <div className="pt-6 border-t border-slate-100 flex gap-4 dark:border-dark-700">
                        <button
                            type="button"
                            onClick={() => navigate('/dashboard')}
                            className="px-8 py-3 bg-slate-100 text-slate-600 rounded-xl hover:bg-slate-200 transition-all font-semibold dark:bg-dark-800 dark:text-slate-300 dark:hover:bg-dark-700"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className={`flex-1 py-3 text-lg font-bold rounded-xl shadow-lg text-white transition-all duration-300 transform hover:-translate-y-1 active:translate-y-0 disabled:opacity-70 disabled:cursor-not-allowed ${loading ? 'cursor-wait' : ''} ${type === 'lost'
                                    ? 'bg-red-600 hover:bg-red-700 shadow-red-500/30'
                                    : 'bg-green-600 hover:bg-green-700 shadow-green-500/30'
                                }`}
                        >
                            {loading ? (
                                <span className="flex items-center justify-center gap-2">
                                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Processing...
                                </span>
                            ) : (
                                `Submit ${type === 'lost' ? 'Lost' : 'Found'} Item`
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
