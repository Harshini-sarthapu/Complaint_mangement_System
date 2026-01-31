import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import complaintService from '../services/complaintService';
import Navbar from '../components/Navbar';
import ComplaintCard from '../components/ComplaintCard';
import Spinner from '../components/Spinner';
import {
    FileText,
    Clock,
    CheckCircle,
    XCircle,
    PlusCircle,
    ArrowRight,
    TrendingUp
} from 'lucide-react';

const Dashboard = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState(null);
    const [recentComplaints, setRecentComplaints] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const [statsRes, complaintsRes] = await Promise.all([
                complaintService.getStats(),
                complaintService.getMyComplaints({ limit: 3 })
            ]);

            setStats(statsRes.data.stats);
            setRecentComplaints(complaintsRes.data.complaints);
        } catch (error) {
            console.error('Failed to fetch dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const statCards = [
        {
            label: 'Total Complaints',
            value: stats?.total || 0,
            icon: FileText,
            color: 'from-blue-500 to-blue-600',
            iconBg: 'bg-blue-100',
            iconColor: 'text-blue-600'
        },
        {
            label: 'Pending',
            value: stats?.pending || 0,
            icon: Clock,
            color: 'from-amber-500 to-orange-500',
            iconBg: 'bg-amber-100',
            iconColor: 'text-amber-600'
        },
        {
            label: 'In Progress',
            value: stats?.inProgress || 0,
            icon: TrendingUp,
            color: 'from-indigo-500 to-purple-500',
            iconBg: 'bg-indigo-100',
            iconColor: 'text-indigo-600'
        },
        {
            label: 'Resolved',
            value: stats?.resolved || 0,
            icon: CheckCircle,
            color: 'from-emerald-500 to-green-500',
            iconBg: 'bg-emerald-100',
            iconColor: 'text-emerald-600'
        },
    ];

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

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Welcome Section */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">
                        Welcome back, <span className="text-indigo-600">{user?.name?.split(' ')[0]}</span>!
                    </h1>
                    <p className="text-gray-600 mt-1">Here's an overview of your complaints</p>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    {statCards.map((stat, index) => (
                        <div
                            key={index}
                            className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow animate-fade-in"
                            style={{ animationDelay: `${index * 100}ms` }}
                        >
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-500">{stat.label}</p>
                                    <p className="text-3xl font-bold text-gray-900 mt-1">{stat.value}</p>
                                </div>
                                <div className={`w-12 h-12 rounded-xl ${stat.iconBg} flex items-center justify-center`}>
                                    <stat.icon className={`h-6 w-6 ${stat.iconColor}`} />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Quick Actions */}
                <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-6 mb-8 text-white">
                    <div className="flex flex-col sm:flex-row items-center justify-between">
                        <div>
                            <h2 className="text-xl font-semibold">Have a new complaint?</h2>
                            <p className="text-indigo-100 mt-1">Submit your complaint and we'll handle it promptly</p>
                        </div>
                        <Link
                            to="/new-complaint"
                            className="mt-4 sm:mt-0 inline-flex items-center px-6 py-3 bg-white text-indigo-600 rounded-lg font-semibold hover:bg-indigo-50 transition-colors shadow-lg"
                        >
                            <PlusCircle className="h-5 w-5 mr-2" />
                            New Complaint
                        </Link>
                    </div>
                </div>

                {/* Recent Complaints */}
                <div>
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-xl font-semibold text-gray-900">Recent Complaints</h2>
                        <Link
                            to="/my-complaints"
                            className="text-indigo-600 hover:text-indigo-700 font-medium flex items-center text-sm"
                        >
                            View All
                            <ArrowRight className="h-4 w-4 ml-1" />
                        </Link>
                    </div>

                    {recentComplaints.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {recentComplaints.map((complaint) => (
                                <ComplaintCard key={complaint._id} complaint={complaint} />
                            ))}
                        </div>
                    ) : (
                        <div className="bg-white rounded-xl border border-gray-100 p-12 text-center">
                            <FileText className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                            <h3 className="text-lg font-medium text-gray-900 mb-2">No complaints yet</h3>
                            <p className="text-gray-500 mb-6">You haven't submitted any complaints yet.</p>
                            <Link
                                to="/new-complaint"
                                className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors"
                            >
                                <PlusCircle className="h-5 w-5 mr-2" />
                                Submit Your First Complaint
                            </Link>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default Dashboard;
