import React, { useEffect, useRef } from 'react';
import { supportedLanguages, SupportedLang, locales } from '../i18n';
import { CloseIcon } from './icons/CloseIcon';

interface LanguageSelectionModalProps {
    isOpen: boolean;
    onClose: () => void;
    onLangChange: (lang: SupportedLang) => void;
    currentLang: SupportedLang;
}

export const LanguageSelectionModal: React.FC<LanguageSelectionModalProps> = ({ isOpen, onClose, onLangChange, currentLang }) => {
    const modalRef = useRef<HTMLDivElement>(null);
    const t = locales[currentLang]; // Use current lang for the title

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };

        if (isOpen) {
            window.addEventListener('keydown', handleKeyDown);
        }

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen, onClose]);

    const handleSelect = (langCode: SupportedLang) => {
        onLangChange(langCode);
        onClose();
    };
    
    if (!isOpen) {
        return null;
    }

    return (
        <div 
            className="fixed inset-0 bg-black/70 backdrop-blur-sm flex justify-center items-center z-50 p-4"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-labelledby="lang-modal-title"
        >
            <div 
                ref={modalRef}
                className="bg-gray-800 rounded-xl shadow-2xl w-full max-w-lg border border-gray-700"
                onClick={(e) => e.stopPropagation()}
            >
                <header className="flex items-center justify-between p-4 border-b border-gray-700">
                    <h2 id="lang-modal-title" className="text-lg font-semibold text-gray-100">{t.selectLanguage}</h2>
                    <button 
                        onClick={onClose} 
                        className="text-gray-400 hover:text-white transition-colors"
                        aria-label={t.close}
                    >
                        <CloseIcon className="w-6 h-6" />
                    </button>
                </header>
                <div className="p-2 max-h-[60vh] overflow-y-auto">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-2">
                        {supportedLanguages.map((lang) => (
                            <button
                                key={lang.code}
                                onClick={() => handleSelect(lang.code)}
                                className={`w-full flex items-center gap-4 text-left px-4 py-3 text-sm rounded-lg transition-colors duration-150 ${
                                    currentLang === lang.code
                                        ? 'bg-indigo-600 text-white font-semibold'
                                        : 'text-gray-200 hover:bg-gray-700'
                                }`}
                            >
                                <span className="text-2xl">{lang.flag}</span>
                                <span>{lang.name}</span>
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};
