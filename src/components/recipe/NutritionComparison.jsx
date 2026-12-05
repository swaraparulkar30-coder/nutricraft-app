import React from 'react';
import { ArrowDown, ArrowUp, Minus } from 'lucide-react';

const nutrients = [
  { key: 'calories', label: 'Calories', unit: 'kcal' },
  { key: 'protein', label: 'Protein', unit: 'g' },
  { key: 'carbs', label: 'Carbs', unit: 'g' },
  { key: 'fat', label: 'Fat', unit: 'g' },
  { key: 'fiber', label: 'Fiber', unit: 'g' },
  { key: 'sugar', label: 'Sugar', unit: 'g' },
];

function formatDelta(original, modified) {
  const diff = modified - original;
  if (diff === 0) return { text: '0', color: 'text-muted-foreground', icon: null, pct: '0%' };
  const pct = original !== 0 ? Math.round((diff / original) * 100) : 0;
  const down = diff < 0;
  return {
    text: `${down ? '' : '+'}${diff}`,
    color: down ? 'text-green-600' : 'text-red-500',
    icon: down ? <ArrowDown className="w-3 h-3 inline mr-0.5" /> : <ArrowUp className="w-3 h-3 inline mr-0.5" />,
    pct: `${down ? '' : '+'}${pct}%`,
  };
}

function getImprovements(original, healthy) {
  const notes = [];
  if (!original || !healthy) return notes;

  const calDiff = healthy.calories - original.calories;
  const fatDiff = healthy.fat - original.fat;
  const sugarDiff = healthy.sugar - original.sugar;
  const fiberDiff = healthy.fiber - original.fiber;
  const proteinDiff = healthy.protein - original.protein;

  if (calDiff < 0) notes.push(`${Math.abs(Math.round(calDiff))} fewer calories per serving`);
  if (fatDiff < 0) notes.push(`${Math.abs(Math.round(fatDiff))}g less fat`);
  if (sugarDiff < 0) notes.push(`${Math.abs(Math.round(sugarDiff))}g less sugar`);
  if (fiberDiff > 0) notes.push(`${Math.abs(Math.round(fiberDiff))}g more fiber`);
  if (proteinDiff > 0) notes.push(`${Math.abs(Math.round(proteinDiff))}g more protein`);

  return notes;
}

export default function NutritionComparison({ original, healthy, substitutions }) {
  if (!original || !healthy) return null;

  const improvements = getImprovements(original, healthy);

  return (
    <div className="bg-card border border-border rounded-2xl overflow-hidden">
      <div className="px-5 py-4 bg-muted/30 border-b border-border">
        <h3 className="font-heading font-semibold text-foreground">📊 Nutritional Comparison</h3>
        <p className="text-xs text-muted-foreground mt-0.5">Original vs. Healthy Version (per serving)</p>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left px-5 py-3 font-medium text-muted-foreground">Nutrient</th>
              <th className="text-center px-4 py-3 font-medium text-muted-foreground">Original</th>
              <th className="text-center px-4 py-3 font-medium text-primary">Healthy</th>
              <th className="text-center px-4 py-3 font-medium text-muted-foreground">Δ Change</th>
            </tr>
          </thead>
          <tbody>
            {nutrients.map((n, i) => {
              const originalVal = original[n.key] ?? '—';
              const healthyVal = healthy[n.key] ?? '—';
              const isNumber = typeof originalVal === 'number' && typeof healthyVal === 'number';
              const delta = isNumber ? formatDelta(originalVal, healthyVal) : null;

              return (
                <tr
                  key={n.key}
                  className={`border-b border-border/50 ${i % 2 === 0 ? 'bg-muted/10' : ''} hover:bg-muted/20 transition-colors`}
                >
                  <td className="px-5 py-3 font-medium text-foreground">{n.label}</td>
                  <td className="text-center px-4 py-3 text-foreground/80">
                    {originalVal}{typeof originalVal === 'number' ? ` ${n.unit}` : ''}
                  </td>
                  <td className="text-center px-4 py-3 text-primary font-semibold">
                    {healthyVal}{typeof healthyVal === 'number' ? ` ${n.unit}` : ''}
                  </td>
                  <td className="text-center px-4 py-3">
                    {delta ? (
                      <span className={`inline-flex items-center text-xs font-medium ${delta.color}`}>
                        {delta.icon}
                        {delta.text} {n.unit}
                        <span className="ml-1 opacity-70">({delta.pct})</span>
                      </span>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Impact summary */}
      {improvements.length > 0 && (
        <div className="px-5 py-4 bg-green-50/50 border-t border-green-100">
          <div className="flex items-start gap-2">
            <span className="text-green-600 mt-0.5">✨</span>
            <div>
              <p className="text-xs font-semibold text-green-800 mb-1">Key Nutritional Improvements</p>
              <ul className="space-y-0.5">
                {improvements.map((note, i) => (
                  <li key={i} className="text-xs text-green-700">• {note}</li>
                ))}
              </ul>
              {substitutions && substitutions.length > 0 && (
                <p className="text-xs text-green-700/70 mt-2">
                  Achieved by swapping: {substitutions.map((s) => `${s.original} → ${s.replacement}`).join(', ')}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
