import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import adminService from '../../services/adminService';
import Sidebar from '../../components/Sidebar';
import Spinner from '../../components/Spinner';
import toast from 'react-hot-toast';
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
    CheckCircle,
    Send,
    Save,
    UserPlus,
    Bell
} from 'lucide-react';

const statuses = ['Pending', 'In Progress', 'Resolved', 'Rejected'];
const departments = [
    'Unassigned',
    'Public Works',
    'Water Department',
    'Electricity Board',
    'Health Department',
    'Education Department',
    'Transport Authority',
    'Environment Agency',
    'Municipal Corporation',
    'Police Department'
];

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

const AdminComplaintDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [complaint, setComplaint] = useState(null);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [updateData, setUpdateData] = useState({
        status: '',
        department: '',
        remark: '',
        assignedTo: {
            name: '',
            email: ''
        }
    });

    useEffect(() => {
        fetchComplaint();
    }, [id]);

    const fetchComplaint = async () => {
        try {
            const response = await adminService.getComplaintById(id);
            setComplaint(response.data.complaint);
            setUpdateData({
                status: response.data.complaint.status,
                department: response.data.complaint.department,
                remark: '',
                assignedTo: {
                    name: response.data.complaint.assignedTo?.name || '',
                    email: response.data.complaint.assignedTo?.email || ''
                }
            });
        } catch (error) {
            console.error('Failed to fetch complaint:', error);
            toast.error('Failed to load complaint');
        } finally {
            setLoading(false);
        }
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        setUpdating(true);

        try {
            const dataToSend = {};
            if (updateData.status !== complaint.status) dataToSend.status = updateData.status;
            if (updateData.department !== complaint.department) dataToSend.department = updateData.department;
            if (updateData.remark.trim()) dataToSend.remark = updateData.remark.trim();

            // Check if assignment has changed
            const currentAssignee = complaint.assignedTo?.email || '';
            if (updateData.assignedTo.name && updateData.assignedTo.email &&
                (updateData.assignedTo.email !== currentAssignee)) {
                dataToSend.assignedTo = updateData.assignedTo;
            }

            if (Object.keys(dataToSend).length === 0) {
                toast.error('No changes to save');
                setUpdating(false);
                return;
            }

            const response = await adminService.updateComplaint(id, dataToSend);
            if (response.success) {
                toast.success('Complaint updated successfully!');
                setComplaint(response.data.complaint);
                setUpdateData(prev => ({ ...prev, remark: '' }));
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update complaint');
        } finally {
            setUpdating(false);
        }
    };

    if (loading) {
        return (
            <div className="flex min-h-screen bg-gray-50">
                <Sidebar />
                <div className="flex-1 flex items-center justify-center">
                    <Spinner size="lg" />
                </div>
            </div>
        );
    }

    if (!complaint) {
        return (
            <div className="flex min-h-screen bg-gray-50">
                <Sidebar />
                <div className="flex-1 p-8">
                    <div className="text-center py-12">
                        <FileText className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                        <h2 className="text-xl font-semibold text-gray-900 mb-2">Complaint not found</h2>
                        <Link to="/admin/complaints" className="text-indigo-600 hover:underline">
                            Go back to All Complaints
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex min-h-screen bg-gray-50">
            <Sidebar />

            <main className="flex-1 p-8 overflow-auto">
                {/* Back Button */}
                <Link
                    to="/admin/complaints"
                    className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-6 transition-colors"
                >
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back to All Complaints
                </Link>

                <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                    {/* Main Content */}
                    <div className="xl:col-span-2 space-y-6">
                        {/* Header Card */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                            <div className="bg-gradient-to-r from-slate-800 to-slate-900 px-6 py-6 text-white">
                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                                    <div>
                                        <p className="text-slate-300 text-sm font-mono">{complaint.complaintId}</p>
                                        <h1 className="text-2xl font-bold mt-1">{complaint.category}</h1>
                                    </div>
                                    <span className={`mt-4 sm:mt-0 inline-flex px-4 py-2 rounded-full text-sm font-semibold border ${statusStyles[complaint.status]}`}>
                                        {complaint.status}
                                    </span>
                                </div>
                            </div>

                            <div className="p-6">
                                {/* Info Grid */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                                    <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                                        <User className="h-5 w-5 text-gray-400" />
                                        <div>
                                            <p className="text-xs text-gray-500">Name</p>
                                            <p className="font-medium text-gray-900 text-sm">{complaint.name}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                                        <Mail className="h-5 w-5 text-gray-400" />
                                        <div>
                                            <p className="text-xs text-gray-500">Email</p>
                                            <p className="font-medium text-gray-900 text-sm truncate">{complaint.email}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                                        <Tag className="h-5 w-5 text-gray-400" />
                                        <div>
                                            <p className="text-xs text-gray-500">Priority</p>
                                            <span className={`inline-block px-2 py-0.5 rounded text-xs font-semibold ${priorityStyles[complaint.priority]}`}>
                                                {complaint.priority}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                                        <AlertCircle className="h-5 w-5 text-gray-400" />
                                        <div>
                                            <p className="text-xs text-gray-500">Department</p>
                                            <p className="font-medium text-gray-900 text-sm">{complaint.department}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Description */}
                                <div>
                                    <h3 className="text-sm font-semibold text-gray-700 mb-2">Description</h3>
                                    <p className="text-gray-600 leading-relaxed bg-gray-50 p-4 rounded-lg">
                                        {complaint.description}
                                    </p>
                                </div>

                                {/* Attachment */}
                                {complaint.attachment && (
                                    <div className="mt-4">
                                        <h3 className="text-sm font-semibold text-gray-700 mb-2">Attachment</h3>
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

                                {/* Timestamps */}
                                <div className="mt-6 pt-4 border-t border-gray-100 flex flex-wrap gap-4 text-sm text-gray-500">
                                    <div className="flex items-center">
                                        <Calendar className="h-4 w-4 mr-1" />
                                        Submitted: {new Date(complaint.createdAt).toLocaleString()}
                                    </div>
                                    <div className="flex items-center">
                                        <Clock className="h-4 w-4 mr-1" />
                                        Updated: {new Date(complaint.updatedAt).toLocaleString()}
                                    </div>
                                    {complaint.resolvedAt && (
                                        <div className="flex items-center text-green-600">
                                            <CheckCircle className="h-4 w-4 mr-1" />
                                            Resolved: {new Date(complaint.resolvedAt).toLocaleString()}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Remarks History */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                <MessageSquare className="h-5 w-5 mr-2 text-indigo-600" />
                                Remarks History
                            </h3>
                            {complaint.remarks && complaint.remarks.length > 0 ? (
                                <div className="space-y-3">
                                    {complaint.remarks.map((remark, index) => (
                                        <div key={index} className="flex items-start space-x-3 p-4 bg-gray-50 rounded-lg">
                                            <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0">
                                                <User className="h-4 w-4 text-indigo-600" />
                                            </div>
                                            <div className="flex-1">
                                                <p className="text-gray-700">{remark.text}</p>
                                                <p className="text-xs text-gray-500 mt-1">
                                                    {new Date(remark.addedAt).toLocaleString()}
                                                    {remark.addedBy?.name && ` by ${remark.addedBy.name}`}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-gray-500 text-center py-4">No remarks added yet</p>
                            )}
                        </div>
                    </div>

                    {/* Update Panel */}
                    <div className="xl:col-span-1">
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 sticky top-8">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Update Complaint</h3>

                            <form onSubmit={handleUpdate} className="space-y-4">
                                {/* Status */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Status
                                    </label>
                                    <select
                                        value={updateData.status}
                                        onChange={(e) => setUpdateData({ ...updateData, status: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                    >
                                        {statuses.map(s => (
                                            <option key={s} value={s}>{s}</option>
                                        ))}
                                    </select>
                                </div>

                                {/* Department */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Assign Department
                                    </label>
                                    <select
                                        value={updateData.department}
                                        onChange={(e) => setUpdateData({ ...updateData, department: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                    >
                                        {departments.map(d => (
                                            <option key={d} value={d}>{d}</option>
                                        ))}
                                    </select>
                                </div>

                                {/* Assign to Handler */}
                                <div className="p-4 bg-indigo-50 rounded-lg border border-indigo-100">
                                    <label className="flex items-center text-sm font-semibold text-indigo-900 mb-3">
                                        <UserPlus className="h-4 w-4 mr-2" />
                                        Assign to Handler
                                    </label>

                                    {/* Current Assignment Display */}
                                    {complaint.assignedTo?.email && (
                                        <div className="mb-3 p-3 bg-white rounded-lg border border-indigo-200">
                                            <p className="text-xs text-gray-500">Currently Assigned To:</p>
                                            <p className="font-medium text-gray-900">{complaint.assignedTo.name}</p>
                                            <p className="text-sm text-gray-600">{complaint.assignedTo.email}</p>
                                            {complaint.lastReminderSent && (
                                                <p className="text-xs text-amber-600 mt-2 flex items-center">
                                                    <Bell className="h-3 w-3 mr-1" />
                                                    Last reminder: {new Date(complaint.lastReminderSent).toLocaleString()}
                                                </p>
                                            )}
                                            {complaint.assignedAt && (
                                                <p className="text-xs text-gray-400 mt-1">
                                                    Assigned: {new Date(complaint.assignedAt).toLocaleString()}
                                                </p>
                                            )}
                                        </div>
                                    )}

                                    <div className="space-y-2">
                                        <input
                                            type="text"
                                            value={updateData.assignedTo.name}
                                            onChange={(e) => setUpdateData({
                                                ...updateData,
                                                assignedTo: { ...updateData.assignedTo, name: e.target.value }
                                            })}
                                            placeholder="Handler Name"
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
                                        />
                                        <input
                                            type="email"
                                            value={updateData.assignedTo.email}
                                            onChange={(e) => setUpdateData({
                                                ...updateData,
                                                assignedTo: { ...updateData.assignedTo, email: e.target.value }
                                            })}
                                            placeholder="Handler Email"
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
                                        />
                                    </div>
                                    <p className="text-xs text-indigo-600 mt-2">
                                        Handler will receive assignment email and daily reminders
                                    </p>
                                </div>

                                {/* Remark */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Add Remark
                                    </label>
                                    <textarea
                                        value={updateData.remark}
                                        onChange={(e) => setUpdateData({ ...updateData, remark: e.target.value })}
                                        rows={4}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
                                        placeholder="Add a remark or update note..."
                                    />
                                </div>

                                {/* Submit Button */}
                                <button
                                    type="submit"
                                    disabled={updating}
                                    className="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg font-semibold hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-70"
                                >
                                    {updating ? (
                                        <Spinner size="sm" className="text-white" />
                                    ) : (
                                        <>
                                            <Save className="h-5 w-5" />
                                            Save Changes
                                        </>
                                    )}
                                </button>
                            </form>

                            {/* Quick Status Buttons */}
                            <div className="mt-6 pt-6 border-t border-gray-100">
                                <p className="text-sm font-medium text-gray-700 mb-3">Quick Actions</p>
                                <div className="grid grid-cols-2 gap-2">
                                    <button
                                        onClick={() => setUpdateData({ ...updateData, status: 'In Progress' })}
                                        className="px-3 py-2 text-sm font-medium text-blue-700 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
                                    >
                                        Mark In Progress
                                    </button>
                                    <button
                                        onClick={() => setUpdateData({ ...updateData, status: 'Resolved' })}
                                        className="px-3 py-2 text-sm font-medium text-green-700 bg-green-50 rounded-lg hover:bg-green-100 transition-colors"
                                    >
                                        Mark Resolved
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default AdminComplaintDetails;
