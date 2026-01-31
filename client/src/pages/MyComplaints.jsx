import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import complaintService from '../services/complaintService';
import Navbar from '../components/Navbar';
import ComplaintCard from '../components/ComplaintCard';
import Spinner from '../components/Spinner';
import { FileText, Filter, PlusCircle, Search } from 'lucide-react';

const statusFilters = ['all', 'Pending', 'In Progress', 'Resolved', 'Rejected'];

const MyComplaints = () => {
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [pagination, setPagination] = useState({ current: 1, pages: 1, total: 0 });

    useEffect(() => {
        fetchComplaints();
    }, [filter]);

    const fetchComplaints = async (page = 1) => {
        setLoading(true);
        try {
            const response = await complaintService.getMyComplaints({
                status: filter,
                page,
                limit: 9
            });
            setComplaints(response.data.complaints);
            setPagination(response.data.pagination);
        } catch (error) {
            console.error('Failed to fetch complaints:', error);
        } finally {
            setLoading(false);
        }
    };

    const handlePageChange = (page) => {
        fetchComplaints(page);
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">My Complaints</h1>
                        <p className="text-gray-600 mt-1">Track and manage all your submitted complaints</p>
                    </div>
                    <Link
                        to="/new-complaint"
                        className="mt-4 sm:mt-0 inline-flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors"
                    >
                        <PlusCircle className="h-5 w-5 mr-2" />
                        New Complaint
                    </Link>
                </div>

                {/* Filters */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-6">
                    <div className="flex items-center space-x-2 overflow-x-auto pb-2 sm:pb-0">
                        <Filter className="h-5 w-5 text-gray-400 flex-shrink-0" />
                        {statusFilters.map((status) => (
                            <button
                                key={status}
                                onClick={() => setFilter(status)}
                                className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${filter === status
                                        ? 'bg-indigo-100 text-indigo-700'
                                        : 'text-gray-600 hover:bg-gray-100'
                                    }`}
                            >
                                {status === 'all' ? 'All' : status}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Complaints Grid */}
                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <Spinner size="lg" />
                    </div>
                ) : complaints.length > 0 ? (
                    <>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {complaints.map((complaint) => (
                                <ComplaintCard key={complaint._id} complaint={complaint} />
                            ))}
                        </div>

                        {/* Pagination */}
                        {pagination.pages > 1 && (
                            <div className="flex justify-center mt-8 space-x-2">
                                {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((page) => (
                                    <button
                                        key={page}
                                        onClick={() => handlePageChange(page)}
                                        className={`px-4 py-2 rounded-lg font-medium transition-colors ${pagination.current === page
                                                ? 'bg-indigo-600 text-white'
                                                : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
                                            }`}
                                    >
                                        {page}
                                    </button>
                                ))}
                            </div>
                        )}
                    </>
                ) : (
                    <div className="bg-white rounded-xl border border-gray-100 p-12 text-center">
                        <FileText className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">
                            {filter === 'all' ? 'No complaints found' : `No ${filter} complaints`}
                        </h3>
                        <p className="text-gray-500 mb-6">
                            {filter === 'all'
                                ? "You haven't submitted any complaints yet."
                                : `You don't have any complaints with "${filter}" status.`}
                        </p>
                        <Link
                            to="/new-complaint"
                            className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors"
                        >
                            <PlusCircle className="h-5 w-5 mr-2" />
                            Submit a Complaint
                        </Link>
                    </div>
                )}
            </main>
        </div>
    );
};

export default MyComplaints;
