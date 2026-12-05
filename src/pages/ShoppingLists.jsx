import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Trash2, Check, ShoppingCart, Loader2, ChevronDown, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export default function ShoppingLists() {
  const queryClient = useQueryClient();
  const [newListName, setNewListName] = useState('');
  const [newItemIngredient, setNewItemIngredient] = useState('');
  const [addingToListId, setAddingToListId] = useState(null);
  const [expandedLists, setExpandedLists] = useState({});

  const { data: lists = [], isLoading: listsLoading } = useQuery({
    queryKey: ['shoppingLists'],
    queryFn: () => base44.entities.ShoppingList.list('-created_date'),
  });

  const { data: items = [], isLoading: itemsLoading } = useQuery({
    queryKey: ['shoppingListItems'],
    queryFn: () => base44.entities.ShoppingListItem.list('created_date'),
  });

  const createListMutation = useMutation({
    mutationFn: (name) => base44.entities.ShoppingList.create({ name }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shoppingLists'] });
      setNewListName('');
      toast.success('Shopping list created!');
    },
  });

  const deleteListMutation = useMutation({
    mutationFn: (listId) => base44.entities.ShoppingList.delete(listId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shoppingLists'] });
      queryClient.invalidateQueries({ queryKey: ['shoppingListItems'] });
      toast.success('Shopping list deleted');
    },
  });

  const addItemMutation = useMutation({
    mutationFn: ({ listId, ingredient, source }) =>
      base44.entities.ShoppingListItem.create({
        shopping_list_id: listId,
        ingredient,
        source_recipe: source || null,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shoppingListItems'] });
      setNewItemIngredient('');
      setAddingToListId(null);
    },
  });

  const toggleItemMutation = useMutation({
    mutationFn: ({ id, checked }) => base44.entities.ShoppingListItem.update(id, { checked }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shoppingListItems'] });
    },
  });

  const deleteItemMutation = useMutation({
    mutationFn: (id) => base44.entities.ShoppingListItem.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shoppingListItems'] });
    },
  });

  const getItemsForList = (listId) => items.filter((item) => item.shopping_list_id === listId);

  const toggleExpand = (listId) => {
    setExpandedLists((prev) => ({ ...prev, [listId]: !prev[listId] }));
  };

  const handleCreateList = (e) => {
    e.preventDefault();
    if (!newListName.trim()) return;
    createListMutation.mutate(newListName.trim());
  };

  const handleAddItem = (listId, e) => {
    e.preventDefault();
    if (!newItemIngredient.trim()) return;
    addItemMutation.mutate({ listId, ingredient: newItemIngredient.trim() });
  };

  const isLoading = listsLoading || itemsLoading;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center">
          <ShoppingCart className="w-5 h-5 text-accent" />
        </div>
        <div>
          <h2 className="font-heading text-2xl font-bold text-foreground">Shopping Lists</h2>
          <p className="text-sm text-muted-foreground">Manage your grocery lists</p>
        </div>
      </div>

      {/* Create new list */}
      <form onSubmit={handleCreateList} className="flex gap-2">
        <Input
          value={newListName}
          onChange={(e) => setNewListName(e.target.value)}
          placeholder="New shopping list name..."
          className="rounded-xl h-12 flex-1"
          disabled={createListMutation.isPending}
        />
        <Button type="submit" className="rounded-xl h-12 px-5" disabled={!newListName.trim() || createListMutation.isPending}>
          {createListMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
          <span className="hidden sm:inline ml-1">Create</span>
        </Button>
      </form>

      {/* Lists */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
      ) : lists.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-16 h-16 rounded-2xl bg-secondary flex items-center justify-center mx-auto mb-4">
            <ShoppingCart className="w-7 h-7 text-muted-foreground" />
          </div>
          <h3 className="font-heading text-lg font-medium text-foreground">No shopping lists yet</h3>
          <p className="text-sm text-muted-foreground mt-1">Create a list or add ingredients from recipes</p>
        </div>
      ) : (
        <div className="space-y-3">
          <AnimatePresence>
            {lists.map((list) => {
              const listItems = getItemsForList(list.id);
              const uncheckedCount = listItems.filter((i) => !i.checked).length;
              const isExpanded = expandedLists[list.id] !== false;

              return (
                <motion.div
                  key={list.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="bg-card border border-border rounded-2xl overflow-hidden"
                >
                  {/* List header */}
                  <button
                    onClick={() => toggleExpand(list.id)}
                    className="w-full flex items-center justify-between px-5 py-4 hover:bg-muted/40 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      {isExpanded ? (
                        <ChevronDown className="w-4 h-4 text-muted-foreground" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-muted-foreground" />
                      )}
                      <h3 className="font-heading font-semibold text-foreground">{list.name}</h3>
                      <span className="text-xs text-muted-foreground bg-secondary rounded-full px-2 py-0.5">
                        {uncheckedCount} item{uncheckedCount !== 1 ? 's' : ''}
                      </span>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-muted-foreground hover:text-destructive rounded-xl"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteListMutation.mutate(list.id);
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </button>

                  {/* List items */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 pb-4 space-y-1.5">
                          {listItems.length === 0 ? (
                            <p className="text-sm text-muted-foreground py-3 text-center">No items yet</p>
                          ) : (
                            listItems.map((item) => (
                              <div
                                key={item.id}
                                className="flex items-center gap-3 py-2 px-3 rounded-xl hover:bg-secondary/50 group transition-colors"
                              >
                                <button
                                  onClick={() => toggleItemMutation.mutate({ id: item.id, checked: !item.checked })}
                                  className={cn(
                                    'w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 transition-all',
                                    item.checked
                                      ? 'bg-primary border-primary'
                                      : 'border-muted-foreground/30 hover:border-primary/50'
                                  )}
                                >
                                  {item.checked && <Check className="w-3 h-3 text-primary-foreground" />}
                                </button>
                                <div className="flex-1 min-w-0">
                                  <span
                                    className={cn(
                                      'text-sm',
                                      item.checked && 'line-through text-muted-foreground'
                                    )}
                                  >
                                    {item.ingredient}
                                  </span>
                                  {item.source_recipe && (
                                    <span className="text-xs text-muted-foreground ml-2">({item.source_recipe})</span>
                                  )}
                                </div>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="w-7 h-7 rounded-lg opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive"
                                  onClick={() => deleteItemMutation.mutate(item.id)}
                                >
                                  <Trash2 className="w-3 h-3" />
                                </Button>
                              </div>
                            ))
                          )}

                          {/* Add item inline */}
                          <form
                            onSubmit={(e) => handleAddItem(list.id, e)}
                            className="flex gap-2 pt-2"
                          >
                            <Input
                              value={addingToListId === list.id ? newItemIngredient : ''}
                              onChange={(e) => {
                                setAddingToListId(list.id);
                                setNewItemIngredient(e.target.value);
                              }}
                              onFocus={() => setAddingToListId(list.id)}
                              placeholder="Add ingredient..."
                              className="rounded-xl h-9 text-sm"
                            />
                            <Button
                              type="submit"
                              size="sm"
                              variant="ghost"
                              className="rounded-xl h-9"
                              disabled={!newItemIngredient.trim() || addingToListId !== list.id}
                            >
                              <Plus className="w-4 h-4" />
                            </Button>
                          </form>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
