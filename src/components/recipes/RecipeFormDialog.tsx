'use client';

import { useEffect, useMemo, useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid2';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import type { TCreateRecipeInput, TRecipeDocument } from '@/lib/schemas/recipe';
import { createRecipeFormSchema } from '@/lib/recipe-form';
import type { DifficultyFilter } from './shared';

type FormErrors = Record<string, string>;

type RecipeFormDialogProps = {
  open: boolean;
  mode: 'create' | 'edit';
  initialRecipe: TRecipeDocument | null;
  existingRecipes: { _id: string; title: string }[];
  submitError: string | null;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (values: TCreateRecipeInput) => Promise<void> | void;
};

type FormState = {
  title: string;
  description: string;
  servings: number;
  prepMin: number;
  cookMin: number;
  difficulty: DifficultyFilter;
  tags: string[];
  ingredients: { name: string; qty: number; unit: string }[];
  steps: string[];
};

function createEmptyRecipe(): FormState {
  return {
    title: '',
    description: '',
    servings: 1,
    prepMin: 0,
    cookMin: 0,
    difficulty: 'easy',
    tags: [],
    ingredients: [{ name: '', qty: 1, unit: '' }],
    steps: [''],
  };
}

function createFormState(recipe: TRecipeDocument | null): FormState {
  if (!recipe) {
    return createEmptyRecipe();
  }

  return {
    title: recipe.title,
    description: recipe.description,
    servings: recipe.servings,
    prepMin: recipe.prepMin,
    cookMin: recipe.cookMin,
    difficulty: recipe.difficulty,
    tags: recipe.tags,
    ingredients: recipe.ingredients.map((ingredient) => ({ ...ingredient })),
    steps: [...recipe.steps],
  };
}

function getFieldError(errors: FormErrors, path: string): string | undefined {
  return errors[path];
}

export function RecipeFormDialog({
  open,
  mode,
  initialRecipe,
  existingRecipes,
  submitError,
  isSubmitting,
  onClose,
  onSubmit,
}: RecipeFormDialogProps) {
  const [form, setForm] = useState<FormState>(createEmptyRecipe());
  const [tagInput, setTagInput] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    if (open) {
      setForm(createFormState(initialRecipe));
      setTagInput('');
      setErrors({});
    }
  }, [initialRecipe, open]);

  const totalTime = form.prepMin + form.cookMin;
  const schema = useMemo(
    () =>
      createRecipeFormSchema({
        existingRecipes,
        currentRecipeId: initialRecipe?._id,
      }),
    [existingRecipes, initialRecipe?._id]
  );

  function updateIngredient(
    index: number,
    field: 'name' | 'qty' | 'unit',
    value: number | string
  ) {
    setForm((current) => ({
      ...current,
      ingredients: current.ingredients.map((ingredient, ingredientIndex) =>
        ingredientIndex === index ? { ...ingredient, [field]: value } : ingredient
      ),
    }));
  }

  function handleAddTag() {
    const nextTag = tagInput.trim().toLowerCase();
    if (!nextTag) return;

    setForm((current) => {
      if (current.tags.includes(nextTag)) {
        return current;
      }

      return {
        ...current,
        tags: [...current.tags, nextTag],
      };
    });
    setTagInput('');
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const result = schema.safeParse(form);

    if (!result.success) {
      const nextErrors: FormErrors = {};
      result.error.issues.forEach((issue) => {
        const path = issue.path.join('.');
        nextErrors[path] = issue.message;
      });
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    await onSubmit(result.data);
  }

  return (
    <Dialog open={open} onClose={isSubmitting ? undefined : onClose} fullWidth maxWidth="md">
      <Box component="form" onSubmit={handleSubmit}>
        <DialogTitle>{mode === 'create' ? 'Create Recipe' : 'Edit Recipe'}</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={3}>
            {submitError && <Alert severity="error">{submitError}</Alert>}

            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 8 }}>
                <TextField
                  label="Title"
                  value={form.title}
                  onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
                  error={Boolean(getFieldError(errors, 'title'))}
                  helperText={getFieldError(errors, 'title')}
                  fullWidth
                  required
                />
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <TextField
                  select
                  label="Difficulty"
                  value={form.difficulty}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      difficulty: event.target.value as DifficultyFilter,
                    }))
                  }
                  fullWidth
                >
                  <MenuItem value="easy">Easy</MenuItem>
                  <MenuItem value="medium">Medium</MenuItem>
                  <MenuItem value="hard">Hard</MenuItem>
                </TextField>
              </Grid>
              <Grid size={12}>
                <TextField
                  label="Description"
                  value={form.description}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, description: event.target.value }))
                  }
                  error={Boolean(getFieldError(errors, 'description'))}
                  helperText={getFieldError(errors, 'description')}
                  fullWidth
                  multiline
                  minRows={3}
                  required
                />
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <TextField
                  label="Servings"
                  type="number"
                  value={form.servings}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      servings: Number(event.target.value),
                    }))
                  }
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <TextField
                  label="Prep minutes"
                  type="number"
                  value={form.prepMin}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      prepMin: Number(event.target.value),
                    }))
                  }
                  error={Boolean(getFieldError(errors, 'prepMin'))}
                  helperText={getFieldError(errors, 'prepMin')}
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <TextField
                  label="Cook minutes"
                  type="number"
                  value={form.cookMin}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      cookMin: Number(event.target.value),
                    }))
                  }
                  fullWidth
                />
              </Grid>
            </Grid>

            <Typography variant="body2" color="text.secondary">
              Total time: {totalTime} minutes
            </Typography>

            <Divider />

            <Stack spacing={1.5}>
              <Typography variant="h6">Tags</Typography>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                <TextField
                  label="Add tag"
                  value={tagInput}
                  onChange={(event) => setTagInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      event.preventDefault();
                      handleAddTag();
                    }
                  }}
                  helperText={getFieldError(errors, 'tags') ?? 'Up to 5 tags, lowercase letters/numbers/hyphens'}
                  error={Boolean(getFieldError(errors, 'tags'))}
                  fullWidth
                />
                <Button type="button" variant="outlined" onClick={handleAddTag}>
                  Add Tag
                </Button>
              </Stack>
              <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                {form.tags.map((tag, index) => (
                  <Button
                    key={tag}
                    type="button"
                    size="small"
                    variant="outlined"
                    color={getFieldError(errors, `tags.${index}`) ? 'error' : 'inherit'}
                    onClick={() =>
                      setForm((current) => ({
                        ...current,
                        tags: current.tags.filter((_, tagIndex) => tagIndex !== index),
                      }))
                    }
                  >
                    {tag} x
                  </Button>
                ))}
              </Stack>
            </Stack>

            <Divider />

            <Stack spacing={1.5}>
              <Typography variant="h6">Ingredients</Typography>
              {getFieldError(errors, 'ingredients') && (
                <Alert severity="error">{getFieldError(errors, 'ingredients')}</Alert>
              )}
              {form.ingredients.map((ingredient, index) => (
                <Grid container spacing={1.5} key={index}>
                  <Grid size={{ xs: 12, md: 5 }}>
                    <TextField
                      label="Ingredient name"
                      value={ingredient.name}
                      onChange={(event) => updateIngredient(index, 'name', event.target.value)}
                      error={Boolean(getFieldError(errors, `ingredients.${index}.name`))}
                      helperText={getFieldError(errors, `ingredients.${index}.name`)}
                      fullWidth
                    />
                  </Grid>
                  <Grid size={{ xs: 12, md: 3 }}>
                    <TextField
                      label="Quantity"
                      type="number"
                      value={ingredient.qty}
                      onChange={(event) => updateIngredient(index, 'qty', Number(event.target.value))}
                      error={Boolean(getFieldError(errors, `ingredients.${index}.qty`))}
                      helperText={getFieldError(errors, `ingredients.${index}.qty`)}
                      fullWidth
                    />
                  </Grid>
                  <Grid size={{ xs: 10, md: 3 }}>
                    <TextField
                      label="Unit"
                      value={ingredient.unit}
                      onChange={(event) => updateIngredient(index, 'unit', event.target.value)}
                      error={Boolean(getFieldError(errors, `ingredients.${index}.unit`))}
                      helperText={getFieldError(errors, `ingredients.${index}.unit`)}
                      fullWidth
                    />
                  </Grid>
                  <Grid size={{ xs: 2, md: 1 }} sx={{ display: 'flex', alignItems: 'center' }}>
                    <Button
                      type="button"
                      color="inherit"
                      onClick={() =>
                        setForm((current) => ({
                          ...current,
                          ingredients: current.ingredients.filter((_, ingredientIndex) => ingredientIndex !== index),
                        }))
                      }
                      disabled={form.ingredients.length === 1}
                    >
                      Remove
                    </Button>
                  </Grid>
                </Grid>
              ))}
              <Box>
                <Button
                  type="button"
                  variant="outlined"
                  onClick={() =>
                    setForm((current) => ({
                      ...current,
                      ingredients: [...current.ingredients, { name: '', qty: 1, unit: '' }],
                    }))
                  }
                >
                  Add Ingredient
                </Button>
              </Box>
            </Stack>

            <Divider />

            <Stack spacing={1.5}>
              <Typography variant="h6">Steps</Typography>
              {getFieldError(errors, 'steps') && <Alert severity="error">{getFieldError(errors, 'steps')}</Alert>}
              {form.steps.map((step, index) => (
                <Stack key={index} direction="row" spacing={1.5} alignItems="flex-start">
                  <TextField
                    label={`Step ${index + 1}`}
                    value={step}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        steps: current.steps.map((item, itemIndex) =>
                          itemIndex === index ? event.target.value : item
                        ),
                      }))
                    }
                    error={Boolean(getFieldError(errors, `steps.${index}`))}
                    helperText={getFieldError(errors, `steps.${index}`)}
                    fullWidth
                    multiline
                    minRows={2}
                  />
                  <Button
                    type="button"
                    color="inherit"
                    onClick={() =>
                      setForm((current) => ({
                        ...current,
                        steps: current.steps.filter((_, stepIndex) => stepIndex !== index),
                      }))
                    }
                    disabled={form.steps.length === 1}
                  >
                    Remove
                  </Button>
                </Stack>
              ))}
              <Box>
                <Button
                  type="button"
                  variant="outlined"
                  onClick={() =>
                    setForm((current) => ({
                      ...current,
                      steps: [...current.steps, ''],
                    }))
                  }
                >
                  Add Step
                </Button>
              </Box>
            </Stack>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button type="button" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={isSubmitting}>
            {mode === 'create' ? 'Create Recipe' : 'Save Changes'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
