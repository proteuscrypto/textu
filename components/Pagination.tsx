import React from 'react';
import type { Locale } from '../i18n';

interface PaginationProps {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
    t: Locale;
}

export const Pagination: React.FC<PaginationProps> = ({ currentPage, totalPages, onPageChange, t }) => {
    const isFirstPage = currentPage === 1;
    const isLastPage = currentPage === totalPages;
    
    return (
        <div className="flex items-center justify-center mt-12 space-x-4">
            <button
                onClick={() => onPageChange(currentPage - 1)}
                disabled={isFirstPage}
                className="px-5 py-2 text-sm font-semibold bg-gray-700 text-gray-200 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-600 transition-colors"
            >
                {t.previous}
            </button>
            <span className="text-gray-400">
                {t.page} {currentPage} {t.of} {totalPages}
            </span>
            <button
                onClick={() => onPageChange(currentPage + 1)}
                disabled={isLastPage}
                className="px-5 py-2 text-sm font-semibold bg-gray-700 text-gray-200 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-600 transition-colors"
            >
                {t.next}
            </button>
        </div>
    );
};