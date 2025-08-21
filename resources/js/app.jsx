import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './bootstrap';
import '../css/app.css';

// Import components
import Layout from './components/Layout';
import Home from './pages/Home';
import Songs from './pages/Songs';
import Upload from './pages/Upload';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Unsubscribe from './pages/Unsubscribe';

// Context
import { AuthProvider } from './contexts/AuthContext';

function App() {
    return (
        <AuthProvider>
            <Router>
                <Layout>
                    <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/songs" element={<Songs />} />
                        <Route path="/upload" element={<Upload />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/dashboard" element={<Dashboard />} />
                        <Route path="/unsubscribe" element={<Unsubscribe />} />
                    </Routes>
                </Layout>
            </Router>
        </AuthProvider>
    );
}

// Mount the app
const container = document.getElementById('app');
const root = createRoot(container);
root.render(<App />);
