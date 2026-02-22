import { motion, useScroll, useTransform } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Play } from 'lucide-react';

export default function Landing() {
    const navigate = useNavigate();
    const { scrollY } = useScroll();

    // Parallax effect for the hero section
    const y1 = useTransform(scrollY, [0, 1000], [0, 300]);
    const opacityHero = useTransform(scrollY, [0, 500], [1, 0]);

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="landing-container"
        >
            {/* ── Hero Section ── */}
            <motion.section
                className="hero-section"
                style={{ y: y1, opacity: opacityHero }}
            >
                <div className="hero-video-wrapper">
                    <video
                        autoPlay
                        loop
                        muted
                        playsInline
                        className="hero-video"
                    >
                        <source src="/assets/hi.mp4" type="video/mp4" />
                    </video>
                    <div className="hero-overlay"></div>
                </div>

                <div className="hero-content">
                    <motion.h1
                        initial={{ y: 30, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.2, duration: 0.8 }}
                        className="hero-title"
                    >
                        Redefining the <br /> <span className="text-gradient">Startup Ecosystem</span>
                    </motion.h1>
                    <motion.p
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.4, duration: 0.8 }}
                        className="hero-subtitle"
                    >
                        Manage, track, and scale your tech portfolio with unmatched precision.
                    </motion.p>
                    <motion.div
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.6, duration: 0.8 }}
                        className="hero-actions"
                    >
                        <button className="btn btn-primary btn-lg" onClick={() => navigate('/companies')}>
                            Get Started
                        </button>
                        <button className="btn btn-outline-white btn-lg" onClick={() => window.scrollTo({ top: window.innerHeight, behavior: 'smooth' })}>
                            Learn More
                        </button>
                    </motion.div>
                </div>
            </motion.section>

            {/* ── Features Section ── */}
            <section className="features-section">
                <div className="features-grid">
                    <motion.div
                        initial={{ opacity: 0, x: -50 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, margin: "-100px" }}
                        transition={{ duration: 0.8 }}
                        className="feature-card"
                    >
                        <img src="/assets/comapny deer.jpg" alt="Growth" className="feature-img" />
                        <div className="feature-text">
                            <h3>Analytics that Drive Growth</h3>
                            <p>Leverage our advanced metrics to track performance, runway, and team scale effortlessly. Precision in every chart.</p>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, x: 50 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, margin: "-100px" }}
                        transition={{ duration: 0.8 }}
                        className="feature-card reverse"
                    >
                        <img src="/assets/company rhino.jpg" alt="Strength" className="feature-img" />
                        <div className="feature-text">
                            <h3>Robust Database Infrastructure</h3>
                            <p>Built for resilience and scale. Never lose track of your assets, products, and investment rounds again.</p>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* ── Video Showcase Section ── */}
            <section className="video-showcase-section">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8 }}
                    className="video-showcase-wrapper"
                >
                    <div className="video-container">
                        <video autoPlay loop muted playsInline className="showcase-video">
                            <source src="/assets/money.mp4" type="video/mp4" />
                        </video>
                        <div className="video-text-overlay">
                            <h2>Capital Efficiency</h2>
                            <p>Optimize resource allocation with predictive modeling.</p>
                        </div>
                    </div>
                    <div className="video-container">
                        <video autoPlay loop muted playsInline className="showcase-video">
                            <source src="/assets/cycle.mp4" type="video/mp4" />
                        </video>
                        <div className="video-text-overlay">
                            <h2>Iterative Cycles</h2>
                            <p>Ship faster, learn quicker, and adapt instantly.</p>
                        </div>
                    </div>
                </motion.div>
            </section>

            {/* ── Domains Section ── */}
            <section className="domains-section">
                <div className="domains-header">
                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5 }}
                    >
                        Explore Ecosystems
                    </motion.h2>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.2, duration: 0.5 }}
                    >
                        Discover leading companies across diverse industry verticals.
                    </motion.p>
                </div>

                <div className="domains-grid">
                    {[
                        { name: 'FinTech', img: '/assets/stock.jpg', desc: 'NeuralPay, LedgerBlock', class: 'fintech' },
                        { name: 'HealthTech', img: '/assets/company silhoutte.jpg', desc: 'MediMind AI, GenetiQ', class: 'healthtech' },
                        { name: 'EdTech', img: '/assets/pencil.jpg', desc: 'SkillForge, CampusIQ', class: 'edtech' },
                        { name: 'CleanTech', img: '/assets/tree.jpg', desc: 'EcoCharge, TerraSense', class: 'cleantech' },
                        { name: 'AI & SaaS', img: '/assets/app icon.jpg', desc: 'CloudScale, AI Assist', class: 'ai-saas' },
                        { name: 'DeepTech', img: '/assets/company wave.jpg', desc: 'QuantumCore, MetaLabs', class: 'fintech' }
                    ].map((domain, i) => (
                        <motion.div
                            key={domain.name}
                            initial={{ opacity: 0, scale: 0.9 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            viewport={{ once: true }}
                            transition={{ delay: i * 0.1, duration: 0.5 }}
                            className={`domain-card ${domain.class}`}
                        >
                            <img src={domain.img} alt={domain.name} className="domain-card-img" />
                            <h3>{domain.name}</h3>
                            <p>{domain.desc}</p>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* ── Call To Action Section ── */}
            <section className="cta-section">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="cta-card"
                >
                    <h2>Ready to Join the Revolution?</h2>
                    <p>Start managing your startup portfolio with the most aesthetic platform available.</p>
                    <button className="btn btn-primary btn-xl" onClick={() => navigate('/signup')}>
                        Create Free Account
                    </button>
                </motion.div>
            </section>
        </motion.div>
    );
}
