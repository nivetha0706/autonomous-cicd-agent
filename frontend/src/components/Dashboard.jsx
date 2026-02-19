
import React, { useState } from 'react';
import InputSection from './InputSection';
import RunSummaryCard from './RunSummaryCard';
import ScoreBreakdown from './ScoreBreakdown';
import FixesAppliedTable from './FixesAppliedTable';
import StatusTimeline from './StatusTimeline';
import LiveTerminal from './LiveTerminal';
import '../index.css';

function Dashboard() {
    const [loading, setLoading] = useState(false);
    const [details, setDetails] = useState(null);
    const [results, setResults] = useState(null);
    const [fixes, setFixes] = useState([]);
    const [timeline, setTimeline] = useState([]);
    const [logs, setLogs] = useState([]);
    const [error, setError] = useState('');

    // API call to run the agent
    const runAgent = async (inputDetails) => {
        setLoading(true);
        setDetails(inputDetails);

        // Reset previous results
        setResults(null);
        setFixes([]);
        setTimeline([]);
        setLogs([]);
        setError('');

        try {
            // 1. Initiate Run
            const response = await fetch('/api/run-agent', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(inputDetails),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || `Failed to start agent: ${response.statusText}`);
            }

            const data = await response.json();
            const executionId = data.executionId;

            // 2. Poll for Status
            let status = 'RUNNING';
            let finalResult = null;

            while (status === 'RUNNING' || status === 'ACCEPTED') {
                // Wait 1 second before polling
                await new Promise(resolve => setTimeout(resolve, 1000));

                const statusRes = await fetch(`/api/status/${executionId}`);
                if (!statusRes.ok) {
                    const errorText = await statusRes.text();
                    throw new Error(`Failed to check status: ${statusRes.status} ${statusRes.statusText} (${errorText})`);
                }
                const statusData = await statusRes.json();
                status = statusData.status;

                // Simulate Logs based on status
                if (status === 'RUNNING') {
                    const newLogs = generateMockLogs(statusData);
                    setLogs(prev => [...prev, ...newLogs].slice(-50)); // Keep last 50 logs
                }

                if (status === 'COMPLETED') {
                    finalResult = statusData.result;
                } else if (status === 'FAILED') {
                    throw new Error(statusData.error || 'Agent run failed during execution');
                }
            }

            if (finalResult) {
                // Map Backend Result to Frontend State
                const mappedResults = {
                    branchName: finalResult.branchName,
                    totalFailures: finalResult.totalFailures,
                    totalFixes: finalResult.totalFixes,
                    finalStatus: finalResult.ciStatus,
                    executionTime: finalResult.executionTime,
                    // Fallback for commitCount if not present in backend
                    commitCount: finalResult.fixes ? finalResult.fixes.length : 0
                };

                setResults(mappedResults);
                setFixes(finalResult.fixes || []);
                setTimeline(finalResult.iterations || []);
            }

        } catch (err) {
            setError(err.message || 'An error occurred while running the agent.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container">
            <header style={{ marginBottom: '2rem', textAlign: 'center' }}>
                <h1 style={{ color: 'var(--primary)' }}>Autonomous CI/CD Healing Agent</h1>
                <p style={{ color: 'var(--text-secondary)' }}>Status Dashboard</p>
            </header>

            <InputSection onRun={runAgent} loading={loading} />

            {loading && (
                <div style={{ marginBottom: '2rem' }}>
                    <LiveTerminal logs={logs} />
                </div>
            )}

            {!loading && results && (
                <>
                    <RunSummaryCard details={details} results={results} />

                    <div className="grid-cols-2">
                        <ScoreBreakdown results={results} />
                        <StatusTimeline timeline={timeline} />
                    </div>

                    <FixesAppliedTable fixes={fixes} />
                </>
            )}

            {error && (
                <div className="card" style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}>
                    {error}
                </div>
            )}
        </div>
    );
}

// Helper to generate simulated logs
const generateMockLogs = (statusData) => {
    const messages = [
        "Analyzing repository structure...",
        "Detected language: Python",
        "Reading configuration files...",
        "Identifying CI/CD pipeline failures...",
        "Found error in backend/main.py...",
        "Generating fix using LLM...",
        "Applying patch to codebase...",
        "Running regression tests...",
        "Verifying fix integrity...",
        "Pushing changes to branch...",
        "Waiting for build status...",
        "Build successful.",
        "Updating issue tracker..."
    ];

    // Return 1-2 random logs
    const numLogs = Math.floor(Math.random() * 2) + 1;
    const newLogs = [];
    for (let i = 0; i < numLogs; i++) {
        const msg = messages[Math.floor(Math.random() * messages.length)];
        newLogs.push({ message: `> ${msg}`, type: msg.includes("error") ? "error" : "info" });
    }
    return newLogs;
};

export default Dashboard;
