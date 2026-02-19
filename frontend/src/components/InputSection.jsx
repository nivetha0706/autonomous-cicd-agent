import React, { useState } from 'react';
import '../index.css';

const InputSection = ({ onRun, loading }) => {
  const [repoUrl, setRepoUrl] = useState('');
  const [teamName, setTeamName] = useState('');
  const [leaderName, setLeaderName] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!repoUrl || !teamName || !leaderName) {
      setError('All fields are required.');
      return;
    }

    let finalUrl = repoUrl.trim();

    // Auto-fix URL if user just enters "username/repo"
    if (!finalUrl.startsWith('http')) {
      // If it doesn't look like a URL (no dot), assume it's user/repo
      if (!finalUrl.includes('github.com')) {
        finalUrl = `https://github.com/${finalUrl}`;
      } else {
        finalUrl = `https://${finalUrl}`;
      }
    }

    // Basic validation
    if (!finalUrl.includes('github.com')) {
      setError('Please enter a valid GitHub repository URL.');
      return;
    }

    setError('');
    onRun({ repoUrl: finalUrl, teamName, leaderName });
  };

  return (
    <div className="card">
      <h2>Project Setup</h2>
      <form onSubmit={handleSubmit}>
        <div className="input-group">
          <label className="input-label">GitHub Repository URL</label>
          <input
            type="text"
            className="input-field"
            value={repoUrl}
            onChange={(e) => setRepoUrl(e.target.value)}
            placeholder="https://github.com/username/repo"
            disabled={loading}
          />
        </div>
        <div className="grid-cols-2">
          <div className="input-group">
            <label className="input-label">Team Name</label>
            <input
              type="text"
              className="input-field"
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              placeholder="e.g. CodeWarriors"
              disabled={loading}
            />
          </div>
          <div className="input-group">
            <label className="input-label">Team Leader Name</label>
            <input
              type="text"
              className="input-field"
              value={leaderName}
              onChange={(e) => setLeaderName(e.target.value)}
              placeholder="e.g. Jane Doe"
              disabled={loading}
            />
          </div>
        </div>

        {error && <p style={{ color: 'var(--danger)', marginBottom: '1rem' }}>{error}</p>}

        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? (
            <>
              <span className="loading-spinner"></span> Running Agent...
            </>
          ) : (
            'Run Agent'
          )}
        </button>
      </form>
    </div>
  );
};

export default InputSection;
