import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Sparkles, ShieldCheck, BookOpen, ArrowRight, Leaf, Heart, Brain } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { motion } from 'framer-motion';

const features = [
{
  icon: Sparkles,
  title: 'AI-Powered Substitutions',
  desc: 'Automatically replaces unhealthy ingredients based on your dietary needs and health conditions.',
  color: 'bg-primary/10 text-primary'
},
{
  icon: ShieldCheck,
  title: 'Allergy & Condition Safe',
  desc: "Strict adherence to allergies, intolerances, and medical conditions in every recipe. Important Safety Notice\u26A0\uFE0F: Our AI recipe optimizer automatically screens and adjusts ingredients. Because AI models can occasionally produce errors, always verify the final recipe card before cooking. This tool does not replace professional dietary or medical advice.",
  color: 'bg-red-50 text-red-500'
},
{
  icon: Heart,
  title: 'Side-by-Side Comparison',
  desc: 'Compare original vs. healthy recipes with exact nutritional values side by side.',
  color: 'bg-pink-50 text-pink-500'
},
{
  icon: Brain,
  title: 'Smart Alerts',
  desc: 'Get warned when key ingredients change the dish\'s signature taste before substitution.',
  color: 'bg-amber-50 text-amber-600'
}];


const quickDishes = ['Chicken Biryani', 'Caesar Salad', 'Pasta Carbonara', 'Pad Thai', 'Pancakes', 'Butter Chicken'];

export default function Home() {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/search?dish=${encodeURIComponent(query.trim())}`);
    }
  };

  const handleQuickSearch = (dish) => {
    navigate(`/search?dish=${encodeURIComponent(dish)}`);
  };

  return (
    <div className="space-y-12">
      {/* Hero */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center pt-8 lg:pt-16">
        
        <div className="inline-flex items-center gap-2 bg-primary/10 text-primary text-xs font-medium px-4 py-1.5 rounded-full mb-6">
          <Leaf className="w-3.5 h-3.5" />
          Personalized Health Recipes
        </div>
        <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold text-foreground leading-tight">
          Cook Healthier,<br />
          <span className="text-primary">Live Better</span>
        </h1>
        <p className="text-muted-foreground text-lg mt-4 max-w-xl mx-auto leading-relaxed">
          Enter any dish and get an instant healthy version tailored to your dietary preferences, allergies, and medical conditions.
        </p>

        <form onSubmit={handleSearch} className="mt-8 max-w-lg mx-auto">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter a dish name... e.g., Chicken Biryani"
              className="pl-12 pr-32 h-14 text-base rounded-2xl border-2 border-border focus:border-primary bg-card shadow-sm" />
            
            <Button
              type="submit"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-xl h-10 px-5">
              
              Search
              <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </form>

        {/* Quick dishes */}
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <span className="text-xs text-muted-foreground mr-1 self-center">Try:</span>
          {quickDishes.map((dish) =>
          <button
            key={dish}
            onClick={() => handleQuickSearch(dish)}
            className="text-xs px-3 py-1.5 rounded-full bg-secondary text-secondary-foreground hover:bg-primary/10 hover:text-primary transition-colors">
            
              {dish}
            </button>
          )}
        </div>
      </motion.section>

      {/* Features */}
      <section className="grid sm:grid-cols-2 gap-4">
        {features.map((f, i) =>
        <motion.div
          key={f.title}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: i * 0.1 }}
          className="bg-card border border-border rounded-2xl p-6 hover:shadow-lg transition-shadow">
          
            <div className={`w-10 h-10 rounded-xl ${f.color} flex items-center justify-center mb-4`}>
              <f.icon className="w-5 h-5" />
            </div>
            <h3 className="font-heading font-semibold text-foreground">{f.title}</h3>
            <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">{f.desc}</p>
          </motion.div>
        )}
      </section>

      {/* CTA */}
      <section className="bg-primary/5 border border-primary/10 rounded-3xl p-8 text-center">
        <h2 className="font-heading text-2xl font-semibold text-foreground">Set Up Your Health Profile</h2>
        <p className="text-muted-foreground mt-2 max-w-md mx-auto text-sm">
          Add your dietary preferences, allergies, and medical conditions for personalized recipe suggestions.
        </p>
        <Link to="/profile">
          <Button className="mt-5 rounded-xl px-6">
            <User className="w-4 h-4 mr-2" />
            Go to Profile
          </Button>
        </Link>
      </section>
    </div>);

}

function User(props) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>);

}
