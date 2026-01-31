import { Link } from 'react-router-dom';
import { Clock, ArrowRight, AlertCircle } from 'lucide-react';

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

const ComplaintCard = ({ complaint, isAdmin = false }) => {
    const detailLink = isAdmin
        ? `/admin/complaints/${complaint._id}`
        : `/complaints/${complaint._id}`;

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-all duration-200 overflow-hidden animate-fade-in">
            <div className="p-5">
                {/* Header */}
                <div className="flex items-start justify-between mb-3">
                    <div>
                        <p className="text-xs text-gray-500 font-mono">{complaint.complaintId}</p>
                        <h3 className="font-semibold text-gray-900 mt-1 line-clamp-1">
                            {complaint.category}
                        </h3>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusStyles[complaint.status]}`}>
                        {complaint.status}
                    </span>
                </div>

                {/* Description */}
                <p className="text-gray-600 text-sm line-clamp-2 mb-4">
                    {complaint.description}
                </p>

                {/* Meta Info */}
                <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center space-x-3">
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${priorityStyles[complaint.priority]}`}>
                            {complaint.priority}
                        </span>
                        <div className="flex items-center text-gray-500">
                            <Clock className="h-3.5 w-3.5 mr-1" />
                            <span className="text-xs">
                                {new Date(complaint.createdAt).toLocaleDateString()}
                            </span>
                        </div>
                    </div>

                    <Link
                        to={detailLink}
                        className="flex items-center text-indigo-600 hover:text-indigo-700 font-medium text-sm group"
                    >
                        View
                        <ArrowRight className="h-4 w-4 ml-1 group-hover:translate-x-1 transition-transform" />
                    </Link>
                </div>

                {/* Department (if assigned) */}
                {complaint.department && complaint.department !== 'Unassigned' && (
                    <div className="mt-3 pt-3 border-t border-gray-100">
                        <div className="flex items-center text-xs text-gray-500">
                            <AlertCircle className="h-3.5 w-3.5 mr-1" />
                            <span>Assigned to: <strong>{complaint.department}</strong></span>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ComplaintCard;
