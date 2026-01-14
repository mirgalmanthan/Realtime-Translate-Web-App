import React from 'react';

interface TranslationBoxProps {
    text: string;
}

export const TranslationBox: React.FC<TranslationBoxProps> = ({ text }) => {
    return (
        <div className="glass-panel text-box-container translation-box">
            <h3 className="box-label">Translation</h3>
            <div className="box-content">
                <p className="box-text translation-text">
                    {text || "Waiting for translation..."}
                </p>
            </div>
        </div>
    );
};
