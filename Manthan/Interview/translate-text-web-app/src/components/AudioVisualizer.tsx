import React from 'react';

interface AudioVisualizerProps {
    isRecording: boolean;
}

export const AudioVisualizer: React.FC<AudioVisualizerProps> = ({ isRecording }) => {
    return (
        <div className="visualizer" style={{ opacity: isRecording ? 1 : 0.3 }}>
            {[...Array(5)].map((_, i) => (
                <div
                    key={i}
                    className="visualizer-bar"
                    style={{
                        height: isRecording ? '100%' : '20%',
                        animation: isRecording ? `bounce 0.8s infinite ease-in-out ${i * 0.1}s` : 'none',
                    }}
                />
            ))}
            <style>{`
                @keyframes bounce {
                    0%, 100% { height: 20%; opacity: 0.5; }
                    50% { height: 100%; opacity: 1; }
                }
            `}</style>
        </div>
    );
};
