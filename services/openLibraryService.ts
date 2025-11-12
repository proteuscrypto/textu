import type { Book, BookSearchResult, WorkDetails, SubjectResult } from '../types';

const API_BASE_URL = 'https://openlibrary.org';
const PAGE_SIZE = 100;

interface BookCollection {
  books: Book[];
  total: number;
}

export const searchBooks = async (query: string, page: number = 1): Promise<BookCollection> => {
  if (!query) return { books: [], total: 0 };
  try {
    const offset = (page - 1) * PAGE_SIZE;
    const fields = 'key,title,author_name,first_publish_year,cover_i,ia,has_fulltext,publisher,language,number_of_pages_median,ratings_average,subject,publish_date';
    const response = await fetch(`${API_BASE_URL}/search.json?q=${encodeURIComponent(query)}&fields=${fields}&limit=${PAGE_SIZE}&offset=${offset}`);
    if (!response.ok) {
      throw new Error('Network response was not ok');
    }
    const data: BookSearchResult = await response.json();
    return { books: data.docs, total: data.numFound };
  } catch (error) {
    console.error("Failed to fetch books:", error);
    throw error;
  }
};

export const getBooksBySubject = async (subject: string, page: number = 1): Promise<BookCollection> => {
  try {
    const offset = (page - 1) * PAGE_SIZE;
    const response = await fetch(`${API_BASE_URL}/subjects/${encodeURIComponent(subject)}.json?limit=${PAGE_SIZE}&offset=${offset}`);
    if (!response.ok) {
      throw new Error('Network response was not ok');
    }
    const data: SubjectResult = await response.json();
    const books = data.works.map(work => ({
      key: work.key,
      title: work.title,
      author_name: work.authors.map(author => author.name),
      first_publish_year: work.first_publish_year,
      cover_i: work.cover_id,
      ia: work.ia ? [work.ia] : [],
      has_fulltext: work.has_fulltext,
    }));
    return { books, total: data.work_count };
  } catch (error) {
    console.error(`Failed to fetch books for subject "${subject}":`, error);
    throw error;
  }
};

interface BookDetails {
    description: string;
    subjects: string[];
}

export const getBookDetails = async (workId: string): Promise<BookDetails> => {
  const details: BookDetails = {
      description: 'No description available.',
      subjects: []
  };

  if (!workId) return details;

  try {
    const response = await fetch(`${API_BASE_URL}${workId}.json`);
    if (!response.ok) {
        throw new Error('Network response was not ok');
    }
    const data: WorkDetails = await response.json();
    
    if (typeof data.description === 'string') {
        details.description = data.description.split(/\n/)[0];
    } else if (typeof data.description === 'object' && data.description.value) {
        details.description = data.description.value.split(/\n/)[0];
    } else {
        details.description = 'No description available for this edition.';
    }

    if (data.subjects && Array.isArray(data.subjects)) {
        details.subjects = data.subjects.slice(0, 8); // Limit to 8 subjects
    }
    
    return details;
  } catch (error) {
    console.error("Failed to fetch book details:", error);
    details.description = 'Could not load description at this time.';
    return details;
  }
}

export const getCoverUrl = (coverId?: number, size: 'S' | 'M' | 'L' = 'M'): string => {
  if (coverId) {
    return `https://covers.openlibrary.org/b/id/${coverId}-${size}.jpg`;
  }
  return `https://fakeimg.pl/400x600/2d3748/909090?text=No+Cover`;
}

export const getEmbedUrl = (ia?: string[]): string | null => {
    if (ia && ia.length > 0) {
        return `https://archive.org/stream/${ia[0]}?ui=embed`;
    }
    return null;
}