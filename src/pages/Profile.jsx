import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { User, Plus, X, Save, Check, Globe } from 'lucide-react';
import { COMMUNITY_OPTIONS } from '@/lib/communityDietaryRules';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

const DIETARY_OPTIONS = ['Vegetarian', 'Vegan', 'Keto', 'Paleo', 'Low-Carb', 'Low-Fat', 'Mediterranean', 'Pescatarian', 'Halal', 'Kosher'];
const ALLERGY_OPTIONS = ['Egg', 'Nut', 'Peanut', 'Dairy', 'Gluten', 'Soy', 'Shellfish', 'Fish', 'Wheat', 'Sesame', 'Mustard', 'Sulfites'];
const CONDITION_OPTIONS = ['Diabetes', 'Celiac Disease', 'Hypertension', 'High Cholesterol', 'Heart Disease', 'Lactose Intolerance', 'IBS', 'Gout', 'Kidney Disease', 'PCOS'];

function TagSelector({ label, options, selected, onToggle, customizable = true }) {
  const [custom, setCustom] = useState('');

  const handleAddCustom = () => {
    if (custom.trim() && !selected.includes(custom.trim())) {
      onToggle(custom.trim());
      setCustom('');
    }
  };

  return (
    <div className="space-y-3">
      <h3 className="font-heading font-semibold text-foreground">{label}</h3>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const isSelected = selected.includes(opt);
          return (
            <button
              key={opt}
              onClick={() => onToggle(opt)}
              className={`text-sm px-3 py-1.5 rounded-full border transition-all ${
                isSelected
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-card text-muted-foreground border-border hover:border-primary/40 hover:text-foreground'
              }`}
            >
              {isSelected && <Check className="w-3 h-3 inline mr-1" />}
              {opt}
            </button>
          );
        })}
        {/* Show custom items that aren't in options */}
        {selected.filter((s) => !options.includes(s)).map((s) => (
          <button
            key={s}
            onClick={() => onToggle(s)}
            className="text-sm px-3 py-1.5 rounded-full border bg-primary text-primary-foreground border-primary"
          >
            <Check className="w-3 h-3 inline mr-1" />
            {s}
          </button>
        ))}
      </div>
      {customizable && (
        <div className="flex gap-2 max-w-xs">
          <Input
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            placeholder="Add custom..."
            className="rounded-xl text-sm h-9"
            onKeyDown={(e) => e.key === 'Enter' && handleAddCustom()}
          />
          <Button variant="outline" size="sm" onClick={handleAddCustom} className="rounded-xl h-9">
            <Plus className="w-3.5 h-3.5" />
          </Button>
        </div>
      )}
    </div>
  );
}

export default function Profile() {
  const queryClient = useQueryClient();

  const { data: profiles } = useQuery({
    queryKey: ['userProfile'],
    queryFn: () => base44.entities.UserProfile.list(),
    initialData: [],
  });

  const profile = profiles[0];

  const [dietary, setDietary] = useState([]);
  const [allergies, setAllergies] = useState([]);
  const [conditions, setConditions] = useState([]);
  const [community, setCommunity] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setDietary(profile.dietary_preferences || []);
      setAllergies(profile.allergies || []);
      setConditions(profile.medical_conditions || []);
      setCommunity(profile.community || '');
    }
  }, [profile]);

  const toggleItem = (list, setList) => (item) => {
    setList((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const handleSave = async () => {
    setSaving(true);
    const data = {
      dietary_preferences: dietary,
      allergies: allergies,
      medical_conditions: conditions,
      community: community,
    };

    if (profile) {
      await base44.entities.UserProfile.update(profile.id, data);
    } else {
      await base44.entities.UserProfile.create(data);
    }

    queryClient.invalidateQueries({ queryKey: ['userProfile'] });
    setSaving(false);
    toast.success('Profile saved!');
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-3xl font-bold text-foreground">Health Profile</h1>
          <p className="text-muted-foreground text-sm mt-1">Personalize your recipe recommendations</p>
        </div>
        <Button onClick={handleSave} disabled={saving} className="rounded-xl">
          {saving ? (
            <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin mr-2" />
          ) : (
            <Save className="w-4 h-4 mr-2" />
          )}
          Save Profile
        </Button>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card border border-border rounded-2xl p-6 space-y-8"
      >
        <TagSelector
          label="🥗 Dietary Preferences"
          options={DIETARY_OPTIONS}
          selected={dietary}
          onToggle={toggleItem(dietary, setDietary)}
        />

        <div className="border-t border-border" />

        <TagSelector
          label="⚠️ Allergies & Intolerances"
          options={ALLERGY_OPTIONS}
          selected={allergies}
          onToggle={toggleItem(allergies, setAllergies)}
        />

        <div className="border-t border-border" />

        <TagSelector
          label="🏥 Medical Conditions"
          options={CONDITION_OPTIONS}
          selected={conditions}
          onToggle={toggleItem(conditions, setConditions)}
        />

        <div className="border-t border-border" />

        {/* Community / Cultural Background */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-primary" />
            <h3 className="font-heading font-semibold text-foreground">🌍 Cultural / Religious Community</h3>
          </div>
          <p className="text-xs text-muted-foreground">
            Select your community for culturally appropriate dietary rules. The app will strictly follow your community's food guidelines.
          </p>
          <div className="flex flex-wrap gap-2">
            {COMMUNITY_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setCommunity(community === opt.value ? '' : opt.value)}
                className={`text-sm px-3 py-1.5 rounded-full border transition-all text-left ${
                  community === opt.value
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-card text-muted-foreground border-border hover:border-primary/40 hover:text-foreground'
                }`}
                title={opt.description}
              >
                {community === opt.value && <Check className="w-3 h-3 inline mr-1" />}
                {opt.label}
              </button>
            ))}
          </div>
          {community && (
            <p className="text-xs text-primary/80 mt-1">
              {COMMUNITY_OPTIONS.find((o) => o.value === community)?.description}
            </p>
          )}
        </div>
      </motion.div>

      {/* Summary */}
      {(dietary.length > 0 || allergies.length > 0 || conditions.length > 0 || community) && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-primary/5 border border-primary/10 rounded-2xl p-6"
        >
          <h3 className="font-heading font-semibold text-foreground mb-3">Your Profile Summary</h3>
          <div className="space-y-2 text-sm">
            {dietary.length > 0 && (
              <p><span className="text-muted-foreground">Diet:</span> <span className="text-foreground font-medium">{dietary.join(', ')}</span></p>
            )}
            {allergies.length > 0 && (
              <p><span className="text-muted-foreground">Allergies:</span> <span className="text-red-500 font-medium">{allergies.join(', ')}</span></p>
            )}
            {conditions.length > 0 && (
              <p><span className="text-muted-foreground">Conditions:</span> <span className="text-amber-600 font-medium">{conditions.join(', ')}</span></p>
            )}
            {community && (
              <p><span className="text-muted-foreground">Community:</span> <span className="text-primary font-medium">{COMMUNITY_OPTIONS.find((o) => o.value === community)?.label || community}</span></p>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
}
