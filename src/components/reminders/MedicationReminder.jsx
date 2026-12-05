import React, { useEffect, useState, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Pill, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function MedicationReminder() {
  const [currentReminder, setCurrentReminder] = useState(null);
  const checkedRef = useRef(new Set());

  const { data: profiles } = useQuery({
    queryKey: ['userProfile'],
    queryFn: () => base44.entities.UserProfile.list(),
    initialData: [],
  });

  const profile = profiles[0];

  useEffect(() => {
    if (!profile?.medication_reminders_enabled || !profile?.medications?.length) return;

    const check = () => {
      const now = new Date();
      const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

      profile.medications.forEach((med) => {
        const key = `${med.name}-${med.time}-${now.toDateString()}`;
        if (med.time === currentTime && !checkedRef.current.has(key)) {
          checkedRef.current.add(key);
          setCurrentReminder(med);
          setTimeout(() => setCurrentReminder(null), 10000);
        }
      });
    };

    const interval = setInterval(check, 30000);
    check();
    return () => clearInterval(interval);
  }, [profile?.medication_reminders_enabled, profile?.medications]);

  return (
    <AnimatePresence>
      {currentReminder && (
        <motion.div
          initial={{ opacity: 0, y: -60 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -60 }}
          className="fixed top-4 left-4 z-[100] bg-amber-50 border border-amber-200 rounded-2xl p-4 pr-10 shadow-xl max-w-sm"
        >
          <button onClick={() => setCurrentReminder(null)} className="absolute top-3 right-3 text-amber-400 hover:text-amber-600">
            <X className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center">
              <Pill className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <p className="font-medium text-amber-900 text-sm">Medication Reminder 💊</p>
              <p className="text-xs text-amber-700 mt-0.5">
                Time to take <strong>{currentReminder.name}</strong>
              </p>
              {currentReminder.notes && (
                <p className="text-xs text-amber-600 mt-0.5">{currentReminder.notes}</p>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
