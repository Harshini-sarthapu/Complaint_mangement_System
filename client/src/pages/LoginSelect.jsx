import { Link } from 'react-router-dom';
import { Shield, GraduationCap, UserCog, ArrowRight } from 'lucide-react';

const LoginSelect = () => {
    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100 flex items-center justify-center p-4">
            <div className="w-full max-w-lg">
                {/* Logo */}
                <div className="text-center mb-10">
                    <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 shadow-lg shadow-indigo-500/30 mb-6">
                        <Shield className="h-10 w-10 text-white" />
                    </div>
                    <h1 className="text-4xl font-bold text-gray-900 mb-3">Complaint Management System</h1>
                    <p className="text-gray-600 text-lg">Select your login portal to continue</p>
                </div>

                {/* Login Options */}
                <div className="space-y-4">
                    {/* Student Login */}
                    <Link
                        to="/login/student"
                        className="group block w-full bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 p-6 border-2 border-transparent hover:border-indigo-500"
                    >
                        <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4">
                                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/30">
                                    <GraduationCap className="h-7 w-7 text-white" />
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-gray-900 group-hover:text-indigo-600 transition-colors">Login as Student</h2>
                                    <p className="text-gray-500 text-sm">File and track your complaints</p>
                                </div>
                            </div>
                            <ArrowRight className="h-6 w-6 text-gray-400 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all" />
                        </div>
                    </Link>

                    {/* Admin Login */}
                    <Link
                        to="/login/admin"
                        className="group block w-full bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 p-6 border-2 border-transparent hover:border-purple-500"
                    >
                        <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4">
                                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center shadow-lg shadow-purple-500/30">
                                    <UserCog className="h-7 w-7 text-white" />
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-gray-900 group-hover:text-purple-600 transition-colors">Login as Administrator</h2>
                                    <p className="text-gray-500 text-sm">Manage and resolve complaints</p>
                                </div>
                            </div>
                            <ArrowRight className="h-6 w-6 text-gray-400 group-hover:text-purple-600 group-hover:translate-x-1 transition-all" />
                        </div>
                    </Link>
                </div>

                {/* Footer */}
                <p className="text-center text-sm text-gray-500 mt-8">
                    Don't have an account?{' '}
                    <Link to="/register" className="text-indigo-600 hover:text-indigo-700 font-semibold">
                        Register as Student
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default LoginSelect;
