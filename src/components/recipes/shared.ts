import type { TRecipeDocument } from '@/lib/schemas/recipe';

export type DifficultyFilter = '' | 'easy' | 'medium' | 'hard';

export type RecipeListResponse = {
  items: TRecipeDocument[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  availableTags: string[];
};

export const PAGE_SIZE = 12;

export const difficultyColorMap = {
  easy: 'success',
  medium: 'warning',
  hard: 'error',
} as const;
