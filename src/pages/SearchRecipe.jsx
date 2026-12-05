import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Search, Loader2, BookmarkPlus, Check, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import RecipeCard from '@/components/recipe/RecipeCard';
import SubstitutionList from '@/components/recipe/SubstitutionList';
import CustomCommandInput from '@/components/recipe/CustomCommandInput';
import NutritionComparison from '@/components/recipe/NutritionComparison';
import { getCommunityPrompt } from '@/lib/communityDietaryRules';

export default function SearchRecipe() {
  const urlParams = new URLSearchParams(window.location.search);
  const initialDish = urlParams.get('dish') || '';

  const [query, setQuery] = useState(initialDish);
  const [loading, setLoading] = useState(false);
  const [customizing, setCustomizing] = useState(false);
  const [recipeData, setRecipeData] = useState(null);
  const [saved, setSaved] = useState(false);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { data: profiles } = useQuery({
    queryKey: ['userProfile'],
    queryFn: () => base44.entities.UserProfile.list(),
    initialData: [],
  });

  const profile = profiles[0];

  useEffect(() => {
    if (initialDish) {
      handleSearch(null, initialDish);
    }
  }, []);

  const buildPrompt = (dish, profileData) => {
    const prefs = profileData?.dietary_preferences?.length
      ? `Dietary preferences: ${profileData.dietary_preferences.join(', ')}.`
      : '';
    const allergies = profileData?.allergies?.length
      ? `Allergies (MUST completely remove these ingredients and any derivatives): ${profileData.allergies.join(', ')}.`
      : '';
    const conditions = profileData?.medical_conditions?.length
      ? `Medical conditions (recipes MUST be safe for these): ${profileData.medical_conditions.join(', ')}.`
      : '';
    const communityPrompt = getCommunityPrompt(profileData?.community);

    return `You are a professional nutritionist and chef. Create BOTH an original recipe and a healthy version for: "${dish}".

User health profile:
${prefs}
${allergies}
${conditions}
${communityPrompt ? `\nCULTURAL/RELIGIOUS DIETARY RULES (FOLLOW THESE STRICTLY):\n${communityPrompt}` : ''}

STRICT RULES:
- If vegetarian: NO meat, fish, seafood, or animal-derived products except dairy/eggs.
- If vegan: NO animal products at all.
- If allergic to an ingredient: COMPLETELY remove it from ingredients AND preparation steps. Find safe alternatives.
- If diabetic: Use low glycemic index alternatives, minimize sugar, track carbs carefully.
- If celiac: Use ONLY gluten-free ingredients, no wheat/barley/rye.
- If a KEY ingredient that defines the dish is being substituted (e.g., cauliflower rice in cauliflower biryani), include an alert explaining the change may alter the dish's signature taste.

Return a JSON object with this EXACT structure:
{
  "dish_name": "string",
  "original_recipe": {
    "ingredients": ["quantity ingredient"],
    "steps": ["step description"],
    "prep_time": "string",
    "servings": number,
    "nutrition": { "calories": number, "protein": number, "carbs": number, "fat": number, "fiber": number, "sugar": number }
  },
  "healthy_recipe": {
    "ingredients": ["quantity ingredient"],
    "steps": ["step description"],
    "prep_time": "string",
    "servings": number,
    "nutrition": { "calories": number, "protein": number, "carbs": number, "fat": number, "fiber": number, "sugar": number }
  },
  "substitutions": [{ "original": "string", "replacement": "string", "reason": "string" }],
  "alerts": ["string - alerts about key ingredient changes"]
}`;
  };

  const handleSearch = async (e, overrideDish) => {
    if (e) e.preventDefault();
    const dish = overrideDish || query;
    if (!dish.trim()) return;

    setLoading(true);
    setSaved(false);
    setRecipeData(null);

    const result = await base44.integrations.Core.InvokeLLM({
      prompt: buildPrompt(dish, profile),
      response_json_schema: {
        type: 'object',
        properties: {
          dish_name: { type: 'string' },
          original_recipe: {
            type: 'object',
            properties: {
              ingredients: { type: 'array', items: { type: 'string' } },
              steps: { type: 'array', items: { type: 'string' } },
              prep_time: { type: 'string' },
              servings: { type: 'number' },
              nutrition: {
                type: 'object',
                properties: {
                  calories: { type: 'number' },
                  protein: { type: 'number' },
                  carbs: { type: 'number' },
                  fat: { type: 'number' },
                  fiber: { type: 'number' },
                  sugar: { type: 'number' },
                },
                required: ['calories', 'protein', 'carbs', 'fat', 'fiber', 'sugar'],
              },
            },
            required: ['ingredients', 'steps', 'prep_time', 'servings', 'nutrition'],
          },
          healthy_recipe: {
            type: 'object',
            properties: {
              ingredients: { type: 'array', items: { type: 'string' } },
              steps: { type: 'array', items: { type: 'string' } },
              prep_time: { type: 'string' },
              servings: { type: 'number' },
              nutrition: {
                type: 'object',
                properties: {
                  calories: { type: 'number' },
                  protein: { type: 'number' },
                  carbs: { type: 'number' },
                  fat: { type: 'number' },
                  fiber: { type: 'number' },
                  sugar: { type: 'number' },
                },
                required: ['calories', 'protein', 'carbs', 'fat', 'fiber', 'sugar'],
              },
            },
            required: ['ingredients', 'steps', 'prep_time', 'servings', 'nutrition'],
          },
          substitutions: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                original: { type: 'string' },
                replacement: { type: 'string' },
                reason: { type: 'string' },
              },
              required: ['original', 'replacement', 'reason'],
            },
          },
          alerts: { type: 'array', items: { type: 'string' } },
        },
        required: ['dish_name', 'original_recipe', 'healthy_recipe', 'substitutions', 'alerts'],
      },
    });

    setRecipeData(result);
    setLoading(false);
  };

  const handleCustomCommand = async (command, confirmed) => {
    if (!recipeData) return;
    setCustomizing(true);

    const prefs = profile?.dietary_preferences?.join(', ') || 'none';
    const allergies = profile?.allergies?.join(', ') || 'none';
    const conditions = profile?.medical_conditions?.join(', ') || 'none';
    const communityPrompt = getCommunityPrompt(profile?.community);

    const prompt = confirmed
      ? `The user has confirmed they want to proceed with this change despite the health warning.
Apply this command to the healthy recipe: "${command}"

Current healthy recipe: ${JSON.stringify(recipeData.healthy_recipe)}
User profile - Diet: ${prefs}, Allergies: ${allergies}, Conditions: ${conditions}
${communityPrompt ? `\nCultural/Religious dietary rules:\n${communityPrompt}` : ''}

Return the FULL updated recipe JSON with this EXACT structure:
{
  "healthy_recipe": { "ingredients": [...], "steps": [...], "prep_time": "string", "servings": number, "nutrition": { "calories": number, "protein": number, "carbs": number, "fat": number, "fiber": number, "sugar": number } },
  "substitutions": [{ "original": "string", "replacement": "string", "reason": "string" }],
  "alerts": ["string"],
  "warning": null
}`
      : `The user wants to customize their healthy recipe with this command: "${command}"

Current healthy recipe: ${JSON.stringify(recipeData.healthy_recipe)}
Current substitutions: ${JSON.stringify(recipeData.substitutions)}
User profile - Diet: ${prefs}, Allergies: ${allergies}, Conditions: ${conditions}
${communityPrompt ? `\nCultural/Religious dietary rules:\n${communityPrompt}` : ''}

IMPORTANT: If this change could negatively impact the user's health conditions (e.g., higher glycemic index for diabetics, adding an allergen), set "warning" to a clear explanation of the health risk and ask for confirmation. Do NOT apply the change yet.

If the change is safe, apply it and set "warning" to null.

If the change violates an allergy, dietary preference, or religious/community dietary rule, REFUSE the change and explain why in "warning".

Return JSON with this EXACT structure:
{
  "healthy_recipe": { "ingredients": [...], "steps": [...], "prep_time": "string", "servings": number, "nutrition": { "calories": number, "protein": number, "carbs": number, "fat": number, "fiber": number, "sugar": number } },
  "substitutions": [{ "original": "string", "replacement": "string", "reason": "string" }],
  "alerts": ["string"],
  "warning": "string or null"
}`;

    const result = await base44.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: {
        type: 'object',
        properties: {
          healthy_recipe: {
            type: 'object',
            properties: {
              ingredients: { type: 'array', items: { type: 'string' } },
              steps: { type: 'array', items: { type: 'string' } },
              prep_time: { type: 'string' },
              servings: { type: 'number' },
              nutrition: {
                type: 'object',
                properties: {
                  calories: { type: 'number' },
                  protein: { type: 'number' },
                  carbs: { type: 'number' },
                  fat: { type: 'number' },
                  fiber: { type: 'number' },
                  sugar: { type: 'number' },
                },
                required: ['calories', 'protein', 'carbs', 'fat', 'fiber', 'sugar'],
              },
            },
            required: ['ingredients', 'steps', 'prep_time', 'servings', 'nutrition'],
          },
          substitutions: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                original: { type: 'string' },
                replacement: { type: 'string' },
                reason: { type: 'string' },
              },
              required: ['original', 'replacement', 'reason'],
            },
          },
          alerts: { type: 'array', items: { type: 'string' } },
          warning: { type: ['string', 'null'] },
        },
        required: ['healthy_recipe', 'substitutions', 'alerts', 'warning'],
      },
    });

    setCustomizing(false);

    if (result.warning && !confirmed) {
      return { warning: result.warning };
    }

    setRecipeData((prev) => ({
      ...prev,
      healthy_recipe: result.healthy_recipe,
      substitutions: result.substitutions || prev.substitutions,
      alerts: result.alerts || prev.alerts,
    }));
    setSaved(false);
    toast.success('Recipe updated!');
    return null;
  };

  const handleSave = async () => {
    if (!recipeData) return;
    await base44.entities.SavedRecipe.create({
      dish_name: recipeData.dish_name,
      original_recipe: recipeData.original_recipe,
      healthy_recipe: recipeData.healthy_recipe,
      substitutions: recipeData.substitutions,
      alerts: recipeData.alerts,
    });
    setSaved(true);
    queryClient.invalidateQueries({ queryKey: ['savedRecipes'] });
    toast.success('Recipe saved!');
  };

  return (
    <div className="space-y-6">
      {/* Search bar */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate('/')} className="rounded-xl">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <form onSubmit={handleSearch} className="flex-1 flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for a dish..."
              className="pl-10 rounded-xl h-12"
              disabled={loading}
            />
          </div>
          <Button type="submit" disabled={loading || !query.trim()} className="rounded-xl h-12 px-6">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Go'}
          </Button>
        </form>
      </div>

      {/* Loading */}
      <AnimatePresence>
        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center py-20"
          >
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
              <Loader2 className="w-8 h-8 text-primary animate-spin" />
            </div>
            <p className="text-foreground font-heading font-medium">Crafting your healthy recipe...</p>
            <p className="text-sm text-muted-foreground mt-1">Analyzing ingredients & nutrition</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Results */}
      {recipeData && !loading && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Title & Save */}
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-2xl font-bold text-foreground">{recipeData.dish_name}</h2>
            <Button
              variant={saved ? 'secondary' : 'default'}
              onClick={handleSave}
              disabled={saved}
              className="rounded-xl"
            >
              {saved ? <Check className="w-4 h-4 mr-2" /> : <BookmarkPlus className="w-4 h-4 mr-2" />}
              {saved ? 'Saved' : 'Save Recipe'}
            </Button>
          </div>

          {/* Alerts & Substitutions */}
          <SubstitutionList substitutions={recipeData.substitutions} alerts={recipeData.alerts} />

          {/* Side by side */}
          <div className="grid lg:grid-cols-2 gap-4">
            <RecipeCard recipe={recipeData.healthy_recipe} variant="healthy" dishName={recipeData.dish_name} />
            <RecipeCard recipe={recipeData.original_recipe} variant="original" dishName={recipeData.dish_name} />
          </div>

          {/* Nutrition comparison table */}
          <NutritionComparison
            original={recipeData.original_recipe?.nutrition}
            healthy={recipeData.healthy_recipe?.nutrition}
            substitutions={recipeData.substitutions}
          />

          {/* Custom command */}
          <CustomCommandInput onCommand={handleCustomCommand} isProcessing={customizing} />
        </motion.div>
      )}

      {/* Empty state */}
      {!recipeData && !loading && (
        <div className="text-center py-16">
          <div className="w-16 h-16 rounded-2xl bg-secondary flex items-center justify-center mx-auto mb-4">
            <Search className="w-7 h-7 text-muted-foreground" />
          </div>
          <h3 className="font-heading text-lg font-medium text-foreground">Search for a dish</h3>
          <p className="text-sm text-muted-foreground mt-1">Enter any dish name to get a healthy version</p>
        </div>
      )}
    </div>
  );
}
