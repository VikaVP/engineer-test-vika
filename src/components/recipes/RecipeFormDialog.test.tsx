'use client';

import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';
import { RecipeFormDialog } from './RecipeFormDialog';

describe('RecipeFormDialog', () => {
  test('shows validation errors and blocks submit when invalid', async () => {
    const onSubmit = vi.fn();

    render(
      <RecipeFormDialog
        open
        mode="create"
        initialRecipe={null}
        existingRecipes={[{ _id: '1', title: 'Existing Soup' }]}
        submitError={null}
        isSubmitting={false}
        onClose={() => {}}
        onSubmit={onSubmit}
      />
    );

    const dialog = screen.getByRole('dialog');

    fireEvent.change(within(dialog).getByRole('textbox', { name: /title/i }), {
      target: { value: ' existing soup ' },
    });
    fireEvent.change(within(dialog).getByRole('textbox', { name: /description/i }), {
      target: { value: 'Short description' },
    });
    fireEvent.change(within(dialog).getByRole('spinbutton', { name: /servings/i }), {
      target: { value: '2' },
    });
    fireEvent.change(within(dialog).getByRole('spinbutton', { name: /prep minutes/i }), {
      target: { value: '0' },
    });
    fireEvent.change(within(dialog).getByRole('spinbutton', { name: /cook minutes/i }), {
      target: { value: '0' },
    });
    fireEvent.change(within(dialog).getByRole('textbox', { name: /ingredient name/i }), {
      target: { value: 'Salt' },
    });
    fireEvent.change(within(dialog).getByRole('textbox', { name: /unit/i }), {
      target: { value: 'tsp' },
    });
    fireEvent.change(within(dialog).getByRole('textbox', { name: /step 1/i }), {
      target: { value: 'Mix' },
    });

    fireEvent.click(within(dialog).getByRole('button', { name: 'Create Recipe' }));

    await waitFor(() => {
      expect(screen.getByText('Title must be unique')).toBeInTheDocument();
      expect(
        screen.getByText('Total time must be greater than 0 and at most 1440 minutes')
      ).toBeInTheDocument();
      expect(screen.getByText('Each step must be between 5 and 500 characters')).toBeInTheDocument();
    });

    expect(onSubmit).not.toHaveBeenCalled();
  });
});
