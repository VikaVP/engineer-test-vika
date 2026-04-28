import { z } from 'zod';
import { RecipeSchema, type TCreateRecipeInput } from './schemas/recipe';

export type RecipeTitleRecord = {
  _id: string;
  title: string;
};

export const TAG_PATTERN = /^[a-z0-9-]+$/;

function normalizeTitle(title: string): string {
  return title.trim().toLowerCase();
}

function normalizeIngredientName(name: string): string {
  return name.trim().toLowerCase();
}

export function sanitizeRecipeInput(input: TCreateRecipeInput): TCreateRecipeInput {
  return {
    ...input,
    title: input.title.trim(),
    description: input.description.trim(),
    tags: input.tags.map((tag) => tag.trim().toLowerCase()),
    ingredients: input.ingredients.map((ingredient) => ({
      ...ingredient,
      name: ingredient.name.trim(),
      unit: ingredient.unit.trim(),
    })),
    steps: input.steps.map((step) => step.trim()),
  };
}

export function createRecipeFormSchema(options: {
  existingRecipes: RecipeTitleRecord[];
  currentRecipeId?: string;
}) {
  return RecipeSchema.extend({
    title: z.string().trim().min(1, 'Title is required'),
    description: z.string().trim().min(1, 'Description is required'),
    servings: z.number().int().positive('Servings must be at least 1'),
    prepMin: z.number().int().nonnegative('Prep time must be 0 or greater'),
    cookMin: z.number().int().nonnegative('Cook time must be 0 or greater'),
    tags: z.array(z.string()),
    ingredients: z.array(
      z.object({
        name: z.string().trim().min(1, 'Ingredient name is required'),
        qty: z.number().positive('Quantity must be greater than 0'),
        unit: z.string().trim().min(1, 'Unit is required'),
      })
    ),
    steps: z.array(z.string()),
  }).superRefine((input, ctx) => {
    const normalizedTitle = normalizeTitle(input.title);
    const duplicateTitle = options.existingRecipes.some(
      (recipe) => recipe._id !== options.currentRecipeId && normalizeTitle(recipe.title) === normalizedTitle
    );

    if (duplicateTitle) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Title must be unique',
        path: ['title'],
      });
    }

    const totalTime = input.prepMin + input.cookMin;
    if (totalTime <= 0 || totalTime > 1440) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Total time must be greater than 0 and at most 1440 minutes',
        path: ['prepMin'],
      });
    }

    if (input.ingredients.length < 1 || input.ingredients.length > 50) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Ingredients must contain between 1 and 50 items',
        path: ['ingredients'],
      });
    }

    const ingredientNames = new Set<string>();
    input.ingredients.forEach((ingredient, index) => {
      const normalizedName = normalizeIngredientName(ingredient.name);
      if (ingredientNames.has(normalizedName)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Ingredient names must be unique',
          path: ['ingredients', index, 'name'],
        });
      }
      ingredientNames.add(normalizedName);
    });

    if (input.tags.length > 5) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Tags must contain at most 5 items',
        path: ['tags'],
      });
    }

    input.tags.forEach((tag, index) => {
      const trimmedTag = tag.trim().toLowerCase();
      if (trimmedTag.length < 2 || trimmedTag.length > 20 || !TAG_PATTERN.test(trimmedTag)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Tags must be 2-20 chars and match lowercase letters, numbers, or hyphens',
          path: ['tags', index],
        });
      }
    });

    if (input.steps.length > 30) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Steps must contain at most 30 items',
        path: ['steps'],
      });
    }

    input.steps.forEach((step, index) => {
      const trimmedStep = step.trim();
      if (trimmedStep.length < 5 || trimmedStep.length > 500) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Each step must be between 5 and 500 characters',
          path: ['steps', index],
        });
      }
    });
  });
}
