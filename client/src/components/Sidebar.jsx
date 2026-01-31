import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    LayoutDashboard,
    FileText,
    LogOut,
    ChevronLeft,
    ChevronRight,
    ClipboardList,
    User,
    UserCheck
} from 'lucide-react';
import { useState } from 'react';

const Sidebar = () => {
    const { user, logout } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const [collapsed, setCollapsed] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const navLinks = [
        { to: '/admin', label: 'Dashboard', icon: LayoutDashboard },
        { to: '/admin/complaints', label: 'All Complaints', icon: FileText },
        { to: '/admin/assigned', label: 'Assigned Complaints', icon: UserCheck },
    ];

    const isActive = (path) => location.pathname === path;

    return (
        <div
            className={`bg-gradient-to-b from-slate-900 to-slate-800 min-h-screen text-white transition-all duration-300 ${collapsed ? 'w-20' : 'w-64'
                } flex flex-col`}
        >
            {/* Logo */}
            <div className="p-4 flex items-center justify-between border-b border-slate-700">
                {!collapsed && (
                    <div className="flex items-center space-x-2">
                        <ClipboardList className="h-8 w-8 text-indigo-400" />
                        <span className="text-lg font-bold">Admin Panel</span>
                    </div>
                )}
                {collapsed && <ClipboardList className="h-8 w-8 text-indigo-400 mx-auto" />}
                <button
                    onClick={() => setCollapsed(!collapsed)}
                    className="p-1 hover:bg-slate-700 rounded transition-colors hidden lg:block"
                >
                    {collapsed ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
                </button>
            </div>

            {/* Navigation */}
            <nav className="flex-1 py-4">
                {navLinks.map((link) => (
                    <Link
                        key={link.to}
                        to={link.to}
                        className={`flex items-center space-x-3 px-4 py-3 mx-2 rounded-lg transition-all duration-200 ${isActive(link.to)
                            ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                            : 'text-slate-300 hover:bg-slate-700 hover:text-white'
                            }`}
                    >
                        <link.icon className="h-5 w-5 flex-shrink-0" />
                        {!collapsed && <span className="font-medium">{link.label}</span>}
                    </Link>
                ))}
            </nav>

            {/* User Info & Logout */}
            <div className="p-4 border-t border-slate-700">
                {!collapsed && (
                    <div className="flex items-center space-x-3 mb-4 px-2">
                        <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center">
                            <User className="h-5 w-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{user?.name}</p>
                            <p className="text-xs text-slate-400 truncate">{user?.email}</p>
                        </div>
                    </div>
                )}
                <button
                    onClick={handleLogout}
                    className={`flex items-center space-x-3 w-full px-4 py-3 rounded-lg text-red-400 hover:bg-red-500/10 transition-colors ${collapsed ? 'justify-center' : ''
                        }`}
                >
                    <LogOut className="h-5 w-5 flex-shrink-0" />
                    {!collapsed && <span className="font-medium">Logout</span>}
                </button>
            </div>
        </div>
    );
};

export default Sidebar;
