import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Droplets, Pill, Plus, Trash2, Clock, ToggleLeft, ToggleRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

export default function Reminders() {
  const queryClient = useQueryClient();

  const { data: profiles } = useQuery({
    queryKey: ['userProfile'],
    queryFn: () => base44.entities.UserProfile.list(),
    initialData: [],
  });

  const profile = profiles[0];

  const [hydrationEnabled, setHydrationEnabled] = useState(false);
  const [hydrationInterval, setHydrationInterval] = useState('60');
  const [medEnabled, setMedEnabled] = useState(false);
  const [medications, setMedications] = useState([]);
  const [newMed, setNewMed] = useState({ name: '', time: '', notes: '' });

  useEffect(() => {
    if (profile) {
      setHydrationEnabled(profile.hydration_enabled || false);
      setHydrationInterval(String(profile.hydration_reminder_interval || 60));
      setMedEnabled(profile.medication_reminders_enabled || false);
      setMedications(profile.medications || []);
    }
  }, [profile]);

  const saveProfile = async (updates) => {
    if (profile) {
      await base44.entities.UserProfile.update(profile.id, updates);
    } else {
      await base44.entities.UserProfile.create(updates);
    }
    queryClient.invalidateQueries({ queryKey: ['userProfile'] });
    toast.success('Settings saved!');
  };

  const handleHydrationToggle = (val) => {
    setHydrationEnabled(val);
    saveProfile({ hydration_enabled: val, hydration_reminder_interval: parseInt(hydrationInterval) });
  };

  const handleIntervalChange = (val) => {
    setHydrationInterval(val);
    saveProfile({ hydration_reminder_interval: parseInt(val) });
  };

  const handleMedToggle = (val) => {
    setMedEnabled(val);
    saveProfile({ medication_reminders_enabled: val });
  };

  const addMedication = () => {
    if (!newMed.name || !newMed.time) {
      toast.error('Please enter medication name and time');
      return;
    }
    const updated = [...medications, newMed];
    setMedications(updated);
    setNewMed({ name: '', time: '', notes: '' });
    saveProfile({ medications: updated });
  };

  const removeMedication = (index) => {
    const updated = medications.filter((_, i) => i !== index);
    setMedications(updated);
    saveProfile({ medications: updated });
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl font-bold text-foreground">Reminders</h1>
        <p className="text-muted-foreground text-sm mt-1">Stay on top of hydration and medications</p>
      </div>

      {/* Hydration */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card border border-border rounded-2xl p-6"
      >
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
            <Droplets className="w-5 h-5 text-blue-500" />
          </div>
          <div className="flex-1">
            <h2 className="font-heading font-semibold text-foreground">Hydration Reminders</h2>
            <p className="text-xs text-muted-foreground">Get reminded to drink water regularly</p>
          </div>
          <Switch checked={hydrationEnabled} onCheckedChange={handleHydrationToggle} />
        </div>

        {hydrationEnabled && (
          <div className="flex items-center gap-3 pl-13">
            <Label className="text-sm text-muted-foreground whitespace-nowrap">Remind every</Label>
            <Select value={hydrationInterval} onValueChange={handleIntervalChange}>
              <SelectTrigger className="w-32 rounded-xl">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="15">15 min</SelectItem>
                <SelectItem value="30">30 min</SelectItem>
                <SelectItem value="45">45 min</SelectItem>
                <SelectItem value="60">1 hour</SelectItem>
                <SelectItem value="90">1.5 hours</SelectItem>
                <SelectItem value="120">2 hours</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}
      </motion.div>

      {/* Medications */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-card border border-border rounded-2xl p-6"
      >
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
            <Pill className="w-5 h-5 text-amber-600" />
          </div>
          <div className="flex-1">
            <h2 className="font-heading font-semibold text-foreground">Medication Reminders</h2>
            <p className="text-xs text-muted-foreground">Never miss a dose</p>
          </div>
          <Switch checked={medEnabled} onCheckedChange={handleMedToggle} />
        </div>

        {medEnabled && (
          <div className="space-y-4">
            {/* Existing medications */}
            {medications.length > 0 && (
              <div className="space-y-2">
                {medications.map((med, i) => (
                  <div key={i} className="flex items-center gap-3 bg-secondary/50 rounded-xl px-4 py-3">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">{med.name}</p>
                      <p className="text-xs text-muted-foreground">{med.time}{med.notes ? ` · ${med.notes}` : ''}</p>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => removeMedication(i)} className="text-muted-foreground hover:text-destructive h-8 w-8">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}

            {/* Add medication */}
            <div className="grid sm:grid-cols-4 gap-2 pt-2">
              <Input
                value={newMed.name}
                onChange={(e) => setNewMed({ ...newMed, name: e.target.value })}
                placeholder="Medication name"
                className="rounded-xl"
              />
              <Input
                type="time"
                value={newMed.time}
                onChange={(e) => setNewMed({ ...newMed, time: e.target.value })}
                className="rounded-xl"
              />
              <Input
                value={newMed.notes}
                onChange={(e) => setNewMed({ ...newMed, notes: e.target.value })}
                placeholder="Notes (optional)"
                className="rounded-xl"
              />
              <Button onClick={addMedication} className="rounded-xl">
                <Plus className="w-4 h-4 mr-1" /> Add
              </Button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
