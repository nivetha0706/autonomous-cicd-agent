import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../index.css';

const LandingPage = () => {
    const navigate = useNavigate();

    return (
        <div className="landing-container">
            <div className="landing-hero">
                <h1 className="landing-title">Autonomous CI/CD Healing</h1>
                <p className="landing-subtitle">
                    AI-powered agent that detects, analyzes, and heals your pipeline failures in real-time.
                </p>
                <button className="btn-primary landing-btn" onClick={() => navigate('/dashboard')}>
                    Get Started
                </button>
            </div>

            <div className="features-grid">
                <div className="feature-card">
                    <h3>🚀 Instant Analysis</h3>
                    <p>Automatically scans repository logs to identify root causes of failures.</p>
                </div>
                <div className="feature-card">
                    <h3>🛠️ Auto-Remediation</h3>
                    <p>Generates and applies fixes for syntax errors, dependencies, and more.</p>
                </div>
                <div className="feature-card">
                    <h3>📊 Live Insights</h3>
                    <p>Real-time timeline and scoring to track the agent's performance.</p>
                </div>
            </div>
        </div>
    );
};

export default LandingPage;
