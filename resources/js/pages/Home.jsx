import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const Home = () => {
    const [featuredSongs, setFeaturedSongs] = useState([]);
    const [recentSongs, setRecentSongs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [email, setEmail] = useState('');
    const [name, setName] = useState('');
    const [subscribeLoading, setSubscribeLoading] = useState(false);
    const [subscribeMessage, setSubscribeMessage] = useState('');

    useEffect(() => {
        fetchSongs();
    }, []);

    const fetchSongs = async () => {
        try {
            const [featuredResponse, recentResponse] = await Promise.all([
                axios.get('/api/v1/songs?featured=1&sort_by=created_at&sort_order=desc'),
                axios.get('/api/v1/songs?sort_by=created_at&sort_order=desc')
            ]);

            if (featuredResponse.data.success) {
                setFeaturedSongs(featuredResponse.data.data.data.slice(0, 6));
            }
            if (recentResponse.data.success) {
                setRecentSongs(recentResponse.data.data.data.slice(0, 8));
            }
        } catch (error) {
            console.error('Error fetching songs:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubscribe = async (e) => {
        e.preventDefault();
        setSubscribeLoading(true);
        setSubscribeMessage('');

        try {
            const response = await axios.post('/api/v1/subscribe', {
                email,
                name: name || null,
            });

            if (response.data.success) {
                setSubscribeMessage('Successfully subscribed! You\'ll receive notifications about new songs.');
                setEmail('');
                setName('');
            } else {
                setSubscribeMessage(response.data.message || 'Subscription failed');
            }
        } catch (error) {
            setSubscribeMessage(error.response?.data?.message || 'Subscription failed');
        } finally {
            setSubscribeLoading(false);
        }
    };

    const SongCard = ({ song }) => (
        <div className="card h-100 shadow-sm">
            {song.cover_image && (
                <img
                    src={`/storage/${song.cover_image}`}
                    alt={song.title}
                    className="card-img-top"
                    style={{ objectFit: 'cover', height: '180px' }}
                />
            )}
            <div className="card-body d-flex flex-column">
                <h5 className="card-title mb-1 text-truncate">{song.title}</h5>
                <p className="card-subtitle text-muted mb-2 small">by {song.artist}</p>
                {song.genre && (
                    <span className="badge" style={{backgroundColor:'#164d3f',color:'#a7f3d0'}}>{song.genre}</span>
                )}
                <div className="mt-auto d-flex justify-content-between align-items-center">
                    <span className="text-secondary small">{song.download_count} downloads</span>
                    <a
                        href={`/api/v1/songs/${song.id}/download`}
                        className="btn btn-success btn-sm"
                    >
                        Download
                    </a>
                </div>
            </div>
        </div>
    );

    return (
        <div className="min-vh-100">
            {/* Hero Section */}
            <section className="text-white" style={{background: 'linear-gradient(135deg,#0c2f22,#081a14)'}}>
                <div className="container py-5 py-lg-6">
                    <div className="text-center">
                        <h1 className="display-5 fw-bold mb-3">🎵 Welcome to BoxMusic</h1>
                        <p className="lead text-light opacity-75 mb-4">Discover and download free, copyright-free music</p>
                        <div className="d-flex gap-2 justify-content-center flex-wrap">
                            <Link to="/songs" className="btn btn-light text-success fw-semibold px-4">Browse Music</Link>
                            <Link to="/upload" className="btn btn-outline-light fw-semibold px-4">Upload Your Music</Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Featured Songs */}
            {featuredSongs.length > 0 && (
                <section className="container py-5 text-white">
                    <h2 className="h3 fw-bold text-center mb-3 text-white">Featured Songs</h2>
                    <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 g-4">
                        {featuredSongs.map((song) => (
                            <div key={song.id} className="col"><SongCard song={song} /></div>
                        ))}
                    </div>
                </section>
            )}

            {/* Recent Songs */}
            <section className="py-5 text-white" style={{background:'#0b0f13'}}>
                <div className="container">
                    <h2 className="h3 fw-bold text-center mb-3 text-white">Recent Uploads</h2>
                    {loading ? (
                        <div className="text-center">
                            <div className="spinner-border text-success" role="status"><span className="visually-hidden">Loading...</span></div>
                            <p className="text-white-50 mt-2">Loading songs...</p>
                        </div>
                    ) : (
                        <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-4">
                            {recentSongs.map((song) => (
                                <div key={song.id} className="col"><SongCard song={song} /></div>
                            ))}
                        </div>
                    )}
                    <div className="text-center mt-4">
                        <Link to="/songs" className="btn btn-success fw-semibold px-4 text-dark">View All Songs</Link>
                    </div>
                </div>
            </section>

            {/* Newsletter Subscription */}
            <section style={{background:'#0c2f22'}}>
                <div className="container py-5">
                    <div className="text-center">
                        <h2 className="h3 fw-bold text-white mb-2">Stay Updated</h2>
                        <p className="text-white-50 mb-4">Subscribe to get notified when new songs are added.</p>
                        <form onSubmit={handleSubscribe} className="mx-auto" style={{maxWidth:'480px'}}>
                            <div className="mb-3">
                                <input type="text" placeholder="Your name (optional)" value={name} onChange={(e)=>setName(e.target.value)} className="form-control bg-transparent text-white border-white placeholder-white" />
                            </div>
                            <div className="mb-3">
                                <input type="email" placeholder="Your email address" value={email} onChange={(e)=>setEmail(e.target.value)} required className="form-control bg-transparent text-white border-white placeholder-white" />
                            </div>
                            <button type="submit" disabled={subscribeLoading} className="btn btn-light text-success w-100 fw-semibold">
                                {subscribeLoading ? 'Subscribing...' : 'Subscribe'}
                            </button>
                            {subscribeMessage && (
                                <p className={`mt-3 small text-white`}>{subscribeMessage}</p>
                            )}
                        </form>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Home;
