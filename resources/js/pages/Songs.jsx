import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Songs = () => {
    const [songs, setSongs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [genre, setGenre] = useState('');
    const [sortBy, setSortBy] = useState('created_at');
    const [sortOrder, setSortOrder] = useState('desc');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    useEffect(() => {
        fetchSongs();
    }, [search, genre, sortBy, sortOrder, currentPage]);

    const fetchSongs = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({
                page: currentPage,
                sort_by: sortBy,
                sort_order: sortOrder,
            });

            if (search) params.append('search', search);
            if (genre) params.append('genre', genre);

            const response = await axios.get(`/api/v1/songs?${params}`);
            
            if (response.data.success) {
                setSongs(response.data.data.data);
                setTotalPages(response.data.data.last_page);
            }
        } catch (error) {
            console.error('Error fetching songs:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        setCurrentPage(1);
        fetchSongs();
    };

    const handleDownload = async (songId, title, artist) => {
        try {
            const response = await fetch(`/api/v1/songs/${songId}/download`);
            if (response.ok) {
                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.style.display = 'none';
                a.href = url;
                a.download = `${title} - ${artist}.mp3`;
                document.body.appendChild(a);
                a.click();
                window.URL.revokeObjectURL(url);
                document.body.removeChild(a);
            }
        } catch (error) {
            console.error('Download error:', error);
        }
    };

    const SongCard = ({ song }) => (
        <div className="card h-100 shadow-sm">
            {song.cover_image && (
                <img
                    src={`/storage/${song.cover_image}`}
                    alt={song.title}
                    className="card-img-top"
                    style={{ objectFit: 'cover', height: '160px' }}
                />
            )}
            <div className="card-body d-flex flex-column">
                <h5 className="card-title mb-1 text-truncate">{song.title}</h5>
                <p className="card-subtitle text-muted mb-2 small">by {song.artist}</p>
                {song.description && (
                    <p className="card-text small text-muted mb-2">{song.description}</p>
                )}
                <div className="mt-auto d-flex justify-content-between align-items-center">
                    <div className="d-flex flex-wrap gap-2 align-items-center">
                        {song.genre && (
                            <span className="badge" style={{backgroundColor:'#164d3f',color:'#a7f3d0'}}>{song.genre}</span>
                        )}
                        <span className="text-secondary small">{song.download_count} downloads</span>
                        {song.formatted_file_size && (
                            <span className="text-secondary small">{song.formatted_file_size}</span>
                        )}
                    </div>
                    <button
                        onClick={() => handleDownload(song.id, song.title, song.artist)}
                        className="btn btn-success btn-sm ms-3"
                    >
                        Download
                    </button>
                </div>
            </div>
        </div>
    );

    return (
        <div className="container py-5">
            {/* Header */}
            <div className="text-center mb-4 text-white">
                <h1 className="fw-bold mb-2 text-white">Music Library</h1>
                <p className="text-white-50">Discover and download free, copyright-free music</p>
            </div>

            {/* Search and Filters */}
            <div className="card shadow-sm mb-4 bg-dark text-white border-0">
                <div className="card-body">
                    <form onSubmit={handleSearch} className="row g-2 align-items-center">
                        <div className="col-12 col-md">
                            <input
                                type="text"
                                placeholder="Search songs, artists, or genres..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="form-control bg-transparent text-white border-white placeholder-white"
                            />
                        </div>
                        <div className="col-6 col-md-3">
                            <select
                                value={genre}
                                onChange={(e) => { setGenre(e.target.value); setCurrentPage(1); }}
                                className="form-select bg-transparent text-white border-white"
                            >
                                <option value="">All Genres</option>
                                <option value="Electronic">Electronic</option>
                                <option value="Rock">Rock</option>
                                <option value="Pop">Pop</option>
                                <option value="Jazz">Jazz</option>
                                <option value="Classical">Classical</option>
                                <option value="Ambient">Ambient</option>
                                <option value="Folk">Folk</option>
                                <option value="Hip Hop">Hip Hop</option>
                            </select>
                        </div>
                        <div className="col-6 col-md-3">
                            <select
                                value={`${sortBy}-${sortOrder}`}
                                onChange={(e) => {
                                    const [newSortBy, newSortOrder] = e.target.value.split('-');
                                    setSortBy(newSortBy);
                                    setSortOrder(newSortOrder);
                                    setCurrentPage(1);
                                }}
                                className="form-select bg-transparent text-white border-white"
                            >
                                <option value="created_at-desc">Newest First</option>
                                <option value="created_at-asc">Oldest First</option>
                                <option value="title-asc">Title A-Z</option>
                                <option value="title-desc">Title Z-A</option>
                                <option value="download_count-desc">Most Downloaded</option>
                                <option value="download_count-asc">Least Downloaded</option>
                            </select>
                        </div>
                        <div className="col-12 col-md-auto">
                            <button type="submit" className="btn btn-success text-dark fw-semibold w-100 w-md-auto">Search</button>
                        </div>
                    </form>
                </div>
            </div>

            {/* Songs List */}
            {loading ? (
                <div className="text-center py-5 text-white">
                    <div className="spinner-border text-success" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                    <p className="text-white mt-2">Loading songs...</p>
                </div>
            ) : songs.length > 0 ? (
                <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-lg-4 g-4">
                    {songs.map((song) => (
                        <div key={song.id} className="col">
                            <SongCard song={song} />
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-5 text-white">
                    <p className="text-white">No songs found. Try adjusting your search criteria.</p>
                </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
                <nav className="mt-4 d-flex justify-content-center" aria-label="Songs pagination">
                    <ul className="pagination">
                        <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                            <button className="page-link" onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}>Previous</button>
                        </li>
                        {[...Array(Math.min(5, totalPages))].map((_, i) => {
                            const page = i + 1;
                            return (
                                <li key={page} className={`page-item ${currentPage === page ? 'active' : ''}`}>
                                    <button className="page-link" onClick={() => setCurrentPage(page)}>{page}</button>
                                </li>
                            );
                        })}
                        <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                            <button className="page-link" onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}>Next</button>
                        </li>
                    </ul>
                </nav>
            )}
        </div>
    );
};

export default Songs;
