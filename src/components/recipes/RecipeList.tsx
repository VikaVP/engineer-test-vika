'use client';

import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Pagination from '@mui/material/Pagination';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogActions from '@mui/material/DialogActions';
import IconButton from '@mui/material/IconButton';
import DeleteIcon from '@mui/icons-material/Delete';
import CircularProgress from '@mui/material/CircularProgress';

import type { TRecipeDocument } from '@/lib/schemas/recipe';
import { difficultyColorMap } from './shared';

type RecipeListProps = {
  recipes: TRecipeDocument[];
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onRecipeSelect: (recipe: TRecipeDocument) => void;
  onDelete: (recipe: TRecipeDocument) => void;
};

export function RecipeList({
  recipes,
  page,
  totalPages,
  onPageChange,
  onRecipeSelect,
  onDelete,
}: RecipeListProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [recipeToDelete, setRecipeToDelete] = useState<TRecipeDocument | null>(null);

  if (recipes.length === 0) {
    return (
      <Alert severity="info">
        No recipes match the current search and filter combination.
      </Alert>
    );
  }

  return (
    <>
      <Stack
        spacing={2}
        sx={{
          maxHeight: '65vh',
          overflowY: 'auto',
          pr: 1,
          py: 0.5,
        }}
      >
        {recipes.map((recipe) => {
          const totalTime = recipe.prepMin + recipe.cookMin;

          return (
            <Box
              key={String(recipe._id)}
              onClick={() => onRecipeSelect(recipe)}
              sx={{
                p: 2.5,
                borderRadius: 3,
                border: '1px solid',
                borderColor: 'grey.200',
                bgcolor: '#fff',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                display: 'flex',
                flexDirection: 'column',
                gap: 1.5,

                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: '0 10px 24px rgba(0,0,0,0.08)',
                  borderColor: 'primary.main',
                },
              }}
            >
              {/* HEADER */}
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 2,
                }}
              >
                <Typography variant="h6" sx={{ fontWeight: 600, color: '#111' }}>
                  {recipe.title}
                </Typography>

                <Stack direction="row" spacing={1} alignItems="center">
                  <Chip
                    label={recipe.difficulty}
                    color={difficultyColorMap[recipe.difficulty]}
                    size="small"
                  />

                  <Button
                    size="small"
                    color="error"
                    onClick={(e) => {
                      e.stopPropagation();
                      setRecipeToDelete(recipe);
                    }}
                  >
                    Delete
                  </Button>
                </Stack>
              </Box>

              {/* TIME */}
              <Typography sx={{ fontSize: 13, color: '#666' }}>
                ⏱ {totalTime} min • {recipe.prepMin} prep • {recipe.cookMin} cook
              </Typography>

              {/* TAGS */}
              {recipe.tags.length > 0 && (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
                  {recipe.tags.map((tag) => (
                    <Box
                      key={tag}
                      sx={{
                        px: 1.2,
                        py: 0.3,
                        fontSize: 12,
                        borderRadius: 1,
                        bgcolor: '#f5f5f5',
                        border: '1px solid #e0e0e0',
                      }}
                    >
                      {tag}
                    </Box>
                  ))}
                </Box>
              )}
            </Box>
          );
        })}
      </Stack>

      {/* PAGINATION */}
      {totalPages > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
          <Pagination
            page={page}
            count={totalPages}
            color="primary"
            onChange={(_, value) => onPageChange(value)}
          />
        </Box>
      )}

      {/* DELETE CONFIRMATION */}
      <Dialog
        open={!!recipeToDelete}
        onClose={() => setRecipeToDelete(null)}
        PaperProps={{
          sx: { borderRadius: 3, p: 1 },
        }}
      >
        <DialogTitle sx={{ fontWeight: 600 }}>
          Delete Recipe
        </DialogTitle>

        <Box sx={{ px: 3, pb: 1 }}>
          <Typography>
            Are you sure you want to delete{' '}
            <strong>{recipeToDelete?.title}</strong>?
          </Typography>
        </Box>

        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button 
            onClick={() => setRecipeToDelete(null)}
            disabled={isDeleting}>
            Cancel
          </Button>

          <Button
            color="error"
            variant="contained"
            onClick={async () => {
              if (!recipeToDelete) return;
            
              try {
                setIsDeleting(true);
                await onDelete(recipeToDelete); // wait for API
                setRecipeToDelete(null);        // close modal AFTER success
              } finally {
                setIsDeleting(false);
              }
            }}
          >
            {isDeleting ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              'Delete'
            )}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}