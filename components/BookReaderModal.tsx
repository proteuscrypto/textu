import React, { useEffect } from 'react';
import type { Book } from '../types';
import { getEmbedUrl } from '../services/openLibraryService';
import { CloseIcon } from './icons/CloseIcon';
import type { Locale } from '../i18n';

interface BookReaderModalProps {
  book: Book;
  onClose: () => void;
  t: Locale;
}

export const BookReaderModal: React.FC<BookReaderModalProps> = ({ book, onClose, t }) => {
  const embedUrl = getEmbedUrl(book.ia);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    document.body.style.overflow = 'hidden'; // Prevent background scrolling
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = 'auto';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  if (!embedUrl) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-90 flex flex-col justify-center items-center z-[100] p-4 text-white">
        <h2 className="text-2xl font-bold mb-4">{t.readerNotAvailableTitle}</h2>
        <p className="mb-8">{t.readerNotAvailableMessage}</p>
        <button
          onClick={onClose}
          className="bg-indigo-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-indigo-500 transition-colors"
        >
          {t.close}
        </button>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-80 backdrop-blur-sm flex flex-col z-[100] p-4 sm:p-6 md:p-8" aria-modal="true" role="dialog">
        <header className="flex items-center justify-between mb-4 flex-shrink-0">
            <div className="text-white text-lg font-bold truncate pr-4">
                <span className="font-normal text-gray-300">{t.reading}: </span>{book.title}
            </div>
             <button 
                onClick={onClose} 
                className="text-gray-300 hover:text-white transition-colors flex-shrink-0"
                aria-label={t.closeReader}
            >
                <CloseIcon className="w-8 h-8" />
            </button>
        </header>
        <main className="flex-grow bg-gray-900 rounded-lg overflow-hidden shadow-2xl">
            <iframe
                src={embedUrl}
                className="w-full h-full border-0"
                title={`Reader for ${book.title}`}
                allowFullScreen
            ></iframe>
        </main>
    </div>
  );
};