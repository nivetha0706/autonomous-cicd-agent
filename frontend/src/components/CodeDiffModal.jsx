
import React, { useState } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import '../index.css';

const CodeDiffModal = ({ isOpen, onClose, codeDiff }) => {
    if (!isOpen || !codeDiff) return null;

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <div className="modal-header">
                    <h2>Time Travel Debugging: Code Fix</h2>
                    <button className="close-btn" onClick={onClose}>&times;</button>
                </div>
                <div className="diff-view">
                    <div className="diff-panel">
                        <h4 className="text-danger">Before (Buggy)</h4>
                        <SyntaxHighlighter language="javascript" style={vscDarkPlus} customStyle={{ fontSize: '0.85rem' }}>
                            {codeDiff.before || '// No code available'}
                        </SyntaxHighlighter>
                    </div>
                    <div className="diff-panel">
                        <h4 className="text-success">After (Fixed)</h4>
                        <SyntaxHighlighter language="javascript" style={vscDarkPlus} customStyle={{ fontSize: '0.85rem' }}>
                            {codeDiff.after || '// No code available'}
                        </SyntaxHighlighter>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CodeDiffModal;
