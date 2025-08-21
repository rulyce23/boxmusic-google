import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';

const Unsubscribe = () => {
    const [searchParams] = useSearchParams();
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [success, setSuccess] = useState(false);
    const token = searchParams.get('token');

    useEffect(() => {
        if (token) {
            handleUnsubscribe();
        } else {
            setMessage('Invalid unsubscribe link. No token provided.');
        }
    }, [token]);

    const handleUnsubscribe = async () => {
        setLoading(true);
        try {
            const response = await axios.post('/api/v1/unsubscribe', { token });
            
            if (response.data.success) {
                setSuccess(true);
                setMessage('You have been successfully unsubscribed from our email notifications.');
            } else {
                setMessage(response.data.message || 'Failed to unsubscribe');
            }
        } catch (error) {
            setMessage(error.response?.data?.message || 'Failed to unsubscribe');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8">
                <div className="text-center">
                    <div className="text-6xl mb-4">
                        {loading ? '⏳' : success ? '✅' : '❌'}
                    </div>
                    <h2 className="text-3xl font-bold text-gray-900 mb-4">
                        {loading ? 'Processing...' : success ? 'Unsubscribed' : 'Unsubscribe Failed'}
                    </h2>
                </div>

                <div className="bg-white rounded-lg shadow-md p-6">
                    {loading ? (
                        <div className="text-center">
                            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mb-4"></div>
                            <p className="text-gray-600">Processing your unsubscribe request...</p>
                        </div>
                    ) : (
                        <div className="text-center">
                            <p className={`text-lg mb-6 ${success ? 'text-green-800' : 'text-red-800'}`}>
                                {message}
                            </p>
                            
                            {success ? (
                                <div className="space-y-4">
                                    <p className="text-gray-600">
                                        You will no longer receive email notifications about new songs.
                                    </p>
                                    <div className="space-y-2">
                                        <a
                                            href="/"
                                            className="block w-full bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-medium"
                                        >
                                            Return to BoxMusic
                                        </a>
                                        <p className="text-sm text-gray-500">
                                            Changed your mind? You can always subscribe again on our homepage.
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    <p className="text-gray-600">
                                        If you continue to have issues, please contact our support team.
                                    </p>
                                    <a
                                        href="/"
                                        className="block w-full bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-medium"
                                    >
                                        Return to BoxMusic
                                    </a>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Additional Information */}
                <div className="bg-blue-50 rounded-lg p-4">
                    <h3 className="font-medium text-blue-900 mb-2">About BoxMusic Notifications</h3>
                    <ul className="text-sm text-blue-800 space-y-1">
                        <li>• We only send notifications when new songs are added</li>
                        <li>• We never share your email with third parties</li>
                        <li>• You can resubscribe at any time on our homepage</li>
                        <li>• All our music is free and copyright-free</li>
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default Unsubscribe;
