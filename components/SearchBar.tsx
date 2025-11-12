import React, { useState } from 'react';
import { SearchIcon } from './icons/SearchIcon';
import type { Locale } from '../i18n';

interface SearchBarProps {
  onSearch: (query: string) => void;
  isLoading: boolean;
  t: Locale;
  children?: React.ReactNode;
}

export const SearchBar: React.FC<SearchBarProps> = ({ onSearch, isLoading, t, children }) => {
  const [query, setQuery] = useState('');

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSearch(query);
  };

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="relative">
        <div className="absolute left-0 top-0 h-full flex items-center pl-4">
            <SearchIcon className="w-6 h-6 text-gray-400" />
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.searchPlaceholder}
          className="w-full px-4 py-3 pl-12 pr-40 text-lg text-gray-200 bg-gray-700 border border-gray-600 rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-300"
          disabled={isLoading}
        />
        <div className="absolute right-0 top-0 h-full flex items-center pr-2">
            {children}
        </div>
      </div>
    </form>
  );
};