'use client';

import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { RecipeDetailDialog } from '@/components/recipes/RecipeDetailDialog';
import { RecipeFilters } from '@/components/recipes/RecipeFilters';
import { RecipeFormDialog } from '@/components/recipes/RecipeFormDialog';
import { RecipeList } from '@/components/recipes/RecipeList';
import {
  PAGE_SIZE,
  type DifficultyFilter,
  type RecipeListResponse,
} from '@/components/recipes/shared';
import { recipeKeys } from '@/lib/recipe-keys';
import type { RecipeTitleRecord } from '@/lib/recipe-form';
import type { TCreateRecipeInput, TRecipeDocument } from '@/lib/schemas/recipe';

async function fetchRecipes(filters: {
  search: string;
  tags: string[];
  difficulty: DifficultyFilter;
  page: number;
}): Promise<RecipeListResponse> {
  const params = new URLSearchParams({
    page: String(filters.page),
    pageSize: String(PAGE_SIZE),
  });

  if (filters.search.trim()) {
    params.set('search', filters.search.trim());
  }

  if (filters.difficulty) {
    params.set('difficulty', filters.difficulty);
  }

  for (const tag of filters.tags) {
    params.append('tags', tag);
  }

  const res = await fetch(`/api/recipes?${params.toString()}`);
  if (!res.ok) {
    throw new Error('Failed to load recipes');
  }

  return res.json() as Promise<RecipeListResponse>;
}

async function fetchRecipeTitles(): Promise<RecipeTitleRecord[]> {
  const res = await fetch('/api/recipes?mode=titles');
  if (!res.ok) {
    throw new Error('Failed to load recipe titles');
  }

  const data = (await res.json()) as { items: RecipeTitleRecord[] };
  return data.items;
}

function getApiErrorMessage(payload: unknown, fallback: string): string {
  if (
    payload &&
    typeof payload === 'object' &&
    'details' in payload &&
    Array.isArray(payload.details) &&
    payload.details.length > 0
  ) {
    const first = payload.details[0];
    if (first && typeof first === 'object' && 'message' in first && typeof first.message === 'string') {
      return first.message;
    }
  }

  if (payload && typeof payload === 'object' && 'error' in payload && typeof payload.error === 'string') {
    return payload.error;
  }

  return fallback;
}

async function createRecipe(data: TCreateRecipeInput): Promise<TRecipeDocument> {
  const res = await fetch('/api/recipes', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    const payload = (await res.json().catch(() => null)) as unknown;
    throw new Error(getApiErrorMessage(payload, 'Failed to create recipe'));
  }

  return res.json() as Promise<TRecipeDocument>;
}

async function updateRecipe(id: string, data: TCreateRecipeInput): Promise<TRecipeDocument> {
  const res = await fetch(`/api/recipes/${id}`, {
    method: 'PATCH',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    const payload = (await res.json().catch(() => null)) as unknown;
    throw new Error(getApiErrorMessage(payload, 'Failed to update recipe'));
  }

  return res.json() as Promise<TRecipeDocument>;
}

export default function HomePage() {
  const queryClient = useQueryClient();
  const [searchInput, setSearchInput] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [difficulty, setDifficulty] = useState<DifficultyFilter>('');
  const [page, setPage] = useState(1);
  const [selectedRecipe, setSelectedRecipe] = useState<TRecipeDocument | null>(null);
  const [editingRecipe, setEditingRecipe] = useState<TRecipeDocument | null>(null);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [isFormOpen, setIsFormOpen] = useState(false);

  const filters = useMemo(
    () => ({
      search: searchInput,
      tags: [...selectedTags].sort(),
      difficulty,
      page,
    }),
    [difficulty, page, searchInput, selectedTags]
  );

  const { data, isLoading, isFetching, error } = useQuery({
    queryKey: recipeKeys.list({
      search: filters.search,
      tags: filters.tags,
      difficulty: filters.difficulty,
      page: filters.page,
      pageSize: PAGE_SIZE,
    }),
    queryFn: () => fetchRecipes(filters),
    placeholderData: (previousData) => previousData,
  });

  const { data: recipeTitles = [] } = useQuery({
    queryKey: recipeKeys.titles(),
    queryFn: fetchRecipeTitles,
  });

  const createMutation = useMutation({
    mutationFn: createRecipe,
    onSuccess: async (recipe) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: recipeKeys.lists() }),
        queryClient.invalidateQueries({ queryKey: recipeKeys.titles() }),
      ]);
      setIsFormOpen(false);
      setEditingRecipe(null);
      setSelectedRecipe(recipe);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: TCreateRecipeInput }) => updateRecipe(id, data),
    onSuccess: async (recipe) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: recipeKeys.lists() }),
        queryClient.invalidateQueries({ queryKey: recipeKeys.titles() }),
      ]);
      setIsFormOpen(false);
      setEditingRecipe(null);
      setSelectedRecipe(recipe);
    },
  });

  async function deleteRecipe(id: string): Promise<void> {
    const res = await fetch(`/api/recipes/${id}`, {
      method: 'DELETE',
    });
  
    if (!res.ok) {
      const payload = await res.json().catch(() => null);
      throw new Error(getApiErrorMessage(payload, 'Failed to delete recipe'));
    }
  }

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteRecipe(id),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: recipeKeys.lists() }),
        queryClient.invalidateQueries({ queryKey: recipeKeys.titles() }),
      ]);
      setSelectedRecipe(null);
    },
  });

  const totalLabel =
    data?.total === undefined
      ? 'Loading recipes...'
      : `${data.total} recipe${data.total === 1 ? '' : 's'} found`;

  return (
    <Container
      maxWidth="lg"
      sx={{
        py: 6,
        minHeight: '100vh',
        background: 'white',
      }}
    >
      <Stack spacing={4}>
        {/* HEADER */}
        <Box>
          <Typography
            variant="h3"
            sx={{
              fontWeight: 700,
              letterSpacing: '-0.02em',
              mb: 1,
            }}
              >
            Recipes
          </Typography>
      
          <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 500 }}>
            Discover, create, and manage your favorite recipes. Filter by tags, difficulty, or search anything.
          </Typography>
        </Box>
      
        {/* ACTION BAR */}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 2,
            flexWrap: 'wrap',
          }}
        >
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {totalLabel}
          </Typography>
      
          <Button
            variant="contained"
            sx={{
              borderRadius: 2,
              px: 3,
              fontWeight: 600,
              boxShadow: '0 6px 16px rgba(0,0,0,0.1)',
            }}
            onClick={() => {
              setFormMode('create');
              setSelectedRecipe(null);
              setEditingRecipe(null);
              setIsFormOpen(true);
            }}
          >
            + Create Recipe
          </Button>
        </Box>
      
        {/* FILTERS */}
        <Box
          sx={{
            p: 2.5,
            borderRadius: 3,
            bgcolor: '#fff',
            border: '1px solid',
            borderColor: 'grey.200',
          }}
        >
          <RecipeFilters
            searchInput={searchInput}
            selectedTags={selectedTags}
            availableTags={data?.availableTags ?? []}
            difficulty={difficulty}
            onSearchChange={(value) => {
              setSearchInput(value);
              setPage(1);
            }}
            onTagsChange={(value) => {
              setSelectedTags(value);
              setPage(1);
            }}
            onDifficultyChange={(value) => {
              setDifficulty(value);
              setPage(1);
            }}
          />
        </Box>
      
        {/* LOADING */}
        {isLoading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
            <CircularProgress />
          </Box>
        )}
      
        {/* ERROR */}
        {error && (
          <Alert severity="error">
            {error instanceof Error ? error.message : 'Unable to load recipes'}
          </Alert>
        )}
      
        {/* LIST */}
        {!isLoading && !error && data && (
          <Box
            sx={{
              p: 2,
              borderRadius: 3,
              bgcolor: '#fff',
              border: '1px solid',
              borderColor: 'grey.200',
            }}
          >
            {isFetching && (
              <Box sx={{ display: 'flex', justifyContent: 'center', mb: 1 }}>
                <CircularProgress size={18} />
              </Box>
            )}
      
            <RecipeList
              recipes={data.items}
              page={data.page}
              totalPages={data.totalPages}
              onPageChange={setPage}
              onRecipeSelect={setSelectedRecipe}
              onDelete={async (recipe) => {
                await deleteMutation.mutateAsync(String(recipe._id));
              }}
            />
          </Box>
        )}
      </Stack>
      
      {/* DIALOGS */}
      <RecipeDetailDialog
        recipe={selectedRecipe}
        onClose={() => setSelectedRecipe(null)}
        onEdit={(recipe) => {
          setSelectedRecipe(null);
          setEditingRecipe(recipe);
          setFormMode('edit');
          setIsFormOpen(true);
        }}
      />
      
      <RecipeFormDialog
        open={isFormOpen}
        mode={formMode}
        initialRecipe={formMode === 'edit' ? editingRecipe : null}
        existingRecipes={recipeTitles}
        submitError={
          formMode === 'create'
            ? createMutation.error instanceof Error
              ? createMutation.error.message
              : null
            : updateMutation.error instanceof Error
              ? updateMutation.error.message
              : null
        }
        isSubmitting={createMutation.isPending || updateMutation.isPending}
        onClose={() => {
          if (!createMutation.isPending && !updateMutation.isPending) {
            setIsFormOpen(false);
            setEditingRecipe(null);
          }
        }}
        onSubmit={async (values) => {
          if (formMode === 'create') {
            await createMutation.mutateAsync(values);
            return;
          }
      
          if (!editingRecipe) {
            throw new Error('No recipe selected for editing');
          }
      
          await updateMutation.mutateAsync({
            id: String(editingRecipe._id),
            data: values,
          });
        }}
      />
    </Container>
  );
}
