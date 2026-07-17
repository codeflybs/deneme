import { create } from 'zustand';

export const useSearchStore = create((set) => ({
  query: '',
  results: [],
  isOpen: false,
  isLoading: false,
  recentSearches: [],

  setQuery: (query) => set({ query }),
  setResults: (results) => set({ results }),
  setIsOpen: (isOpen) => set({ isOpen }),
  setIsLoading: (isLoading) => set({ isLoading }),

  addRecentSearch: (term) => {
    set((state) => {
      const filtered = state.recentSearches.filter((s) => s !== term);
      return { recentSearches: [term, ...filtered].slice(0, 5) };
    });
  },

  clearRecentSearches: () => set({ recentSearches: [] }),
}));
