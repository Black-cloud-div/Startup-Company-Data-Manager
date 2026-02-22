import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function SignUp() {
    const navigate = useNavigate();
    const { login } = useAuth();

    const [credentials, setCredentials] = useState({ name: '', email: '', password: '' });
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        // Simulate registration request
        setTimeout(() => {
            login();
            navigate('/companies');
        }, 800);
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.4 }}
            className="auth-container"
        >
            <div className="auth-split">
                <div className="auth-visual">
                    <img src="/assets/download.jpg" alt="Design" />
                    <div className="auth-visual-overlay">
                        <h2>Join the Vision</h2>
                        <p>Track, invest, and scale the future of technology.</p>
                    </div>
                </div>

                <div className="auth-form-wrapper">
                    <div className="auth-form-box">
                        <div className="auth-header">
                            <h2>Create Account</h2>
                            <p>Get started with the world's most beautiful startup tracker.</p>
                        </div>

                        <form className="form auth-form" onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Full Name</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="Steve Jobs"
                                    value={credentials.name}
                                    onChange={(e) => setCredentials({ ...credentials, name: e.target.value })}
                                />
                            </div>
                            <div className="form-group">
                                <label>Email Address</label>
                                <input
                                    type="email"
                                    required
                                    placeholder="founder@startup.com"
                                    value={credentials.email}
                                    onChange={(e) => setCredentials({ ...credentials, email: e.target.value })}
                                />
                            </div>
                            <div className="form-group">
                                <label>Password</label>
                                <input
                                    type="password"
                                    required
                                    placeholder="••••••••"
                                    value={credentials.password}
                                    onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
                                />
                            </div>

                            <button type="submit" className="btn btn-primary btn-lg auth-btn" disabled={loading}>
                                {loading ? 'Creating Account...' : 'Sign Up'}
                            </button>
                        </form>

                        <div className="auth-footer">
                            <p>Already have an account? <span className="auth-link" onClick={() => navigate('/signin')}>Sign in here</span></p>
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
