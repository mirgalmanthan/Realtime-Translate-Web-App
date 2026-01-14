import React from 'react';

interface TranscriptionBoxProps {
    text: string;
    isPartial: boolean;
}

export const TranscriptionBox: React.FC<TranscriptionBoxProps> = ({ text, isPartial }) => {
    return (
        <div className="glass-panel text-box-container">
            <h3 className="box-label">You Said</h3>
            <div className="box-content">
                <p className={`box-text ${isPartial ? 'partial' : 'final'}`}>
                    {text || "Start speaking..."}
                </p>
            </div>
        </div>
    );
};
