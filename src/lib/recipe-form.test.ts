import { describe, expect, test } from 'vitest';
import { createRecipeFormSchema, sanitizeRecipeInput } from './recipe-form';

const validRecipe = {
  title: 'Weeknight Pasta',
  description: 'A simple pasta dinner for busy evenings.',
  servings: 4,
  prepMin: 10,
  cookMin: 15,
  difficulty: 'easy' as const,
  tags: ['quick', 'weeknight'],
  ingredients: [
    { name: 'Pasta', qty: 250, unit: 'g' },
    { name: 'Tomatoes', qty: 300, unit: 'g' },
  ],
  steps: ['Boil the pasta until al dente.', 'Simmer the sauce for 10 minutes.'],
};

describe('createRecipeFormSchema', () => {
  test('accepts a valid recipe', () => {
    const schema = createRecipeFormSchema({ existingRecipes: [] });
    const result = schema.safeParse(validRecipe);

    expect(result.success).toBe(true);
  });

  test('rejects duplicate titles ignoring case and whitespace', () => {
    const schema = createRecipeFormSchema({
      existingRecipes: [{ _id: '1', title: '  weeknight pasta ' }],
    });

    const result = schema.safeParse({
      ...validRecipe,
      title: 'Weeknight Pasta',
    });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toContain('Title must be unique');
  });

  test('rejects invalid total time', () => {
    const schema = createRecipeFormSchema({ existingRecipes: [] });
    const result = schema.safeParse({
      ...validRecipe,
      prepMin: 0,
      cookMin: 0,
    });

    expect(result.success).toBe(false);
    expect(result.error?.issues.some((issue) => issue.message.includes('Total time'))).toBe(true);
  });

  test('rejects duplicate ingredient names ignoring case', () => {
    const schema = createRecipeFormSchema({ existingRecipes: [] });
    const result = schema.safeParse({
      ...validRecipe,
      ingredients: [
        { name: 'Salt', qty: 1, unit: 'tsp' },
        { name: ' salt ', qty: 2, unit: 'tsp' },
      ],
    });

    expect(result.success).toBe(false);
    expect(result.error?.issues.some((issue) => issue.message.includes('Ingredient names must be unique'))).toBe(
      true
    );
  });

  test('rejects tags that do not match the business rules', () => {
    const schema = createRecipeFormSchema({ existingRecipes: [] });
    const result = schema.safeParse({
      ...validRecipe,
      tags: ['Quick Meals'],
    });

    expect(result.success).toBe(false);
    expect(result.error?.issues.some((issue) => issue.path.join('.') === 'tags.0')).toBe(true);
  });

  test('rejects steps outside the allowed length', () => {
    const schema = createRecipeFormSchema({ existingRecipes: [] });
    const result = schema.safeParse({
      ...validRecipe,
      steps: ['Mix'],
    });

    expect(result.success).toBe(false);
    expect(result.error?.issues.some((issue) => issue.path.join('.') === 'steps.0')).toBe(true);
  });
});

describe('sanitizeRecipeInput', () => {
  test('trims and normalizes user input before persistence', () => {
    const sanitized = sanitizeRecipeInput({
      ...validRecipe,
      title: '  Weeknight Pasta  ',
      description: '  A simple pasta dinner.  ',
      tags: [' Quick ', 'Weeknight '],
      ingredients: [{ name: ' Pasta ', qty: 250, unit: ' g ' }],
      steps: ['  Boil the pasta until al dente.  '],
    });

    expect(sanitized.title).toBe('Weeknight Pasta');
    expect(sanitized.description).toBe('A simple pasta dinner.');
    expect(sanitized.tags).toEqual(['quick', 'weeknight']);
    expect(sanitized.ingredients[0]).toEqual({ name: 'Pasta', qty: 250, unit: 'g' });
    expect(sanitized.steps).toEqual(['Boil the pasta until al dente.']);
  });
});
