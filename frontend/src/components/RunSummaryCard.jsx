import React from 'react';

const RunSummaryCard = ({ details, results }) => {
    const { repoUrl, teamName, leaderName } = details;
    const { branchName, totalFailures, totalFixes, finalStatus, executionTime } = results;

    const statusClass = finalStatus === 'PASSED' ? 'badge-success' : 'badge-fail';
    const statusIcon = finalStatus === 'PASSED' ? '✓' : '⚠';

    return (
        <div className="card">
            <h2>Execution Summary</h2>
            <div className="grid-cols-2 mt-4">
                <div>
                    <p><strong>Repository:</strong> {repoUrl}</p>
                    <p><strong>Team:</strong> {teamName}</p>
                    <p><strong>Leader:</strong> {leaderName}</p>
                    <p><strong>Branch:</strong> <code>{branchName}</code></p>
                </div>
                <div>
                    <div className="text-center" style={{ marginBottom: '1rem' }}>
                        <span className={`badge ${statusClass}`} style={{ fontSize: '1.25rem' }}>
                            {statusIcon} {finalStatus}
                        </span>
                    </div>
                    <p><strong>Failures Detected:</strong> {totalFailures}</p>
                    <p><strong>Fixes Applied:</strong> {totalFixes}</p>
                    <p><strong>Execution Time:</strong> {executionTime}</p>
                </div>
            </div>
        </div>
    );
};

export default RunSummaryCard;
