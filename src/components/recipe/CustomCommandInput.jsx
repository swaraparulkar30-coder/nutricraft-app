import React, { useState } from 'react';
import { MessageSquare, Send, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

export default function CustomCommandInput({ onCommand, isProcessing }) {
  const [command, setCommand] = useState('');
  const [warning, setWarning] = useState(null);
  const [pendingCommand, setPendingCommand] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!command.trim() || isProcessing) return;

    const result = await onCommand(command.trim(), false);

    if (result?.warning) {
      setWarning(result.warning);
      setPendingCommand(command.trim());
    } else {
      setCommand('');
    }
  };

  const handleConfirm = async () => {
    if (pendingCommand) {
      await onCommand(pendingCommand, true);
      setCommand('');
      setPendingCommand(null);
      setWarning(null);
    }
  };

  return (
    <>
      <div className="bg-card border border-border rounded-2xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <MessageSquare className="w-4 h-4 text-primary" />
          <h4 className="text-sm font-semibold text-foreground">Customize Recipe</h4>
        </div>
        <p className="text-xs text-muted-foreground mb-3">
          Give commands in plain English, e.g., "Replace cauliflower rice with white basmati rice" or "Remove all dairy"
        </p>
        <form onSubmit={handleSubmit} className="flex gap-2">
          <Input
            value={command}
            onChange={(e) => setCommand(e.target.value)}
            placeholder="Type your customization..."
            className="flex-1 rounded-xl"
            disabled={isProcessing}
          />
          <Button type="submit" disabled={isProcessing || !command.trim()} className="rounded-xl px-4">
            {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </Button>
        </form>
      </div>

      <AlertDialog open={!!warning} onOpenChange={() => setWarning(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="font-heading">⚠️ Health Alert</AlertDialogTitle>
            <AlertDialogDescription className="text-sm leading-relaxed">
              {warning}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => { setWarning(null); setPendingCommand(null); }}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirm} className="bg-amber-500 hover:bg-amber-600">
              I Understand, Proceed
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
