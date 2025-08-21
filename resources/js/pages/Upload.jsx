import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const Upload = () => {
    const { isAuthenticated } = useAuth();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        title: '',
        artist: '',
        description: '',
        genre: '',
    });
    const [audioFile, setAudioFile] = useState(null);
    const [coverImage, setCoverImage] = useState(null);
    const [coverPreview, setCoverPreview] = useState(null);
    const [audioName, setAudioName] = useState('');
    const [audioSize, setAudioSize] = useState(0);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [errors, setErrors] = useState({});

    // Redirect UI if not authenticated (encourage Google login)
    if (!isAuthenticated) {
        return (
            <div className="container py-5">
                <div className="row justify-content-center">
                    <div className="col-md-7">
                        <div className="card shadow-sm text-center">
                            <div className="card-body">
                                <h2 className="h4 fw-bold mb-2">Authentication Required</h2>
                                <p className="text-muted mb-3">You need to be logged in to upload music.</p>
                                <div className="d-flex gap-2 justify-content-center">
                                    <a href={`/auth/google?next=${encodeURIComponent('/upload')}`} className="btn btn-success text-dark fw-semibold">Sign in with Google</a>
                                    <a href="/login" className="btn btn-outline-secondary">Other options</a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleFileChange = (e) => {
        const { name, files } = e.target;
        const file = files && files[0];
        if (!file) return;

        if (name === 'audio_file') {
            setAudioFile(file);
            setAudioName(file.name);
            setAudioSize(file.size);
        } else if (name === 'cover_image') {
            setCoverImage(file);
            setCoverPreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');
        setErrors({});

        const submitData = new FormData();
        submitData.append('title', formData.title);
        submitData.append('artist', formData.artist);
        submitData.append('description', formData.description);
        submitData.append('genre', formData.genre);

        if (audioFile) {
            submitData.append('audio_file', audioFile);
        }
        if (coverImage) {
            submitData.append('cover_image', coverImage);
        }

        try {
            const response = await axios.post('/api/v1/songs', submitData);

            if (response.data.success) {
                setMessage('Song uploaded successfully!');
                setFormData({
                    title: '',
                    artist: '',
                    description: '',
                    genre: '',
                });
                setAudioFile(null);
                setCoverImage(null);
                // Reset file inputs
                document.getElementById('audio_file').value = '';
                document.getElementById('cover_image').value = '';

                // Redirect to songs page after 2 seconds
                setTimeout(() => {
                    navigate('/songs');
                }, 2000);
            }
        } catch (error) {
            if (error.response?.data?.errors) {
                setErrors(error.response.data.errors);
            } else {
                setMessage(error.response?.data?.message || 'Upload failed');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-vh-100" style={{background:'linear-gradient(135deg,#0c2f22,#081a14)'}}>
            <div className="container py-5">
                <div className="text-center mb-4">
                    <h1 className="display-6 fw-bold text-white mb-2">Upload Your Music</h1>
                    <p className="text-white-50">Share your copyright-free music with the world</p>
                </div>

                <div className="card glass border-0 shadow-sm">
                    <div className="card-body">
                        <form onSubmit={handleSubmit} encType="multipart/form-data" className="row g-4">
                        {/* Title */}
                        <div className="col-md-6">
                            <label htmlFor="title" className="form-label text-white-50">Song Title *</label>
                            <input
                                type="text"
                                id="title"
                                name="title"
                                value={formData.title}
                                onChange={handleInputChange}
                                required
                                className="form-control bg-transparent text-white border-white"
                                placeholder="Enter song title"
                            />
                            {errors.title && (
                                <div className="form-text text-warning">{errors.title[0]}</div>
                            )}
                        </div>

                        {/* Artist */}
                        <div className="col-md-6">
                            <label htmlFor="artist" className="form-label text-white-50">Artist Name *</label>
                            <input
                                type="text"
                                id="artist"
                                name="artist"
                                value={formData.artist}
                                onChange={handleInputChange}
                                required
                                className="form-control bg-transparent text-white border-white"
                                placeholder="Enter artist name"
                            />
                            {errors.artist && (
                                <div className="form-text text-warning">{errors.artist[0]}</div>
                            )}
                        </div>

                        {/* Genre */}
                        <div className="col-md-6">
                            <label htmlFor="genre" className="form-label text-white-50">Genre</label>
                            <select
                                id="genre"
                                name="genre"
                                value={formData.genre}
                                onChange={handleInputChange}
                                className="form-select bg-transparent text-white border-white"
                            >
                                <option value="">Select a genre</option>
                                <option value="Electronic">Electronic</option>
                                <option value="Rock">Rock</option>
                                <option value="Pop">Pop</option>
                                <option value="Jazz">Jazz</option>
                                <option value="Classical">Classical</option>
                                <option value="Ambient">Ambient</option>
                                <option value="Folk">Folk</option>
                                <option value="Hip Hop">Hip Hop</option>
                                <option value="Other">Other</option>
                            </select>
                            {errors.genre && (
                                <p className="mt-1 text-sm text-red-600">{errors.genre[0]}</p>
                            )}
                        </div>

                        {/* Description */}
                        <div className="col-12">
                            <label htmlFor="description" className="form-label text-white-50">Description</label>
                            <textarea
                                id="description"
                                name="description"
                                value={formData.description}
                                onChange={handleInputChange}
                                rows={4}
                                className="form-control bg-transparent text-white border-white"
                                placeholder="Describe your song (optional)"
                            />
                            {errors.description && (
                                <div className="form-text text-warning">{errors.description[0]}</div>
                            )}
                        </div>

                        {/* Audio File */}
                        <div className="col-md-6">
                            <label htmlFor="audio_file" className="form-label text-white-50">
                                Audio File * (MP3, WAV, OGG, M4A - Max 20MB)
                            </label>
                            <input
                                type="file"
                                id="audio_file"
                                name="audio_file"
                                onChange={handleFileChange}
                                accept=".mp3,.wav,.ogg,.m4a"
                                required
                                className="form-control bg-transparent text-white border-white"
                            />
                            {audioName && (
                                <div className="form-text text-white-50">
                                    {audioName} {audioSize ? '(' + (audioSize/1024/1024).toFixed(2) + ' MB)' : ''}
                                </div>
                            )}
                            {errors.audio_file && (
                                <div className="form-text text-warning">{errors.audio_file[0]}</div>
                            )}
                        </div>

                        {/* Cover Image */}
                        <div className="col-md-6">
                            <label htmlFor="cover_image" className="form-label text-white-50">
                                Cover Image (JPEG, PNG, JPG, GIF - Max 2MB)
                            </label>
                            <input
                                type="file"
                                id="cover_image"
                                name="cover_image"
                                onChange={handleFileChange}
                                accept=".jpeg,.jpg,.png,.gif"
                                className="form-control bg-transparent text-white border-white"
                            />
                            {coverPreview && (
                                <div className="mt-2">
                                    <img src={coverPreview} alt="Cover preview" className="img-fluid rounded border" style={{maxHeight:'220px'}} />
                                </div>
                            )}
                            {errors.cover_image && (
                                <div className="form-text text-warning">{errors.cover_image[0]}</div>
                            )}
                        </div>

                        {/* Submit Button */}
                        <div className="col-12">
                            <button
                                type="submit"
                                disabled={loading}
                                className="btn btn-success text-dark fw-semibold w-100 py-3"
                            >
                                {loading ? 'Uploading...' : 'Upload Song'}
                            </button>
                        </div>

                        {/* Message */}
                        {message && (
                            <div className={`p-4 rounded-lg ${message.includes('success') ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
                                {message}
                            </div>
                        )}
                    </form>

                    {/* Guidelines */}
                    <div className="mt-8 p-4 bg-blue-50 rounded-lg">
                        <h3 className="font-medium text-blue-900 mb-2">Upload Guidelines</h3>
                        <ul className="text-sm text-blue-800 space-y-1">
                            <li>• Only upload music that you own or have permission to distribute</li>
                            <li>• Ensure your music is copyright-free or under Creative Commons license</li>
                            <li>• Audio files should be high quality (minimum 128kbps)</li>
                            <li>• Cover images should be relevant to your song</li>
                            <li>• Provide accurate information about your music</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
        </div>


    );
};

export default Upload;
