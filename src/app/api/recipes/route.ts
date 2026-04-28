import { type FilterQuery } from 'mongoose';
import { type NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/lib/db';
import { createRecipeFormSchema, sanitizeRecipeInput } from '@/lib/recipe-form';
import { RecipeModel, type TCreateRecipeInput } from '@/lib/schemas/recipe';

const DIFFICULTIES = new Set(['easy', 'medium', 'hard']);

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const mode = searchParams.get('mode');

    if (mode === 'titles') {
      const items = await RecipeModel.find({}, { title: 1 }).sort({ title: 1 }).lean();
      return NextResponse.json({
        items: items.map((item) => ({
          _id: String(item._id),
          title: item.title,
        })),
      });
    }

    const rawPage = Number(searchParams.get('page') ?? '1');
    const rawPageSize = Number(searchParams.get('pageSize') ?? '12');
    const search = searchParams.get('search')?.trim() ?? '';
    const difficulty = searchParams.get('difficulty')?.trim() ?? '';
    const tags = searchParams
      .getAll('tags')
      .map((tag) => tag.trim())
      .filter(Boolean);

    const page = Number.isFinite(rawPage) && rawPage > 0 ? Math.floor(rawPage) : 1;
    const pageSize =
      Number.isFinite(rawPageSize) && rawPageSize > 0 ? Math.min(Math.floor(rawPageSize), 50) : 12;

    const query: FilterQuery<TCreateRecipeInput> = {};

    if (search) {
      const regex = new RegExp(escapeRegex(search), 'i');
      query.$or = [
        { title: regex },
        { description: regex },
        { tags: regex },
        { 'ingredients.name': regex },
        { steps: regex },
      ];
    }

    if (difficulty && DIFFICULTIES.has(difficulty)) {
      query.difficulty = difficulty;
    }

    if (tags.length > 0) {
      query.tags = { $all: tags };
    }

    const [items, total, availableTags] = await Promise.all([
      RecipeModel.find(query)
        .sort({ createdAt: -1, _id: -1 })
        .skip((page - 1) * pageSize)
        .limit(pageSize)
        .lean(),
      RecipeModel.countDocuments(query),
      RecipeModel.distinct('tags'),
    ]);

    return NextResponse.json({
      items,
      total,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
      availableTags: availableTags.sort((a, b) => a.localeCompare(b)),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body: unknown = await request.json();
    const existingRecipes = await RecipeModel.find({}, { title: 1 }).lean();
    const validated = createRecipeFormSchema({
      existingRecipes: existingRecipes.map((recipe) => ({
        _id: String(recipe._id),
        title: recipe.title,
      })),
    }).parse(body);

    const recipe = await RecipeModel.create(sanitizeRecipeInput(validated));
    return NextResponse.json(recipe, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation failed', details: err.issues }, { status: 400 });
    }

    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
