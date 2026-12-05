import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ShoppingCart, Plus, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function AddAllToShoppingListPopover({ ingredients, recipeName }) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [newListName, setNewListName] = useState('');
  const [adding, setAdding] = useState(false);

  const { data: lists = [] } = useQuery({
    queryKey: ['shoppingLists'],
    queryFn: () => base44.entities.ShoppingList.list('-created_date'),
  });

  const handleAddAll = async (listId) => {
    setAdding(true);
    const items = ingredients.map((ing) => ({
      shopping_list_id: listId,
      ingredient: typeof ing === 'string' ? ing : `${ing.amount || ''} ${ing.unit || ''} ${ing.name || ''}`.trim(),
      source_recipe: recipeName || null,
    }));
    await base44.entities.ShoppingListItem.bulkCreate(items);
    queryClient.invalidateQueries({ queryKey: ['shoppingListItems'] });
    setAdding(false);
    setOpen(false);
    toast.success(`Added ${items.length} ingredients to list`);
  };

  const handleCreateAndAdd = async (e) => {
    e.preventDefault();
    if (!newListName.trim()) return;
    setAdding(true);
    const newList = await base44.entities.ShoppingList.create({ name: newListName.trim() });
    queryClient.invalidateQueries({ queryKey: ['shoppingLists'] });
    const items = ingredients.map((ing) => ({
      shopping_list_id: newList.id,
      ingredient: typeof ing === 'string' ? ing : `${ing.amount || ''} ${ing.unit || ''} ${ing.name || ''}`.trim(),
      source_recipe: recipeName || null,
    }));
    await base44.entities.ShoppingListItem.bulkCreate(items);
    queryClient.invalidateQueries({ queryKey: ['shoppingListItems'] });
    setAdding(false);
    setOpen(false);
    setNewListName('');
    toast.success(`Created list with ${items.length} ingredients`);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="rounded-xl gap-1.5 text-xs" disabled={adding}>
          {adding ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <ShoppingCart className="w-3.5 h-3.5" />
          )}
          Add all to list
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-56 p-2" align="end">
        <p className="text-xs text-muted-foreground px-2 py-1">Add to list:</p>
        <div className="space-y-0.5 max-h-36 overflow-y-auto">
          {lists.map((list) => (
            <button
              key={list.id}
              onClick={() => handleAddAll(list.id)}
              disabled={adding}
              className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-sm hover:bg-secondary transition-colors text-left"
            >
              <ShoppingCart className="w-3.5 h-3.5 text-muted-foreground" />
              <span className="flex-1 truncate">{list.name}</span>
            </button>
          ))}
        </div>
        <div className="border-t border-border mt-2 pt-2">
          <form onSubmit={handleCreateAndAdd} className="flex gap-1">
            <Input
              value={newListName}
              onChange={(e) => setNewListName(e.target.value)}
              placeholder="New list..."
              className="h-8 text-xs rounded-lg"
            />
            <Button
              type="submit"
              size="sm"
              variant="ghost"
              className="h-8 w-8 p-0 rounded-lg"
              disabled={!newListName.trim() || adding}
            >
              <Plus className="w-3 h-3" />
            </Button>
          </form>
        </div>
      </PopoverContent>
    </Popover>
  );
}
