import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import complaintService from '../services/complaintService';
import Navbar from '../components/Navbar';
import Spinner from '../components/Spinner';
import {
    ArrowLeft,
    Calendar,
    Clock,
    User,
    Mail,
    Tag,
    AlertCircle,
    MessageSquare,
    FileText,
    CheckCircle
} from 'lucide-react';

const statusStyles = {
    'Pending': 'bg-amber-100 text-amber-800 border-amber-200',
    'In Progress': 'bg-blue-100 text-blue-800 border-blue-200',
    'Resolved': 'bg-green-100 text-green-800 border-green-200',
    'Rejected': 'bg-red-100 text-red-800 border-red-200'
};

const priorityStyles = {
    'Low': 'bg-sky-100 text-sky-800',
    'Medium': 'bg-amber-100 text-amber-800',
    'High': 'bg-red-100 text-red-800'
};

const ComplaintDetails = () => {
    const { id } = useParams();
    const [complaint, setComplaint] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchComplaint();
    }, [id]);

    const fetchComplaint = async () => {
        try {
            const response = await complaintService.getById(id);
            setComplaint(response.data.complaint);
        } catch (error) {
            console.error('Failed to fetch complaint:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50">
                <Navbar />
                <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
                    <Spinner size="lg" />
                </div>
            </div>
        );
    }

    if (!complaint) {
        return (
            <div className="min-h-screen bg-gray-50">
                <Navbar />
                <div className="max-w-3xl mx-auto px-4 py-12 text-center">
                    <FileText className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <h2 className="text-xl font-semibold text-gray-900 mb-2">Complaint not found</h2>
                    <p className="text-gray-500 mb-4">The complaint you're looking for doesn't exist.</p>
                    <Link to="/my-complaints" className="text-indigo-600 hover:underline">
                        Go back to My Complaints
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />

            <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Back Button */}
                <Link
                    to="/my-complaints"
                    className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-6 transition-colors"
                >
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back to My Complaints
                </Link>

                {/* Main Card */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-8 text-white">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <p className="text-indigo-200 text-sm font-mono">{complaint.complaintId}</p>
                                <h1 className="text-2xl font-bold mt-1">{complaint.category}</h1>
                            </div>
                            <span className={`mt-4 sm:mt-0 inline-flex px-4 py-2 rounded-full text-sm font-semibold border ${statusStyles[complaint.status]}`}>
                                {complaint.status}
                            </span>
                        </div>
                    </div>

                    {/* Content */}
                    <div className="p-6">
                        {/* Info Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                            <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                                <User className="h-5 w-5 text-gray-400" />
                                <div>
                                    <p className="text-xs text-gray-500">Name</p>
                                    <p className="font-medium text-gray-900">{complaint.name}</p>
                                </div>
                            </div>
                            <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                                <Mail className="h-5 w-5 text-gray-400" />
                                <div>
                                    <p className="text-xs text-gray-500">Email</p>
                                    <p className="font-medium text-gray-900 truncate">{complaint.email}</p>
                                </div>
                            </div>
                            <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                                <Tag className="h-5 w-5 text-gray-400" />
                                <div>
                                    <p className="text-xs text-gray-500">Priority</p>
                                    <span className={`inline-block px-2 py-0.5 rounded text-xs font-semibold ${priorityStyles[complaint.priority]}`}>
                                        {complaint.priority}
                                    </span>
                                </div>
                            </div>
                            <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                                <AlertCircle className="h-5 w-5 text-gray-400" />
                                <div>
                                    <p className="text-xs text-gray-500">Department</p>
                                    <p className="font-medium text-gray-900">{complaint.department}</p>
                                </div>
                            </div>
                        </div>

                        {/* Description */}
                        <div className="mb-8">
                            <h3 className="text-lg font-semibold text-gray-900 mb-3">Description</h3>
                            <p className="text-gray-600 leading-relaxed bg-gray-50 p-4 rounded-lg">
                                {complaint.description}
                            </p>
                        </div>

                        {/* Attachment */}
                        {complaint.attachment && (
                            <div className="mb-8">
                                <h3 className="text-lg font-semibold text-gray-900 mb-3">Attachment</h3>
                                <a
                                    href={complaint.attachment}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center px-4 py-2 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition-colors"
                                >
                                    <FileText className="h-5 w-5 mr-2" />
                                    View Attachment
                                </a>
                            </div>
                        )}

                        {/* Remarks */}
                        {complaint.remarks && complaint.remarks.length > 0 && (
                            <div className="mb-8">
                                <h3 className="text-lg font-semibold text-gray-900 mb-3">Remarks & Updates</h3>
                                <div className="space-y-3">
                                    {complaint.remarks.map((remark, index) => (
                                        <div key={index} className="flex items-start space-x-3 p-4 bg-indigo-50 rounded-lg">
                                            <MessageSquare className="h-5 w-5 text-indigo-600 flex-shrink-0 mt-0.5" />
                                            <div>
                                                <p className="text-gray-700">{remark.text}</p>
                                                <p className="text-xs text-gray-500 mt-1">
                                                    {new Date(remark.addedAt).toLocaleString()}
                                                    {remark.addedBy?.name && ` by ${remark.addedBy.name}`}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Timestamps */}
                        <div className="flex flex-wrap gap-6 text-sm text-gray-500 pt-6 border-t border-gray-100">
                            <div className="flex items-center">
                                <Calendar className="h-4 w-4 mr-2" />
                                <span>Submitted: {new Date(complaint.createdAt).toLocaleDateString()}</span>
                            </div>
                            <div className="flex items-center">
                                <Clock className="h-4 w-4 mr-2" />
                                <span>Last Updated: {new Date(complaint.updatedAt).toLocaleDateString()}</span>
                            </div>
                            {complaint.resolvedAt && (
                                <div className="flex items-center text-green-600">
                                    <CheckCircle className="h-4 w-4 mr-2" />
                                    <span>Resolved: {new Date(complaint.resolvedAt).toLocaleDateString()}</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default ComplaintDetails;
