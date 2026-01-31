import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import adminService from '../../services/adminService';
import Sidebar from '../../components/Sidebar';
import Spinner from '../../components/Spinner';
import {
    Eye,
    Calendar,
    Bell,
    UserCheck,
    AlertTriangle
} from 'lucide-react';

const statusStyles = {
    'Pending': 'status-pending',
    'In Progress': 'status-in-progress',
    'Resolved': 'status-resolved',
    'Rejected': 'status-rejected'
};

const priorityStyles = {
    'Low': 'priority-low',
    'Medium': 'priority-medium',
    'High': 'priority-high'
};

const AssignedComplaints = () => {
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAssignedComplaints();
    }, []);

    const fetchAssignedComplaints = async () => {
        try {
            // Get all complaints that have assignedTo field
            const response = await adminService.getAllComplaints({ limit: 100 });
            const assigned = response.data.complaints.filter(c => c.assignedTo?.email);
            setComplaints(assigned);
        } catch (error) {
            console.error('Failed to fetch complaints:', error);
        } finally {
            setLoading(false);
        }
    };

    const getDaysPending = (createdAt) => {
        const now = new Date();
        const created = new Date(createdAt);
        const diffTime = Math.abs(now - created);
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    };

    return (
        <div className="flex min-h-screen bg-gray-50">
            <Sidebar />

            <main className="flex-1 p-8 overflow-auto">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 flex items-center">
                        <UserCheck className="h-8 w-8 mr-3 text-indigo-600" />
                        Assigned Complaints
                    </h1>
                    <p className="text-gray-600 mt-1">View all complaints assigned to handlers</p>
                </div>

                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <Spinner size="lg" />
                    </div>
                ) : complaints.length > 0 ? (
                    <div className="grid gap-4">
                        {complaints.map((complaint) => {
                            const daysPending = getDaysPending(complaint.createdAt);
                            const isOverdue = daysPending > 3 && complaint.status !== 'Resolved';

                            return (
                                <div
                                    key={complaint._id}
                                    className={`bg-white rounded-xl shadow-sm border p-6 hover:shadow-md transition-shadow ${isOverdue ? 'border-amber-300' : 'border-gray-100'
                                        }`}
                                >
                                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-2">
                                                <span className="text-sm font-mono text-gray-500">{complaint.complaintId}</span>
                                                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${statusStyles[complaint.status]}`}>
                                                    {complaint.status}
                                                </span>
                                                <span className={`px-2 py-1 rounded text-xs font-semibold ${priorityStyles[complaint.priority]}`}>
                                                    {complaint.priority}
                                                </span>
                                                {isOverdue && (
                                                    <span className="flex items-center text-amber-600 text-xs font-semibold">
                                                        <AlertTriangle className="h-3 w-3 mr-1" />
                                                        {daysPending} days pending
                                                    </span>
                                                )}
                                            </div>

                                            <h3 className="text-lg font-semibold text-gray-900">{complaint.category}</h3>
                                            <p className="text-sm text-gray-600 mt-1 line-clamp-2">{complaint.description}</p>

                                            <div className="flex flex-wrap items-center gap-4 mt-3 text-sm text-gray-500">
                                                <span className="flex items-center">
                                                    <Calendar className="h-4 w-4 mr-1" />
                                                    {new Date(complaint.createdAt).toLocaleDateString()}
                                                </span>
                                                {complaint.lastReminderSent && (
                                                    <span className="flex items-center text-amber-600">
                                                        <Bell className="h-4 w-4 mr-1" />
                                                        Last reminder: {new Date(complaint.lastReminderSent).toLocaleDateString()}
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        <div className="flex flex-col items-end gap-3">
                                            <div className="text-right">
                                                <p className="text-xs text-gray-500">Assigned To</p>
                                                <p className="font-semibold text-gray-900">{complaint.assignedTo?.name}</p>
                                                <p className="text-sm text-gray-600">{complaint.assignedTo?.email}</p>
                                            </div>

                                            <Link
                                                to={`/admin/complaints/${complaint._id}`}
                                                className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium"
                                            >
                                                <Eye className="h-4 w-4 mr-2" />
                                                View Details
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
                        <UserCheck className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">No Assigned Complaints</h3>
                        <p className="text-gray-500">Complaints will appear here once they are assigned to handlers.</p>
                        <Link
                            to="/admin/complaints"
                            className="inline-block mt-4 text-indigo-600 hover:underline"
                        >
                            View All Complaints →
                        </Link>
                    </div>
                )}
            </main>
        </div>
    );
};

export default AssignedComplaints;
