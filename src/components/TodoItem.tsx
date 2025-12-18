'use client';

import { useTodoStore, type Todo } from '@/store/todoStore';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { Pencil, Trash2 } from 'lucide-react';

interface TodoItemProps {
  todo: Todo;
}

export default function TodoItem({ todo }: TodoItemProps) {
  const { deleteTodo, toggleTodo, setEditingId, editingId } = useTodoStore();
  const isEditing = editingId === todo.id;

  const handleEdit = () => {
    setEditingId(todo.id);
  };

  const handleDelete = () => {
    if (confirm('Apakah Anda yakin ingin menghapus todo ini?')) {
      deleteTodo(todo.id);
    }
  };

  const handleToggle = () => {
    toggleTodo(todo.id);
  };

  return (
    <Card 
      className={`transition-all duration-200 ${
        todo.completed 
          ? 'opacity-75 border-l-4 border-l-primary' 
          : 'border-l-4 border-l-primary'
      }`}
    >
      <CardContent className="pt-6">
        <div className="flex items-start gap-3">
          {/* Checkbox */}
          <div className="mt-1">
            <Checkbox
              checked={todo.completed}
              onChange={handleToggle}
              className="cursor-pointer"
            />
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <h3 
              className={`text-lg font-semibold mb-1 ${
                todo.completed 
                  ? 'line-through text-muted-foreground' 
                  : ''
              }`}
            >
              {todo.title}
            </h3>
            
            {todo.description && (
              <p 
                className={`text-sm mb-2 ${
                  todo.completed 
                    ? 'line-through text-muted-foreground' 
                    : 'text-muted-foreground'
                }`}
              >
                {todo.description}
              </p>
            )}

            <p className="text-xs text-muted-foreground">
              Dibuat: {new Date(todo.createdAt).toLocaleString('id-ID')}
            </p>
          </div>

          {/* Actions */}
          {!isEditing && (
            <div className="flex gap-2">
              <Button
                onClick={handleEdit}
                variant="outline"
                size="sm"
                className="gap-2"
              >
                <Pencil className="h-4 w-4" />
                Edit
              </Button>
              <Button
                onClick={handleDelete}
                variant="destructive"
                size="sm"
                className="gap-2 text-white"
              >
                <Trash2 className="h-4 w-4 text-white" />
                Hapus
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

