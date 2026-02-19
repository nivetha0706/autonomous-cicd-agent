import React from 'react';

const StatusTimeline = ({ timeline }) => {
    if (!timeline || timeline.length === 0) return null;

    return (
        <div className="card">
            <h2>CI/CD Status Timeline</h2>
            <div className="timeline-container" style={{ position: 'relative', padding: '2rem 0' }}>
                {/* Horizontal Line */}
                <div style={{
                    position: 'absolute',
                    top: '50%',
                    left: '0',
                    right: '0',
                    height: '4px',
                    backgroundColor: '#e5e7eb',
                    zIndex: 1,
                    transform: 'translateY(-50%)'
                }}></div>

                <div style={{ display: 'flex', justifyContent: 'space-between', position: 'relative', zIndex: 2 }}>
                    {timeline.map((step, index) => {
                        const isSuccess = step.status === 'PASSED';
                        const color = isSuccess ? 'var(--success)' : 'var(--danger)';
                        const icon = isSuccess ? '✓' : '✗'; // Or some other icon

                        return (
                            <div key={index} style={{ textAlign: 'center', backgroundColor: 'var(--card-bg)', padding: '0 0.5rem' }}>
                                <div style={{
                                    width: '40px',
                                    height: '40px',
                                    borderRadius: '50%',
                                    backgroundColor: color,
                                    color: 'white',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    margin: '0 auto 0.5rem',
                                    fontWeight: 'bold',
                                    fontSize: '1.2rem',
                                    border: '4px solid white',
                                    boxShadow: '0 0 0 2px ' + color
                                }}>
                                    {icon}
                                </div>
                                <div style={{ fontSize: '0.875rem', fontWeight: 600 }}>Iteration {step.iteration}</div>
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{step.timestamp}</div>
                                <div className={`badge ${isSuccess ? 'badge-success' : 'badge-fail'}`} style={{ marginTop: '0.25rem', fontSize: '0.7rem' }}>
                                    {step.status}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default StatusTimeline;
