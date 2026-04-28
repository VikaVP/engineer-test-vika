'use client';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { TRecipeDocument } from '@/lib/schemas/recipe';
import { difficultyColorMap } from './shared';

type RecipeDetailDialogProps = {
  recipe: TRecipeDocument | null;
  onClose: () => void;
  onEdit: (recipe: TRecipeDocument) => void;
};

export function RecipeDetailDialog({ recipe, onClose, onEdit }: RecipeDetailDialogProps) {
  return (
    <Dialog open={recipe !== null} onClose={onClose} fullWidth maxWidth="md">
      {recipe && (
        <>
          <DialogTitle sx={{ pb: 1 }}>
            <Stack spacing={1.5}>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  gap: 2,
                  flexWrap: 'wrap',
                }}
              >
                <Typography variant="h5" component="div">
                  {recipe.title}
                </Typography>
                <Chip
                  label={recipe.difficulty}
                  color={difficultyColorMap[recipe.difficulty]}
                  size="small"
                />
              </Box>
              <Typography variant="body2" color="text.secondary">
                {recipe.prepMin + recipe.cookMin} min total • {recipe.prepMin} min prep •{' '}
                {recipe.cookMin} min cook • {recipe.servings} servings
              </Typography>
              {recipe.tags.length > 0 && (
                <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap' }}>
                  {recipe.tags.map((tag) => (
                    <Chip key={tag} label={tag} size="small" variant="outlined" />
                  ))}
                </Box>
              )}
            </Stack>
          </DialogTitle>
          <DialogContent dividers>
            <Stack spacing={3}>
              <Box>
                <Typography variant="subtitle1" sx={{ mb: 1 }}>
                  Description
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {recipe.description}
                </Typography>
              </Box>

              <Divider />

              <Box>
                <Typography variant="subtitle1" sx={{ mb: 1 }}>
                  Ingredients
                </Typography>
                <Stack spacing={1}>
                  {recipe.ingredients.map((ingredient, index) => (
                    <Typography key={`${ingredient.name}-${index}`} variant="body2">
                      {ingredient.qty} {ingredient.unit} {ingredient.name}
                    </Typography>
                  ))}
                </Stack>
              </Box>

              <Divider />

              <Box>
                <Typography variant="subtitle1" sx={{ mb: 1 }}>
                  Steps
                </Typography>
                <Stack spacing={1.25}>
                  {recipe.steps.map((step, index) => (
                    <Typography key={`${step}-${index}`} variant="body2" color="text.secondary">
                      {index + 1}. {step}
                    </Typography>
                  ))}
                </Stack>
              </Box>
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button type="button" onClick={onClose}>
              Close
            </Button>
            <Button type="button" variant="contained" onClick={() => onEdit(recipe)}>
              Edit Recipe
            </Button>
          </DialogActions>
        </>
      )}
    </Dialog>
  );
}
