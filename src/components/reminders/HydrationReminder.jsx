import React, { useEffect, useState, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Droplets, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function HydrationReminder() {
  const [show, setShow] = useState(false);
  const timerRef = useRef(null);

  const { data: profiles } = useQuery({
    queryKey: ['userProfile'],
    queryFn: () => base44.entities.UserProfile.list(),
    initialData: [],
  });

  const profile = profiles[0];

  useEffect(() => {
    if (!profile?.hydration_enabled || !profile?.hydration_reminder_interval) return;

    const interval = profile.hydration_reminder_interval * 60 * 1000;

    timerRef.current = setInterval(() => {
      setShow(true);
      setTimeout(() => setShow(false), 8000);
    }, interval);

    return () => clearInterval(timerRef.current);
  }, [profile?.hydration_enabled, profile?.hydration_reminder_interval]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: -60 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -60 }}
          className="fixed top-4 right-4 z-[100] bg-blue-50 border border-blue-200 rounded-2xl p-4 pr-10 shadow-xl max-w-sm"
        >
          <button onClick={() => setShow(false)} className="absolute top-3 right-3 text-blue-400 hover:text-blue-600">
            <X className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
              <Droplets className="w-5 h-5 text-blue-500" />
            </div>
            <div>
              <p className="font-medium text-blue-900 text-sm">Time to Hydrate! 💧</p>
              <p className="text-xs text-blue-600 mt-0.5">Drink a glass of water to stay healthy.</p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
