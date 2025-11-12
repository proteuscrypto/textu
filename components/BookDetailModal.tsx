import React, { useState, useEffect, useMemo } from 'react';
import type { Book } from '../types';
import { getCoverUrl, getBookDetails } from '../services/openLibraryService';
import { CloseIcon } from './icons/CloseIcon';
import { Loader } from './Loader';
import type { Locale } from '../i18n';

interface BookDetailModalProps {
  book: Book;
  onClose: () => void;
  onRead: (book: Book) => void;
  t: Locale;
}

const StarRating: React.FC<{ rating: number }> = ({ rating }) => {
    const fullStars = Math.floor(rating);
    const halfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (halfStar ? 1 : 0);

    return (
        <div className="flex items-center text-yellow-400">
            {[...Array(fullStars)].map((_, i) => <Star key={`full-${i}`} filled />)}
            {halfStar && <Star key="half" half />}
            {[...Array(emptyStars)].map((_, i) => <Star key={`empty-${i}`} />)}
        </div>
    );
};

const Star: React.FC<{ filled?: boolean, half?: boolean }> = ({ filled, half }) => {
    const path = filled 
        ? "M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"
        : half 
            ? "M12 15.4V6.1l1.71 4.04 4.38.38-3.32 2.88 1 4.28L12 15.4z"
            : "M22 9.24l-7.19-.62L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27 18.18 21l-1.63-7.03L22 9.24zM12 15.4l-3.76 2.27 1-4.28-3.32-2.88 4.38-.38L12 6.1l1.71 4.04 4.38.38-3.32 2.88 1 4.28L12 15.4z";
    return (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
            <path d={path} />
        </svg>
    );
};

export const BookDetailModal: React.FC<BookDetailModalProps> = ({ book, onClose, onRead, t }) => {
  const [details, setDetails] = useState<{ description: string; subjects: string[] }>({ description: '', subjects: [] });
  const [isLoadingDetails, setIsLoadingDetails] = useState<boolean>(true);
  
  const descriptionMessages = useMemo(() => ({
      noDesc: t.descNotAvailable,
      noDescEdition: t.descNotAvailableEdition,
      fail: t.descFail
  }), [t]);

  useEffect(() => {
    const fetchDetails = async () => {
      setIsLoadingDetails(true);
      try {
        const fetchedDetails = await getBookDetails(book.key);
        
        if (fetchedDetails.description === 'No description available.') {
            fetchedDetails.description = descriptionMessages.noDesc;
        } else if (fetchedDetails.description === 'No description available for this edition.') {
            fetchedDetails.description = descriptionMessages.noDescEdition;
        } else if (fetchedDetails.description === 'Could not load description at this time.') {
             fetchedDetails.description = descriptionMessages.fail;
        }
        setDetails(fetchedDetails);
      } catch (err) {
         setDetails({ description: descriptionMessages.fail, subjects: [] });
      } finally {
        setIsLoadingDetails(false);
      }
    };

    fetchDetails();
  }, [book.key, descriptionMessages]);

  const coverUrl = getCoverUrl(book.cover_i, 'L');
  const isReadable = book.ia && book.ia.length > 0;

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-center z-50 p-4 transition-opacity duration-300"
      onClick={onClose}
    >
      <div 
        className="relative bg-gray-800 rounded-lg shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col md:flex-row overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <button 
          onClick={onClose} 
          className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors z-10"
          aria-label={t.close}
        >
          <CloseIcon className="w-8 h-8" />
        </button>
        
        <div className="w-full md:w-1/3 flex-shrink-0 bg-gray-900">
          <img src={coverUrl} alt={`Cover of ${book.title}`} className="w-full h-full object-contain" />
        </div>

        <div className="w-full md:w-2/3 p-6 sm:p-8 flex flex-col overflow-y-auto">
          <h2 className="text-3xl font-bold text-white mb-2">{book.title}</h2>
          <p className="text-lg text-gray-400 mb-2">{t.by} {book.author_name ? book.author_name.join(', ') : t.unknownAuthor}</p>
          {book.first_publish_year && (
            <p className="text-sm text-gray-500 mb-4">
              {t.publishedIn} {book.first_publish_year}
            </p>
          )}
          
          {book.ratings_average != null && (
            <div className="flex items-center gap-2 mb-4">
              <StarRating rating={book.ratings_average} />
              <span className="text-gray-400 text-sm font-medium">
                {book.ratings_average.toFixed(1)} / 5
              </span>
            </div>
          )}
          
          <div className="text-gray-300 flex-grow mb-6 border-t border-gray-700 pt-6">
            <h4 className="font-semibold text-gray-200 mb-2">{t.description}</h4>
            {isLoadingDetails ? (
              <div className="flex justify-start items-center h-12">
                <Loader />
              </div>
            ) : (
              <p className="prose prose-invert prose-p:text-gray-300 max-w-none">{details.description}</p>
            )}
          </div>
          
          {details.subjects.length > 0 && (
            <div className="mb-6">
                <h4 className="font-semibold text-gray-200 mb-3">{t.subjects}</h4>
                <div className="flex flex-wrap gap-2">
                    {(details.subjects).map((subject) => (
                        <span key={subject} className="bg-gray-700 text-gray-300 text-xs font-medium px-2.5 py-1 rounded-full">
                            {subject}
                        </span>
                    ))}
                </div>
            </div>
          )}
          
          {isReadable && (
            <button
              onClick={() => onRead(book)}
              className="mt-auto w-full text-center bg-indigo-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-indigo-500 transition-colors duration-300"
            >
              {t.readNow}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};