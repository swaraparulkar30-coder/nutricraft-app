# NutriCraft

NutriCraft is an AI-powered personalized recipe optimizer and daily wellness companion that dynamically adapts classic dishes to fit a user’s unique health profile, food allergies, and cultural lifestyle.

## Key Features
- **Personalized Health & Cultural Profiles:** Customize recipes for medical conditions (such as Diabetes or PCOS), food allergies, and religious dietary preferences (Jain, Halal, Kosher).
- **Automatic Ingredient Swaps:** Replaces unhealthy ingredients (such as swapping sugar with stevia) and removes non-compliant items automatically.
- **Original vs. Healthy Nutrition Comparison:** Compares the nutritional breakdown of the optimized healthy recipe side-by-side against the original dish.
- **Smart Glycemic & Health Override Alerts:** Triggers an instant warning if a user tries to override a healthy swap or re-add risky ingredients like high-glycemic sugar.
- **Saved Recipes Library:** Bookmark and revisit customized, compliant recipes anytime.
- **Automated Shopping Lists:** Export recipe ingredients directly into organized in-app shopping lists.
- **In-App Hydration & Medication Reminders:** Built-in daily reminders to track water intake and medication schedules alongside nutrition goals.

## Tech Stack & Project Structure
- **Frontend:** React, React Router, Tailwind CSS (`src/pages/`, `src/components/`, `src/lib/`)
- **Backend & Data Models:** Base44 (`@base44/sdk` for authentication, AI recipe workflows, and database entities in `base44/entities/`)

## Note for Hackathon Judges
This prototype was built on Base44's free tier, which restricts live multi-user deployment to 100 monthly integration credits.
- **Source Code Inspection:** All custom pages, feature components, dietary rules (`communityDietaryRules.js`), and database entity schemas have been exported to this repository for full review. Standard pre-generated `shadcn/ui` primitives (`src/components/ui`) were omitted for repository clarity.
- **Live Walkthrough:** Please refer to the submitted YouTube demo video to see NutriCraft and its live integrations working end-to-end.
