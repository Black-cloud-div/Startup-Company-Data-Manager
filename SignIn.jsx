import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function SignIn() {
    const navigate = useNavigate();
    const { login } = useAuth();

    const [credentials, setCredentials] = useState({ email: '', password: '' });
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        // Simulate an API call
        setTimeout(() => {
            login();
            navigate('/companies');
        }, 800);
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.4 }}
            className="auth-container"
        >
            <div className="auth-split">
                <div className="auth-visual">
                    <img src="/assets/Hand-drawn tech illustrations_ Free PNG downloads for your business_.jpg" alt="Tech" />
                    <div className="auth-visual-overlay">
                        <h2>Welcome Back</h2>
                        <p>Sign in to continue accessing your exclusive tech portfolio.</p>
                    </div>
                </div>

                <div className="auth-form-wrapper">
                    <div className="auth-form-box">
                        <div className="auth-header">
                            <h2>Sign In</h2>
                            <p>Enter your credentials to manage companies and products.</p>
                        </div>

                        <form className="form auth-form" onSubmit={handleSubmit}>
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
                                {loading ? 'Authenticating...' : 'Sign In'}
                            </button>
                        </form>

                        <div className="auth-footer">
                            <p>Don&apos;t have an account? <span className="auth-link" onClick={() => navigate('/signup')}>Sign up here</span></p>
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
