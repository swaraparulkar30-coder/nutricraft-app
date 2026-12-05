import React from 'react';

const nutrients = [
  { key: 'calories', label: 'Calories', unit: 'kcal', color: 'text-orange-500' },
  { key: 'protein', label: 'Protein', unit: 'g', color: 'text-blue-500' },
  { key: 'carbs', label: 'Carbs', unit: 'g', color: 'text-amber-500' },
  { key: 'fat', label: 'Fat', unit: 'g', color: 'text-red-400' },
  { key: 'fiber', label: 'Fiber', unit: 'g', color: 'text-green-500' },
  { key: 'sugar', label: 'Sugar', unit: 'g', color: 'text-pink-400' },
];

export default function NutritionCard({ nutrition, label }) {
  if (!nutrition) return null;

  return (
    <div className="bg-secondary/50 rounded-xl p-4">
      <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">{label}</h4>
      <div className="grid grid-cols-3 gap-3">
        {nutrients.map((n) => (
          <div key={n.key} className="text-center">
            <p className={`text-lg font-bold ${n.color}`}>{nutrition[n.key] ?? '—'}</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">{n.label} ({n.unit})</p>
          </div>
        ))}
      </div>
    </div>
  );
}
