import React from 'react';
import { ArrowRight, AlertTriangle } from 'lucide-react';

export default function SubstitutionList({ substitutions, alerts }) {
  if (!substitutions?.length && !alerts?.length) return null;

  return (
    <div className="space-y-4">
      {/* Alerts */}
      {alerts?.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            <h4 className="text-sm font-semibold text-amber-800">Key Ingredient Alerts</h4>
          </div>
          <ul className="space-y-1.5">
            {alerts.map((alert, i) => (
              <li key={i} className="text-xs text-amber-700 leading-relaxed flex items-start gap-2">
                <span className="text-amber-400 mt-0.5">⚠</span>
                {alert}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Substitutions */}
      {substitutions?.length > 0 && (
        <div className="bg-card border border-border rounded-2xl p-4">
          <h4 className="text-sm font-semibold text-foreground mb-3">Ingredient Substitutions</h4>
          <div className="space-y-2">
            {substitutions.map((sub, i) => (
              <div key={i} className="flex items-center gap-2 text-sm bg-secondary/50 rounded-xl px-3 py-2">
                <span className="text-red-400 line-through">{sub.original}</span>
                <ArrowRight className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                <span className="text-primary font-medium">{sub.replacement}</span>
                {sub.reason && (
                  <span className="text-xs text-muted-foreground ml-auto hidden sm:block">({sub.reason})</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
