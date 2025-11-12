import React from 'react';

interface Category {
  key: string;
  label: string;
}

interface CategoryFiltersProps {
  categories: Category[];
  selectedCategory: string;
  onSelectCategory: (categoryKey: string, event: React.MouseEvent<HTMLButtonElement>) => void;
}

export const CategoryFilters: React.FC<CategoryFiltersProps> = ({ categories, selectedCategory, onSelectCategory }) => {
  return (
    <div className="flex items-center gap-2 sm:gap-3 py-2 flex-nowrap">
      {categories.map((category) => (
        <button
          key={category.key}
          onClick={(e) => onSelectCategory(category.key, e)}
          className={`px-4 py-2 text-sm font-semibold rounded-full transition-all duration-200 ease-in-out flex-shrink-0 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-indigo-500 ${
            selectedCategory === category.key
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20'
              : 'bg-gray-700 text-gray-300 hover:bg-gray-600 hover:text-white'
          }`}
        >
          {category.label}
        </button>
      ))}
    </div>
  );
};