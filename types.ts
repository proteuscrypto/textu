export interface Book {
  key: string;
  title: string;
  author_name?: string[];
  first_publish_year?: number;
  cover_i?: number;
  ia?: string[];
  has_fulltext: boolean;
  publisher?: string[];
  language?: string[];
  number_of_pages_median?: number;
  ratings_average?: number;
  subject?: string[];
  publish_date?: string[];
}

export interface BookSearchResult {
  numFound: number;
  start: number;
  numFoundExact: boolean;
  docs: Book[];
}

export interface WorkDetails {
  description?: string | { type: string; value: string };
  subjects?: string[];
}

// Types for Subject API (Trending Books)
interface Author {
  key: string;
  name: string;
}

interface Work {
  key: string;
  title: string;
  authors: Author[];
  first_publish_year?: number;
  cover_id?: number;
  ia?: string;
  has_fulltext: boolean;
}

export interface SubjectResult {
  key: string;
  name: string;
  work_count: number;
  works: Work[];
}