import React from 'react';
import { ChevronDown } from 'lucide-react';

interface LanguageSelectorProps {
    label: string;
    selected: string;
    onSelect: (code: string) => void;
    options: { code: string; name: string }[];
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({ label, selected, onSelect, options }) => {
    return (
        <div className="selector-container">
            <span className="selector-label">{label}</span>
            <div className="select-wrapper">
                <select
                    value={selected}
                    onChange={(e) => onSelect(e.target.value)}
                    className="select-input"
                >
                    {options.map(opt => (
                        <option key={opt.code} value={opt.code}>{opt.name}</option>
                    ))}
                </select>
                <ChevronDown className="select-icon" size={20} />
            </div>
        </div>
    );
};
