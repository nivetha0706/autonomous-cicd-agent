
import React, { useEffect, useRef, useState } from 'react';
import '../index.css';

const LiveTerminal = ({ logs = [] }) => {
    const terminalRef = useRef(null);

    // Auto-scroll to bottom of logs
    useEffect(() => {
        if (terminalRef.current) {
            terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
        }
    }, [logs]);

    return (
        <div className="terminal-window card">
            <div className="terminal-header">
                <div className="terminal-dot red"></div>
                <div className="terminal-dot yellow"></div>
                <div className="terminal-dot green"></div>
                <span className="terminal-title">agent-execution-logs</span>
            </div>
            <div className="terminal-body" ref={terminalRef}>
                {logs.length === 0 ? (
                    <div className="terminal-line text-muted">Waiting for agent execution...</div>
                ) : (
                    logs.map((log, index) => (
                        <div key={index} className="terminal-line">
                            <span className="terminal-prompt">$</span>
                            <span className={log.type === 'error' ? 'text-danger' : 'text-success'}>
                                {log.message}
                            </span>
                        </div>
                    ))
                )}
                <div className="terminal-cursor">_</div>
            </div>
        </div>
    );
};

export default LiveTerminal;
