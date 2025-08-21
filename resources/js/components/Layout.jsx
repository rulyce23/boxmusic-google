import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Layout = ({ children }) => {
    const { user, logout, isAuthenticated } = useAuth();
    const location = useLocation();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const navigation = [
        { name: 'Home', href: '/', icon: '🏠' },
        { name: 'Songs', href: '/songs', icon: '🎵' },
        ...(isAuthenticated ? [
            { name: 'Upload', href: '/upload', icon: '⬆️' },
            { name: 'Dashboard', href: '/dashboard', icon: '📊' },
        ] : []),
    ];

    const isActive = (path) => {
        return location.pathname === path;
    };

    const handleLogout = async () => {
        await logout();
    };

    return (
        <div className="min-vh-100">
            {/* Bootstrap Navbar */}
            <nav className="navbar navbar-expand-lg navbar-dark bg-dark bg-opacity-75 sticky-top">
                <div className="container">
                    <Link className="navbar-brand d-flex align-items-center" to="/">
                        <span className="me-2">🎵</span>
                        <strong>BoxMusic</strong>
                    </Link>

                    <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#mainNavbar" aria-controls="mainNavbar" aria-expanded="false" aria-label="Toggle navigation">
                        <span className="navbar-toggler-icon"></span>
                    </button>

                    <div className="collapse navbar-collapse" id="mainNavbar">
                        <ul className="navbar-nav me-auto mb-2 mb-lg-0">
                            {navigation.map((item) => (
                                <li key={item.name} className="nav-item">
                                    <Link
                                        to={item.href}
                                        className={`nav-link ${isActive(item.href) ? 'active' : ''}`}
                                    >
                                        <span className="me-1">{item.icon}</span>
                                        {item.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>

                        <div className="d-flex align-items-center gap-2">
                            {isAuthenticated ? (
                                <>
                                    {user?.avatar && (
                                        <img src={user.avatar} alt={user.name} className="rounded-circle me-2" style={{width:'32px',height:'32px'}} />
                                    )}
                                    <span className="text-light me-2">Hi, {user?.name}</span>
                                    <button onClick={handleLogout} className="btn btn-success text-dark fw-semibold">Logout</button>
                                </>
                            ) : (
                                <>
                                    <Link to="/login" className="btn btn-outline-light btn-sm">Login</Link>
                                    <a href={`/auth/google?next=${encodeURIComponent(location.pathname)}`} className="btn btn-success btn-sm text-dark fw-semibold">Sign in with Google</a>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </nav>

            <main>
                {children}
            </main>

            <footer className="border-top mt-5 py-4 text-center text-white" style={{borderColor:'#ffffff22'}}>
                <div className="container">
                    <small className="text-white">&copy; 2024 BoxMusic. Free music for everyone.</small>
                </div>
            </footer>
        </div>
    );
};

export default Layout;
