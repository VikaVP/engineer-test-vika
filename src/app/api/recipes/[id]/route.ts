import { type NextRequest, NextResponse } from 'next/server';
import { Types } from 'mongoose';
import { z } from 'zod';
import { connectDB } from '@/lib/db';
import { createRecipeFormSchema, sanitizeRecipeInput } from '@/lib/recipe-form';
import { RecipeModel } from '@/lib/schemas/recipe';

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    await connectDB();

    const { id } = await context.params;
    if (!Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Recipe not found' }, { status: 404 });
    }

    const existingRecipe = await RecipeModel.findById(id);
    if (!existingRecipe) {
      return NextResponse.json({ error: 'Recipe not found' }, { status: 404 });
    }

    const body: unknown = await request.json();
    const existingRecipes = await RecipeModel.find({}, { title: 1 }).lean();
    const validated = createRecipeFormSchema({
      existingRecipes: existingRecipes.map((recipe) => ({
        _id: String(recipe._id),
        title: recipe.title,
      })),
      currentRecipeId: id,
    }).parse(body);

    existingRecipe.set(sanitizeRecipeInput(validated));
    await existingRecipe.save();

    return NextResponse.json(existingRecipe);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation failed', details: err.issues }, { status: 400 });
    }

    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    await connectDB();

    const { id } = await context.params;

    // Validate ObjectId
    if (!Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Recipe not found' }, { status: 404 });
    }

    // Find & delete
    const deletedRecipe = await RecipeModel.findByIdAndDelete(id);

    if (!deletedRecipe) {
      return NextResponse.json({ error: 'Recipe not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Recipe deleted successfully' });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}