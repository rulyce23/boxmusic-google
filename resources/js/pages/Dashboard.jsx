import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

const Dashboard = () => {
    const { user, isAuthenticated } = useAuth();
    const navigate = useNavigate();
    const [userSongs, setUserSongs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        totalSongs: 0,
        totalDownloads: 0,
    });

    // Redirect if not authenticated
    if (!isAuthenticated) {
        navigate('/login');
        return null;
    }

    useEffect(() => {
        fetchUserSongs();
    }, []);

    const fetchUserSongs = async () => {
        try {
            // Since we don't have a specific endpoint for user songs, 
            // we'll fetch all songs and filter on frontend
            const response = await axios.get('/api/v1/songs');
            if (response.data.success) {
                const allSongs = response.data.data.data;
                const userSongs = allSongs.filter(song => song.uploader?.id === user?.id);
                setUserSongs(userSongs);
                
                // Calculate stats
                const totalDownloads = userSongs.reduce((sum, song) => sum + song.download_count, 0);
                setStats({
                    totalSongs: userSongs.length,
                    totalDownloads,
                });
            }
        } catch (error) {
            console.error('Error fetching user songs:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteSong = async (songId) => {
        if (!confirm('Are you sure you want to delete this song?')) {
            return;
        }

        try {
            const response = await axios.delete(`/api/v1/songs/${songId}`);
            if (response.data.success) {
                setUserSongs(prev => prev.filter(song => song.id !== songId));
                // Update stats
                setStats(prev => ({
                    totalSongs: prev.totalSongs - 1,
                    totalDownloads: prev.totalDownloads - (userSongs.find(s => s.id === songId)?.download_count || 0),
                }));
            }
        } catch (error) {
            console.error('Error deleting song:', error);
            alert('Failed to delete song');
        }
    };

    const SongCard = ({ song }) => (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="flex">
                {song.cover_image && (
                    <img
                        src={`/storage/${song.cover_image}`}
                        alt={song.title}
                        className="w-20 h-20 object-cover"
                    />
                )}
                <div className="flex-1 p-4">
                    <h3 className="font-semibold text-lg text-gray-900 mb-1">{song.title}</h3>
                    <p className="text-gray-600 mb-2">by {song.artist}</p>
                    <div className="flex items-center justify-between">
                        <div className="flex space-x-4 text-sm text-gray-500">
                            <span>{song.download_count} downloads</span>
                            {song.genre && <span>{song.genre}</span>}
                        </div>
                        <div className="flex space-x-2">
                            <a
                                href={`/api/v1/songs/${song.id}/download`}
                                className="text-indigo-600 hover:text-indigo-800 text-sm font-medium"
                            >
                                Download
                            </a>
                            <button
                                onClick={() => handleDeleteSong(song.id)}
                                className="text-red-600 hover:text-red-800 text-sm font-medium"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">
                        Welcome back, {user?.name}!
                    </h1>
                    <p className="text-gray-600">Manage your uploaded music and track your stats</p>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="bg-white rounded-lg shadow-md p-6">
                        <div className="flex items-center">
                            <div className="text-3xl mr-4">🎵</div>
                            <div>
                                <p className="text-sm font-medium text-gray-600">Total Songs</p>
                                <p className="text-2xl font-bold text-gray-900">{stats.totalSongs}</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white rounded-lg shadow-md p-6">
                        <div className="flex items-center">
                            <div className="text-3xl mr-4">⬇️</div>
                            <div>
                                <p className="text-sm font-medium text-gray-600">Total Downloads</p>
                                <p className="text-2xl font-bold text-gray-900">{stats.totalDownloads}</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white rounded-lg shadow-md p-6">
                        <div className="flex items-center">
                            <div className="text-3xl mr-4">📊</div>
                            <div>
                                <p className="text-sm font-medium text-gray-600">Avg Downloads</p>
                                <p className="text-2xl font-bold text-gray-900">
                                    {stats.totalSongs > 0 ? Math.round(stats.totalDownloads / stats.totalSongs) : 0}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="bg-white rounded-lg shadow-md p-6 mb-8">
                    <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
                    <div className="flex flex-col sm:flex-row gap-4">
                        <Link
                            to="/upload"
                            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-medium text-center"
                        >
                            Upload New Song
                        </Link>
                        <Link
                            to="/songs"
                            className="border border-indigo-600 text-indigo-600 hover:bg-indigo-50 px-6 py-3 rounded-lg font-medium text-center"
                        >
                            Browse All Songs
                        </Link>
                    </div>
                </div>

                {/* User's Songs */}
                <div className="bg-white rounded-lg shadow-md p-6">
                    <h2 className="text-xl font-semibold text-gray-900 mb-6">Your Uploaded Songs</h2>
                    
                    {loading ? (
                        <div className="text-center py-8">
                            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                            <p className="mt-2 text-gray-600">Loading your songs...</p>
                        </div>
                    ) : userSongs.length > 0 ? (
                        <div className="space-y-4">
                            {userSongs.map((song) => (
                                <SongCard key={song.id} song={song} />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-8">
                            <div className="text-6xl mb-4">🎵</div>
                            <h3 className="text-lg font-medium text-gray-900 mb-2">No songs uploaded yet</h3>
                            <p className="text-gray-600 mb-4">Start sharing your music with the world!</p>
                            <Link
                                to="/upload"
                                className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-medium"
                            >
                                Upload Your First Song
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
