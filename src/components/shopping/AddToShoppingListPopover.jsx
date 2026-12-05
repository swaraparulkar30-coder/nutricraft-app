import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Plus, ShoppingCart, Check, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function AddToShoppingListPopover({ ingredient }) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [newListName, setNewListName] = useState('');

  const { data: lists = [] } = useQuery({
    queryKey: ['shoppingLists'],
    queryFn: () => base44.entities.ShoppingList.list('-created_date'),
  });

  const createListMutation = useMutation({
    mutationFn: (name) => base44.entities.ShoppingList.create({ name }),
    onSuccess: (newList) => {
      queryClient.invalidateQueries({ queryKey: ['shoppingLists'] });
      setNewListName('');
      addItemMutation.mutate({ listId: newList.id });
    },
  });

  const addItemMutation = useMutation({
    mutationFn: ({ listId }) =>
      base44.entities.ShoppingListItem.create({
        shopping_list_id: listId,
        ingredient,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shoppingListItems'] });
      setOpen(false);
      toast.success(`Added to shopping list`);
    },
  });

  const handleCreateAndAdd = (e) => {
    e.preventDefault();
    if (!newListName.trim()) return;
    createListMutation.mutate(newListName.trim());
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button className="w-5 h-5 rounded-md border border-primary/30 bg-primary/5 flex items-center justify-center flex-shrink-0 hover:bg-primary hover:border-primary hover:text-primary-foreground transition-all group/add ml-auto">
          <ShoppingCart className="w-3 h-3 text-primary group-hover/add:text-primary-foreground" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-56 p-2" align="end">
        <p className="text-xs text-muted-foreground px-2 py-1">Add to list:</p>
        <div className="space-y-0.5 max-h-36 overflow-y-auto">
          {lists.map((list) => (
            <button
              key={list.id}
              onClick={() => addItemMutation.mutate({ listId: list.id })}
              disabled={addItemMutation.isPending || createListMutation.isPending}
              className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-sm hover:bg-secondary transition-colors text-left"
            >
              <ShoppingCart className="w-3.5 h-3.5 text-muted-foreground" />
              <span className="flex-1 truncate">{list.name}</span>
              {addItemMutation.isPending && addItemMutation.variables?.listId === list.id && (
                <Loader2 className="w-3 h-3 animate-spin" />
              )}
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
              disabled={!newListName.trim() || createListMutation.isPending}
            >
              {createListMutation.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : <Plus className="w-3 h-3" />}
            </Button>
          </form>
        </div>
      </PopoverContent>
    </Popover>
  );
}
