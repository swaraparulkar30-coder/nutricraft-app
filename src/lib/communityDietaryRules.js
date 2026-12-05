const COMMUNITY_DIETARY_RULES = {
  Jain: {
    label: 'Jain',
    description: 'Strict vegetarian diet excluding root vegetables, onions, garlic, and foods that involve harming living beings.',
    forbidden: [
      'Root vegetables (potatoes, onions, garlic, carrots, radish, beets, sweet potatoes, yams, ginger, turmeric)',
      'Honey',
      'Any meat, fish, eggs, or seafood',
      'Foods eaten after sunset in strict practice',
      'Fermented foods (in some traditions)',
      'Mushrooms and fungi',
    ],
    promptInstruction: `STRICT JAIN DIETARY RULES:
- NO root vegetables at all: potatoes, onions, garlic, carrots, radish, beets, sweet potatoes, yams, ginger, turmeric, or any ingredient that grows underground.
- NO meat, fish, eggs, seafood, or any animal flesh.
- NO honey.
- NO mushrooms or fungi.
- Use ONLY above-ground vegetables, grains, legumes, dairy, and fruits.
- If a recipe normally depends on root vegetables (onions, garlic, potatoes, etc.), find creative above-ground alternatives and add an alert explaining the substitution.`,
  },
  Halal: {
    label: 'Halal',
    description: 'Islamic dietary laws — no pork, no alcohol, meat must be halal-certified.',
    forbidden: [
      'Pork and pork by-products',
      'Alcohol and intoxicants',
      'Non-halal meat (not slaughtered according to Islamic law)',
      'Blood and blood by-products',
      'Carnivorous animals and birds of prey',
    ],
    promptInstruction: `STRICT HALAL DIETARY RULES:
- NO pork, bacon, ham, lard, gelatin from non-halal sources, or any pork by-products.
- NO alcohol, wine, beer, or any intoxicating ingredient.
- Meat must be halal — if the recipe calls for meat, assume halal-certified alternatives.
- NO blood or blood by-products.
- Avoid carnivorous animals.`,
  },
  Kosher: {
    label: 'Kosher',
    description: 'Jewish dietary laws — no pork, no shellfish, no mixing meat and dairy.',
    forbidden: [
      'Pork and pork products',
      'Shellfish (shrimp, lobster, crab, clams, oysters, mussels)',
      'Mixing meat and dairy in the same meal',
      'Non-kosher meat',
      'Fish without fins and scales (catfish, eel, shark)',
    ],
    promptInstruction: `STRICT KOSHER DIETARY RULES:
- NO pork, bacon, ham, or any pork products.
- NO shellfish: shrimp, lobster, crab, clams, oysters, mussels, scallops.
- NEVER mix meat and dairy in the same recipe.
- Use kosher alternatives for non-kosher ingredients.
- Fish must have fins and scales — no catfish, eel, shark, or sturgeon.
- If the recipe mixes meat and dairy, replace one category and add an alert.`,
  },
  Hindu: {
    label: 'Hindu',
    description: 'Hindu dietary practices — no beef, often vegetarian or lacto-vegetarian.',
    forbidden: [
      'Beef and veal (sacred cow)',
      'Often vegetarian or lacto-vegetarian',
      'Some avoid onions and garlic (sattvic diet)',
      'Some avoid alcohol',
    ],
    promptInstruction: `STRICT HINDU DIETARY RULES:
- NO beef, veal, or any cow-derived meat.
- Prefer vegetarian or lacto-vegetarian recipes unless the user specifies otherwise.
- Avoid alcohol.
- If the recipe contains beef, replace with paneer, legumes, or vegetables and add an alert.`,
  },
  Buddhist: {
    label: 'Buddhist',
    description: 'Buddhist dietary practices — vegetarian or vegan, some avoid pungent vegetables.',
    forbidden: [
      'Meat and animal products (many traditions)',
      'Garlic, onions, leeks, shallots (in some Mahayana traditions)',
      'Alcohol',
      'Strong stimulants',
    ],
    promptInstruction: `STRICT BUDDHIST DIETARY RULES:
- Prefer completely vegetarian or vegan recipes.
- In Mahayana tradition: NO garlic, onions, leeks, shallots, chives, or asafoetida (the five pungent vegetables).
- NO alcohol.
- Avoid strong stimulants.
- If the recipe uses pungent vegetables, find mild alternatives and add an alert.`,
  },
  Sikh: {
    label: 'Sikh',
    description: 'Sikh dietary practices — no halal/kosher meat (jhatka only), no alcohol, no tobacco.',
    forbidden: [
      'Halal or kosher slaughtered meat',
      'Alcohol and intoxicants',
      'Tobacco',
      'Often lacto-vegetarian (langar tradition)',
    ],
    promptInstruction: `SIKH DIETARY RULES:
- NO halal or kosher meat — only jhatka (single-strike) preparation is acceptable.
- NO alcohol or intoxicants.
- NO tobacco.
- Langar (community meal) tradition is always lacto-vegetarian — prefer vegetarian recipes.
- If meat is included, specify jhatka preparation in notes.`,
  },
  'Seventh-day Adventist': {
    label: 'Seventh-day Adventist',
    description: 'Adventist health principles — vegetarian, no alcohol, no caffeine, no unclean meats.',
    forbidden: [
      'Meat (especially pork and shellfish — unclean)',
      'Alcohol',
      'Caffeine (coffee, tea, energy drinks)',
      'Tobacco',
      'Highly processed foods',
    ],
    promptInstruction: `SEVENTH-DAY ADVENTIST DIETARY RULES:
- Prefer vegetarian or plant-based recipes.
- NO pork or shellfish (considered unclean).
- NO alcohol.
- NO caffeine — avoid coffee, tea, energy drinks, and chocolate.
- Minimize processed foods.
- Use whole, natural ingredients.`,
  },
  Rastafari: {
    label: 'Rastafari (Ital)',
    description: 'Ital diet — natural, plant-based, no processed foods, no alcohol, no salt.',
    forbidden: [
      'Meat and animal products (often)',
      'Processed and artificial foods',
      'Alcohol',
      'Salt (in strict Ital)',
      'Chemicals and preservatives',
    ],
    promptInstruction: `RASTAFARI ITAL DIETARY RULES:
- Prefer completely natural, plant-based recipes.
- NO processed or artificial foods, chemicals, or preservatives.
- NO alcohol.
- NO added salt (in strict Ital — use herbs and natural seasonings instead).
- Use whole, fresh, organic ingredients.
- Avoid canned or packaged foods.`,
  },
};

export const COMMUNITY_OPTIONS = Object.keys(COMMUNITY_DIETARY_RULES).map((key) => ({
  value: key,
  label: COMMUNITY_DIETARY_RULES[key].label,
  description: COMMUNITY_DIETARY_RULES[key].description,
}));

export function getCommunityPrompt(community) {
  if (!community || !COMMUNITY_DIETARY_RULES[community]) return '';
  return COMMUNITY_DIETARY_RULES[community].promptInstruction;
}

export default COMMUNITY_DIETARY_RULES;
