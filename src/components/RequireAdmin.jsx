import { useEffect } from 'react';
import { logout } from '../store/authSlice.js';
import { useDispatch, useSelector } from 'react-redux';
import { Navigate, useLocation } from 'react-router-dom';
import { selectIsAuthenticated } from '../store/selectors.js';

export default function RequireAdmin({ children }) {
    const isAuthenticated = useSelector(selectIsAuthenticated);
    const location = useLocation();
    const dispatch = useDispatch();
    const expiresAt = useSelector(state => state.auth.expiresAt);
    useEffect(() => {
        if (!isAuthenticated) return;
        const timer = setTimeout(() => dispatch(logout()), Math.max(0, expiresAt - Date.now()));
        return () => clearTimeout(timer);
    }, [dispatch, isAuthenticated, expiresAt]);

    if (!isAuthenticated) {
        return <Navigate to="/admin/login" state={{ from: location }} replace />;
    }

    return children;
}
