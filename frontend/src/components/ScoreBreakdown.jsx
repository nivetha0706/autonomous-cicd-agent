import React from 'react';

const ScoreBreakdown = ({ results }) => {
    const { executionTime, commitCount } = results;

    // Simulate parsing time (e.g. "4m 30s")
    const parseTime = (timeStr) => {
        const minutes = parseInt(timeStr.split('m')[0]) || 0;
        return minutes;
    };

    const minutes = parseTime(executionTime);
    const isFast = minutes < 5;
    const speedBonus = isFast ? 10 : 0;

    const efficientCommits = commitCount > 20 ? (commitCount - 20) * 2 : 0;
    const efficiencyPenalty = efficientCommits;

    let finalScore = 100 + speedBonus - efficiencyPenalty;
    if (finalScore < 0) finalScore = 0;
    if (finalScore > 100) finalScore = 100; // Cap at 100 if bonus pushes it over? Usually base is max, but bonus implies extra. I'll cap at 110 or just let it be. Let's cap at 100 for standard "Score". Or maybe 100 is base and it can go up. The prompt says "Base score: 100", so 110 is possible.

    // Let's assume standard 0-100 for progress bar.

    return (
        <div className="card">
            <h2>Score Breakdown</h2>
            <div className="score-container" style={{ textAlign: 'center', padding: '1rem' }}>
                <h1 style={{ fontSize: '3rem', color: 'var(--primary)', marginBottom: '0.5rem' }}>
                    {finalScore}
                </h1>
                <p className="text-secondary">Total Score</p>

                <div style={{ background: '#e5e7eb', borderRadius: '999px', height: '10px', width: '100%', margin: '1rem 0' }}>
                    <div style={{
                        background: 'var(--primary)',
                        height: '100%',
                        borderRadius: '999px',
                        width: `${Math.min(finalScore, 100)}%`,
                        transition: 'width 1s ease-in-out'
                    }}></div>
                </div>

                <div style={{ textAlign: 'left', marginTop: '1rem' }}>
                    <p><strong>Base Score:</strong> 100</p>
                    <p style={{ color: isFast ? 'var(--success)' : 'inherit' }}>
                        <strong>Speed Bonus:</strong> +{speedBonus} ({minutes}m &lt; 5m)
                    </p>
                    <p style={{ color: efficiencyPenalty > 0 ? 'var(--danger)' : 'inherit' }}>
                        <strong>Efficiency Penalty:</strong> -{efficiencyPenalty} ({commitCount} commits)
                    </p>
                </div>
            </div>
        </div>
    );
};

export default ScoreBreakdown;
