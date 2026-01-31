import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { PageLoader } from './Spinner';

const AdminRoute = ({ children }) => {
    const { user, loading, isAdmin } = useAuth();
    const location = useLocation();

    if (loading) {
        return <PageLoader />;
    }

    if (!user) {
        return <Navigate to="/login/admin" state={{ from: location }} replace />;
    }

    if (!isAdmin()) {
        // Redirect students to their login page
        return <Navigate to="/login/student" replace />;
    }

    return children;
};

export default AdminRoute;
