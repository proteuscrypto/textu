import React from 'react';
import type { Book } from '../types';
import { getCoverUrl } from '../services/openLibraryService';
import type { Locale } from '../i18n';

interface BookCardProps {
  book: Book;
  onSelect: (book: Book) => void;
  t: Locale;
}

export const BookCard: React.FC<BookCardProps> = ({ book, onSelect, t }) => {
  const coverUrl = getCoverUrl(book.cover_i, 'M');
  const author = book.author_name ? book.author_name.join(', ') : t.unknownAuthor;

  return (
    <div 
      className="bg-gray-800 rounded-lg overflow-hidden shadow-lg hover:shadow-indigo-500/30 transform hover:-translate-y-1 transition-all duration-300 cursor-pointer group"
      onClick={() => onSelect(book)}
    >
      <div className="aspect-[2/3] w-full overflow-hidden">
        <img 
          src={coverUrl} 
          alt={`Cover of ${book.title}`} 
          className="w-full h-full object-cover"
          loading="lazy"
        />
      </div>
      <div className="p-4">
        <h3 className="font-bold text-md text-gray-100 truncate group-hover:text-indigo-400 transition-colors" title={book.title}>{book.title}</h3>
        <p className="text-sm text-gray-400 truncate" title={author}>{author}</p>
      </div>
    </div>
  );
};