import React, { useState, useCallback, useEffect, useRef } from 'react';
import type { Book } from './types';
import { searchBooks, getBooksBySubject } from './services/openLibraryService';
import { SearchBar } from './components/SearchBar';
import { BookCard } from './components/BookCard';
import { BookDetailModal } from './components/BookDetailModal';
import { BookReaderModal } from './components/BookReaderModal';
import { Loader } from './components/Loader';
import { BookOpenIcon } from './components/icons/BookOpenIcon';
import { CategoryFilters } from './components/CategoryFilters';
import { Pagination } from './components/Pagination';
import { LanguageSelectionModal } from './components/LanguageSelectionModal';
import { locales, supportedLanguages, SupportedLang } from './i18n';
import { AdjustmentsHorizontalIcon } from './components/icons/AdjustmentsHorizontalIcon';
import { AddToHomeScreenIcon } from './components/icons/AddToHomeScreenIcon';

const PAGE_SIZE = 100;

const langCodes = supportedLanguages.map(l => l.code);

const getInitialLang = (): SupportedLang => {
  const savedLang = localStorage.getItem('textu_lang');
  if (savedLang && (langCodes as readonly string[]).includes(savedLang)) {
    return savedLang as SupportedLang;
  }
  return 'en';
};


export default function App() {
  const [books, setBooks] = useState<Book[]>([]);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [readingBook, setReadingBook] = useState<Book | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  
  const [lang, setLang] = useState<SupportedLang>(getInitialLang);
  const [t, setT] = useState(locales[lang]);
  const [isLangModalOpen, setIsLangModalOpen] = useState(false);
  const [showCategories, setShowCategories] = useState(true);

  // PWA Install state
  const [installPrompt, setInstallPrompt] = useState<Event | null>(null);

  // Search and Category state
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeCategory, setActiveCategory] = useState<string>('bestseller');

  // Pagination state
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(0);
  
  // Category Slider state
  const categoriesContainerRef = useRef<HTMLDivElement>(null);

  const categories = React.useMemo(() => [
    { key: 'bestseller', label: t.categoryTrending },
    { key: 'science_fiction', label: t.categorySciFi },
    { key: 'fantasy', label: t.categoryFantasy },
    { key: 'mystery', label: t.categoryMystery },
    { key: 'romance', label: t.categoryRomance },
    { key: 'thriller', label: t.categoryThriller },
    { key: 'history', label: t.categoryHistory },
    { key: 'classic_literature', label: t.categoryClassics },
    { key: 'children', label: t.categoryChildren },
    { key: 'biography', label: t.categoryBiography },
    { key: 'poetry', label: t.categoryPoetry },
    { key: 'cookbooks', label: t.categoryCookbooks },
    { key: 'engineering', label: t.categoryEngineering },
    { key: 'mathematics', label: t.categoryMathematics },
    { key: 'science', label: t.categoryScience },
    { key: 'art', label: t.categoryArt },
    { key: 'philosophy', label: t.categoryPhilosophy },
    { key: 'psychology', label: t.categoryPsychology },
    { key: 'business', label: t.categoryBusiness },
  ], [t]);
  
  useEffect(() => {
    localStorage.setItem('textu_lang', lang);
    setT(locales[lang]);
  }, [lang]);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);
  
  useEffect(() => {
    const fetchBooks = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const results = searchQuery
          ? await searchBooks(searchQuery, currentPage)
          : await getBooksBySubject(activeCategory, currentPage);
        
        setBooks(results.books);
        setTotalPages(Math.ceil(results.total / PAGE_SIZE));
      } catch (err) {
        console.error("Failed to fetch data:", err);
        setError(t.errorFetch);
        setBooks([]);
        setTotalPages(0);
      } finally {
        setIsLoading(false);
      }
    };

    fetchBooks();
  }, [searchQuery, activeCategory, currentPage, t.errorFetch]);


  const handleSearch = useCallback((query: string) => {
    if (!query.trim()) return;
    setSearchQuery(query);
    setActiveCategory(''); // Invalidate category when searching
    setCurrentPage(1);
  }, []);

  const handleSelectCategory = (categoryKey: string, event: React.MouseEvent<HTMLButtonElement>) => {
    setSearchQuery(''); // Invalidate search when selecting a category
    setActiveCategory(categoryKey);
    setCurrentPage(1);
    
    // Scroll the selected category to the center
    const button = event.currentTarget;
    const container = categoriesContainerRef.current;
    if (button && container) {
      const containerWidth = container.offsetWidth;
      const buttonWidth = button.offsetWidth;
      const buttonLeft = button.offsetLeft;
      
      const scrollTo = buttonLeft - (containerWidth / 2) + (buttonWidth / 2);

      container.scrollTo({
        left: scrollTo,
        behavior: 'smooth',
      });
    }
  };
  
  const handlePageChange = (newPage: number) => {
    if (newPage > 0 && newPage <= totalPages) {
      setCurrentPage(newPage);
      window.scrollTo(0, 0); // Scroll to top on page change
    }
  };

  const handleInstallClick = () => {
    if (!installPrompt) return;
    (installPrompt as any).prompt();
    (installPrompt as any).userChoice.then(() => {
        setInstallPrompt(null);
    });
  };

  const handleSelectBook = (book: Book) => setSelectedBook(book);
  const handleCloseModal = () => setSelectedBook(null);
  const handleReadBook = (book: Book) => {
    setReadingBook(book);
    setSelectedBook(null);
  };
  const handleCloseReader = () => setReadingBook(null);

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex justify-center items-center mt-20">
          <Loader />
        </div>
      );
    }

    if (error) {
      return <p className="text-center text-red-400 mt-20">{error}</p>;
    }
    
    if (books.length === 0 && searchQuery) {
      return (
        <div className="text-center mt-20 text-gray-400">
          <BookOpenIcon className="mx-auto h-16 w-16" />
          <p className="mt-2 text-lg">
            {t.noResults}
          </p>
        </div>
      );
    }
    
    if (books.length === 0 && !searchQuery) {
        // Initial state before any results are loaded for categories
        return null;
    }

    return (
      <>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
          {books.map((book) => (
            <BookCard key={`${book.key}-${book.title}`} book={book} onSelect={handleSelectBook} t={t} />
          ))}
        </div>
        {totalPages > 1 && (
            <Pagination 
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
                t={t}
            />
        )}
      </>
    );
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans flex flex-col">
      <header className="bg-gray-800/50 backdrop-blur-sm sticky top-0 z-20 shadow-lg w-full">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <SearchBar onSearch={handleSearch} isLoading={isLoading} t={t}>
                 <div className="flex items-center h-10 bg-gray-700 rounded-full text-sm font-semibold text-gray-200">
                    <button
                        type="button"
                        onClick={() => setIsLangModalOpen(true)}
                        className="px-4 h-full rounded-l-full hover:bg-gray-600 transition-colors focus:outline-none"
                        aria-haspopup="true"
                        aria-label="Select language"
                    >
                        {lang.toUpperCase()}
                    </button>
                    <div className="w-px h-5 bg-gray-600"></div>
                    <button
                        type="button"
                        onClick={() => setShowCategories(!showCategories)}
                        className={`px-3 h-full hover:bg-gray-600 transition-colors focus:outline-none ${!installPrompt ? 'rounded-r-full' : ''}`}
                        aria-label={t.toggleCategories}
                        title={t.toggleCategories}
                    >
                        <AdjustmentsHorizontalIcon className="w-5 h-5 text-gray-300"/>
                    </button>
                    {installPrompt && (
                        <>
                            <div className="w-px h-5 bg-gray-600"></div>
                            <button
                                type="button"
                                onClick={handleInstallClick}
                                className="px-3 h-full rounded-r-full hover:bg-gray-600 transition-colors focus:outline-none"
                                aria-label={t.addToHomeScreen}
                                title={t.addToHomeScreen}
                            >
                                <AddToHomeScreenIcon className="w-5 h-5 text-gray-300"/>
                            </button>
                        </>
                    )}
                </div>
            </SearchBar>
             {showCategories && (
              <div className="relative mt-4">
                <div
                  ref={categoriesContainerRef}
                  className="overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]"
                >
                  <CategoryFilters 
                    categories={categories}
                    selectedCategory={activeCategory}
                    onSelectCategory={handleSelectCategory}
                  />
                </div>
              </div>
            )}
        </div>
      </header>
      
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-grow">
        {renderContent()}
      </main>

      <footer className="text-center py-6 text-gray-500 text-sm">
        <p>&copy; {new Date().getFullYear()} teXtu.com. {t.footerRights}</p>
        <p className="mt-1">
          {t.footerBuiltBy}{' '}
          <a 
            href="https://netdigitaltech.com" 
            target="_blank" 
            rel="noopener noreferrer" 
            className="text-indigo-400 hover:text-indigo-300 transition-colors"
          >
            NetDigitalTech.com
          </a>{' '}
          {t.footerWith} <span className="text-pink-500">♥</span>
        </p>
      </footer>

      {selectedBook && (
        <BookDetailModal book={selectedBook} onClose={handleCloseModal} onRead={handleReadBook} t={t} />
      )}

      {readingBook && (
        <BookReaderModal book={readingBook} onClose={handleCloseReader} t={t} />
      )}

      <LanguageSelectionModal
        isOpen={isLangModalOpen}
        onClose={() => setIsLangModalOpen(false)}
        onLangChange={setLang}
        currentLang={lang}
      />
    </div>
  );
}