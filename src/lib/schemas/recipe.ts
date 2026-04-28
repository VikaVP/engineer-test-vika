import { z } from 'zod';
import mongoose, { type HydratedDocument, type Model } from 'mongoose';

// ---------------------------------------------------------------------------
// Zod schemas — define SHAPE only.
// Business rules (uniqueness, length limits, dedup logic, etc.) are NOT
// enforced here; they are part of the interview challenge for the candidate.
// ---------------------------------------------------------------------------

export const IngredientSchema = z.object({
  name: z.string(),
  qty: z.number(),
  unit: z.string(),
});

export type TIngredient = z.infer<typeof IngredientSchema>;

export const RecipeSchema = z.object({
  title: z.string(),
  description: z.string(),
  servings: z.number().int().positive(),
  prepMin: z.number().int().nonnegative(),
  cookMin: z.number().int().nonnegative(),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  tags: z.array(z.string()),
  ingredients: z.array(IngredientSchema),
  steps: z.array(z.string()),
});

export type TCreateRecipeInput = z.infer<typeof RecipeSchema>;
export type TRecipeModel = Model<TCreateRecipeInput>;
export type TRecipeHydratedDocument = HydratedDocument<TCreateRecipeInput>;

export const RecipeDocumentSchema = RecipeSchema.extend({
  _id: z.string(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type TRecipeDocument = z.infer<typeof RecipeDocumentSchema>;

// ---------------------------------------------------------------------------
// Mongoose schema
// ---------------------------------------------------------------------------

const ingredientMongooseSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    qty: { type: Number, required: true },
    unit: { type: String, required: true },
  },
  { _id: false }
);

interface RecipeDoc extends TCreateRecipeInput {
  createdAt: Date;
  updatedAt: Date;
}

const recipeMongooseSchema = new mongoose.Schema<RecipeDoc>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    servings: { type: Number, required: true },
    prepMin: { type: Number, required: true },
    cookMin: { type: Number, required: true },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      required: true,
    },
    tags: [{ type: String }],
    ingredients: [ingredientMongooseSchema],
    steps: [{ type: String }],
  },
  {
    timestamps: true,
  }
);

export const RecipeModel =
  (mongoose.models?.Recipe as mongoose.Model<RecipeDoc>) ||
  mongoose.model<RecipeDoc>('Recipe', recipeMongooseSchema);
