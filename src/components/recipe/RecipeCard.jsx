import React from 'react';
import { Clock, Users, ShoppingCart } from 'lucide-react';
import NutritionCard from './NutritionCard';
import AddToShoppingListPopover from '@/components/shopping/AddToShoppingListPopover';
import AddAllToShoppingListPopover from '@/components/shopping/AddAllToShoppingListPopover';

export default function RecipeCard({ recipe, variant = 'original', className = '', dishName = '' }) {
  if (!recipe) return null;

  const isHealthy = variant === 'healthy';
  const borderColor = isHealthy ? 'border-primary/30' : 'border-border';
  const headerBg = isHealthy ? 'bg-primary/5' : 'bg-muted/50';
  const badgeStyle = isHealthy
    ? 'bg-primary/10 text-primary'
    : 'bg-muted text-muted-foreground';

  return (
    <div className={`bg-card border ${borderColor} rounded-2xl overflow-hidden ${className}`}>
      {/* Header */}
      <div className={`px-5 py-4 ${headerBg} border-b ${borderColor}`}>
        <div className="flex items-center justify-between">
          <span className={`text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full ${badgeStyle}`}>
            {isHealthy ? '✨ Healthy Version' : '📋 Original'}
          </span>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            {recipe.prep_time && (
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {recipe.prep_time}
              </span>
            )}
            {recipe.servings && (
              <span className="flex items-center gap-1">
                <Users className="w-3.5 h-3.5" />
                {recipe.servings} servings
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="p-5 space-y-5">
        {/* Ingredients */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-heading font-semibold text-sm text-foreground">Ingredients</h4>
            <AddAllToShoppingListPopover
              ingredients={recipe.ingredients || []}
              recipeName={dishName}
            />
          </div>
          <ul className="space-y-1.5">
            {recipe.ingredients?.map((ing, i) => {
              const ingText = typeof ing === 'string' ? ing : `${ing.amount || ''} ${ing.unit || ''} ${ing.name || ''}`.trim();
              return (
                <li key={i} className="flex items-start gap-2 text-sm text-foreground/80">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary/40 mt-2 flex-shrink-0" />
                  <span className="flex-1">{ingText}</span>
                  <AddToShoppingListPopover ingredient={ingText} />
                </li>
              );
            })}
          </ul>
        </div>

        {/* Steps */}
        <div>
          <h4 className="font-heading font-semibold text-sm text-foreground mb-2">Preparation</h4>
          <ol className="space-y-2">
            {recipe.steps?.map((step, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-foreground/80">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center mt-0.5">
                  {i + 1}
                </span>
                <span className="leading-relaxed">{step}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* Nutrition */}
        <NutritionCard nutrition={recipe.nutrition} label="Nutritional Info (per serving)" />
      </div>
    </div>
  );
}
