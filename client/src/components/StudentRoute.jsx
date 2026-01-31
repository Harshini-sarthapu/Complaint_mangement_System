import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { PageLoader } from './Spinner';

const StudentRoute = ({ children }) => {
    const { user, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return <PageLoader />;
    }

    if (!user) {
        return <Navigate to="/login/student" state={{ from: location }} replace />;
    }

    // If user is admin, redirect to admin dashboard
    if (user.role === 'admin') {
        return <Navigate to="/admin" replace />;
    }

    return children;
};

export default StudentRoute;
