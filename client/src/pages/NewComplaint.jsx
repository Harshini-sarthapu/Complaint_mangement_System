import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import complaintService from '../services/complaintService';
import Navbar from '../components/Navbar';
import Spinner from '../components/Spinner';
import toast from 'react-hot-toast';
import {
    Send,
    FileText,
    AlertTriangle,
    Upload,
    X
} from 'lucide-react';

const categories = [
    'Infrastructure',
    'Water Supply',
    'Electricity',
    'Sanitation',
    'Roads',
    'Public Safety',
    'Healthcare',
    'Education',
    'Transportation',
    'Environment',
    'Other'
];

const priorities = ['Low', 'Medium', 'High'];

const NewComplaint = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        category: '',
        description: '',
        priority: 'Medium',
        attachment: null
    });
    const [fileName, setFileName] = useState('');

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                toast.error('File size must be less than 5MB');
                return;
            }
            setFormData({ ...formData, attachment: file });
            setFileName(file.name);
        }
    };

    const removeFile = () => {
        setFormData({ ...formData, attachment: null });
        setFileName('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.category) {
            toast.error('Please select a category');
            return;
        }

        if (formData.description.length < 10) {
            toast.error('Description must be at least 10 characters');
            return;
        }

        setLoading(true);

        try {
            const response = await complaintService.create(formData);
            if (response.success) {
                toast.success('Complaint submitted successfully!');
                navigate('/my-complaints');
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to submit complaint');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />

            <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Submit a Complaint</h1>
                    <p className="text-gray-600 mt-1">Fill in the details below to register your complaint</p>
                </div>

                {/* Form */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* User Info (Auto-filled) */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Your Name
                                </label>
                                <input
                                    type="text"
                                    value={user?.name || ''}
                                    disabled
                                    className="w-full px-4 py-3 border border-gray-200 rounded-lg bg-gray-50 text-gray-600"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Your Email
                                </label>
                                <input
                                    type="email"
                                    value={user?.email || ''}
                                    disabled
                                    className="w-full px-4 py-3 border border-gray-200 rounded-lg bg-gray-50 text-gray-600"
                                />
                            </div>
                        </div>

                        {/* Category */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Category <span className="text-red-500">*</span>
                            </label>
                            <select
                                name="category"
                                value={formData.category}
                                onChange={handleChange}
                                required
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                            >
                                <option value="">Select a category</option>
                                {categories.map((cat) => (
                                    <option key={cat} value={cat}>{cat}</option>
                                ))}
                            </select>
                        </div>

                        {/* Priority */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Priority
                            </label>
                            <div className="flex space-x-4">
                                {priorities.map((priority) => (
                                    <label
                                        key={priority}
                                        className={`flex-1 flex items-center justify-center px-4 py-3 border rounded-lg cursor-pointer transition-all ${formData.priority === priority
                                                ? priority === 'High'
                                                    ? 'border-red-500 bg-red-50 text-red-700'
                                                    : priority === 'Medium'
                                                        ? 'border-amber-500 bg-amber-50 text-amber-700'
                                                        : 'border-blue-500 bg-blue-50 text-blue-700'
                                                : 'border-gray-300 hover:border-gray-400'
                                            }`}
                                    >
                                        <input
                                            type="radio"
                                            name="priority"
                                            value={priority}
                                            checked={formData.priority === priority}
                                            onChange={handleChange}
                                            className="sr-only"
                                        />
                                        <span className="font-medium">{priority}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Description */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Description <span className="text-red-500">*</span>
                            </label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                required
                                rows={5}
                                minLength={10}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all resize-none"
                                placeholder="Describe your complaint in detail..."
                            />
                            <p className="text-sm text-gray-500 mt-1">
                                {formData.description.length}/500 characters (minimum 10)
                            </p>
                        </div>

                        {/* File Upload */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Attachment (Optional)
                            </label>
                            {!fileName ? (
                                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-indigo-400 transition-colors">
                                    <Upload className="h-10 w-10 text-gray-400 mx-auto mb-3" />
                                    <label className="cursor-pointer">
                                        <span className="text-indigo-600 font-medium hover:underline">Click to upload</span>
                                        <span className="text-gray-500"> or drag and drop</span>
                                        <input
                                            type="file"
                                            onChange={handleFileChange}
                                            accept=".jpg,.jpeg,.png,.gif,.pdf,.doc,.docx"
                                            className="hidden"
                                        />
                                    </label>
                                    <p className="text-sm text-gray-500 mt-2">
                                        PNG, JPG, GIF, PDF, DOC up to 5MB
                                    </p>
                                </div>
                            ) : (
                                <div className="flex items-center justify-between px-4 py-3 bg-indigo-50 border border-indigo-200 rounded-lg">
                                    <div className="flex items-center space-x-3">
                                        <FileText className="h-5 w-5 text-indigo-600" />
                                        <span className="text-sm text-indigo-700 font-medium truncate max-w-xs">
                                            {fileName}
                                        </span>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={removeFile}
                                        className="text-indigo-600 hover:text-indigo-800"
                                    >
                                        <X className="h-5 w-5" />
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Submit Button */}
                        <div className="flex items-center justify-between pt-4">
                            <p className="text-sm text-gray-500 flex items-center">
                                <AlertTriangle className="h-4 w-4 mr-1 text-amber-500" />
                                Fields marked with * are required
                            </p>
                            <button
                                type="submit"
                                disabled={loading}
                                className="px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg font-semibold shadow-lg shadow-indigo-500/30 hover:shadow-xl hover:shadow-indigo-500/40 transition-all duration-200 flex items-center space-x-2 disabled:opacity-70"
                            >
                                {loading ? (
                                    <Spinner size="sm" className="text-white" />
                                ) : (
                                    <>
                                        <Send className="h-5 w-5" />
                                        <span>Submit Complaint</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </main>
        </div>
    );
};

export default NewComplaint;
