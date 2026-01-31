import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import adminService from '../../services/adminService';
import Sidebar from '../../components/Sidebar';
import Spinner from '../../components/Spinner';
import {
    FileText,
    Clock,
    CheckCircle,
    XCircle,
    TrendingUp,
    AlertTriangle,
    ArrowRight,
    BarChart3,
    Calendar
} from 'lucide-react';

const AdminDashboard = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const response = await adminService.getStats();
            setData(response.data);
        } catch (error) {
            console.error('Failed to fetch dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const statCards = [
        {
            label: 'Total Complaints',
            value: data?.stats?.total || 0,
            icon: FileText,
            gradient: 'from-blue-500 to-blue-600',
            bgLight: 'bg-blue-50'
        },
        {
            label: 'Pending',
            value: data?.stats?.pending || 0,
            icon: Clock,
            gradient: 'from-amber-500 to-orange-500',
            bgLight: 'bg-amber-50'
        },
        {
            label: 'In Progress',
            value: data?.stats?.inProgress || 0,
            icon: TrendingUp,
            gradient: 'from-indigo-500 to-purple-500',
            bgLight: 'bg-indigo-50'
        },
        {
            label: 'Resolved',
            value: data?.stats?.resolved || 0,
            icon: CheckCircle,
            gradient: 'from-emerald-500 to-green-500',
            bgLight: 'bg-emerald-50'
        },
        {
            label: 'Rejected',
            value: data?.stats?.rejected || 0,
            icon: XCircle,
            gradient: 'from-red-500 to-rose-500',
            bgLight: 'bg-red-50'
        },
        {
            label: 'This Month',
            value: data?.stats?.monthlyCount || 0,
            icon: Calendar,
            gradient: 'from-cyan-500 to-teal-500',
            bgLight: 'bg-cyan-50'
        },
    ];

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

    return (
        <div className="flex min-h-screen bg-gray-50">
            <Sidebar />

            <main className="flex-1 p-8 overflow-auto">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
                    <p className="text-gray-600 mt-1">Overview of all complaints and statistics</p>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
                    {statCards.map((stat, index) => (
                        <div
                            key={index}
                            className={`${stat.bgLight} rounded-xl p-5 border border-gray-100 animate-fade-in`}
                            style={{ animationDelay: `${index * 50}ms` }}
                        >
                            <div className="flex items-center justify-between mb-3">
                                <div className={`w-10 h-10 rounded-lg bg-gradient-to-r ${stat.gradient} flex items-center justify-center shadow-lg`}>
                                    <stat.icon className="h-5 w-5 text-white" />
                                </div>
                            </div>
                            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                            <p className="text-sm text-gray-600">{stat.label}</p>
                        </div>
                    ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Recent Complaints */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                            <h2 className="text-lg font-semibold text-gray-900">Recent Complaints</h2>
                            <Link
                                to="/admin/complaints"
                                className="text-indigo-600 hover:text-indigo-700 text-sm font-medium flex items-center"
                            >
                                View All
                                <ArrowRight className="h-4 w-4 ml-1" />
                            </Link>
                        </div>
                        <div className="divide-y divide-gray-100">
                            {data?.recentComplaints?.length > 0 ? (
                                data.recentComplaints.map((complaint) => (
                                    <Link
                                        key={complaint._id}
                                        to={`/admin/complaints/${complaint._id}`}
                                        className="block px-6 py-4 hover:bg-gray-50 transition-colors"
                                    >
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-xs text-gray-500 font-mono">{complaint.complaintId}</p>
                                                <p className="font-medium text-gray-900 mt-1">{complaint.category}</p>
                                                <p className="text-sm text-gray-500 truncate max-w-xs">{complaint.name}</p>
                                            </div>
                                            <div className="text-right">
                                                <span className={`inline-block px-2 py-1 rounded-full text-xs font-semibold ${statusStyles[complaint.status]}`}>
                                                    {complaint.status}
                                                </span>
                                                <p className="text-xs text-gray-400 mt-2">
                                                    {new Date(complaint.createdAt).toLocaleDateString()}
                                                </p>
                                            </div>
                                        </div>
                                    </Link>
                                ))
                            ) : (
                                <div className="px-6 py-8 text-center text-gray-500">
                                    No complaints yet
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Category Distribution */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100">
                            <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                                <BarChart3 className="h-5 w-5 mr-2 text-indigo-600" />
                                Category Distribution
                            </h2>
                        </div>
                        <div className="p-6">
                            {data?.categoryStats?.length > 0 ? (
                                <div className="space-y-4">
                                    {data.categoryStats.slice(0, 6).map((cat, index) => {
                                        const percentage = data.stats.total > 0
                                            ? Math.round((cat.count / data.stats.total) * 100)
                                            : 0;
                                        return (
                                            <div key={index}>
                                                <div className="flex items-center justify-between text-sm mb-1">
                                                    <span className="text-gray-700">{cat._id}</span>
                                                    <span className="text-gray-500">{cat.count} ({percentage}%)</span>
                                                </div>
                                                <div className="w-full bg-gray-100 rounded-full h-2">
                                                    <div
                                                        className="bg-gradient-to-r from-indigo-500 to-purple-500 h-2 rounded-full transition-all duration-500"
                                                        style={{ width: `${percentage}%` }}
                                                    />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="text-center text-gray-500 py-8">
                                    No category data available
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Priority Distribution */}
                <div className="mt-8 bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                        <AlertTriangle className="h-5 w-5 mr-2 text-amber-500" />
                        Priority Distribution
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        {data?.priorityStats?.map((priority, index) => (
                            <div
                                key={index}
                                className={`p-4 rounded-lg ${priorityStyles[priority._id]} border`}
                            >
                                <p className="text-2xl font-bold">{priority.count}</p>
                                <p className="text-sm font-medium">{priority._id} Priority</p>
                            </div>
                        ))}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default AdminDashboard;
