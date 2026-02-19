import CodeDiffModal from './CodeDiffModal';
import { useState } from 'react';

const FixesAppliedTable = ({ fixes }) => {
    const [selectedDiff, setSelectedDiff] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const handleViewDiff = (diff) => {
        setSelectedDiff(diff);
        setIsModalOpen(true);
    }

    if (!fixes || fixes.length === 0) {
        return <div className="text-center p-4">No fixes applied yet.</div>;
    }

    return (
        <div className="card">
            <h2>Fixes Applied</h2>
            <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem' }}>
                    <thead>
                        <tr style={{ textAlign: 'left', borderBottom: '2px solid var(--border-color)' }}>
                            <th className="p-2">File Name</th>
                            <th className="p-2">Bug Type</th>
                            <th className="p-2">Status</th>
                            <th className="p-2">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {fixes.map((fix, index) => (
                            <tr key={index} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                <td className="p-2">{fix.file}</td>
                                <td className="p-2">
                                    <span className="badge" style={{ backgroundColor: '#eff6ff', color: '#1d4ed8' }}>
                                        {fix.bugType}
                                    </span>
                                </td>
                                <td className="p-2">
                                    {fix.status === 'Fixed' ? (
                                        <span className="badge badge-success">✓ Fixed</span>
                                    ) : (
                                        <span className="badge badge-fail">✗ Failed</span>
                                    )}
                                </td>
                                <td className="p-2">
                                    {fix.codeDiff && (
                                        <button
                                            className="btn-primary"
                                            style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem' }}
                                            onClick={() => handleViewDiff(fix.codeDiff)}
                                        >
                                            View Diff
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <CodeDiffModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                codeDiff={selectedDiff}
            />
        </div>
    );
};

export default FixesAppliedTable;
