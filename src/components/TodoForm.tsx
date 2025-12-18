'use client';

import { useState, useEffect } from 'react';
import { useTodoStore, type Todo } from '@/store/todoStore';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';

interface TodoFormProps {
  todo?: Todo | null;
  onCancel?: () => void;
}

export default function TodoForm({ todo, onCancel }: TodoFormProps) {
  const { addTodo, updateTodo, setEditingId } = useTodoStore();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  // Jika ada todo (edit mode), isi form dengan data todo
  useEffect(() => {
    if (todo) {
      setTitle(todo.title);
      setDescription(todo.description);
    } else {
      setTitle('');
      setDescription('');
    }
  }, [todo]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim()) {
      alert('Judul tidak boleh kosong!');
      return;
    }

    if (todo) {
      // Update mode
      updateTodo(todo.id, title.trim(), description.trim());
    } else {
      // Create mode
      addTodo(title.trim(), description.trim());
    }

    // Reset form
    setTitle('');
    setDescription('');
    if (onCancel) onCancel();
  };

  const handleCancel = () => {
    setTitle('');
    setDescription('');
    setEditingId(null);
    if (onCancel) onCancel();
  };

  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle>{todo ? 'Edit Todo' : 'Tambah Todo Baru'}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label 
              htmlFor="title" 
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
            >
              Judul
            </label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Masukkan judul todo..."
            />
          </div>

          <div className="space-y-2">
            <label 
              htmlFor="description" 
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
            >
              Deskripsi
            </label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Masukkan deskripsi todo..."
              rows={3}
            />
          </div>

          <div className="flex gap-2">
            <Button type="submit" className="flex-1">
              {todo ? 'Update' : 'Tambah'}
            </Button>
            
            {todo && (
              <Button
                type="button"
                onClick={handleCancel}
                variant="outline"
                className="flex-1"
              >
                Batal
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

