'use client';

import { useTodoStore } from '@/store/todoStore';
import TodoItem from './TodoItem';
import TodoForm from './TodoForm';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckSquare2, Square, ListTodo } from 'lucide-react';

export default function TodoList() {
  const { todos, editingId, getTodoById } = useTodoStore();
  const editingTodo = editingId ? getTodoById(editingId) : null;

  // Filter todos berdasarkan status
  const activeTodos = todos.filter((todo) => !todo.completed);
  const completedTodos = todos.filter((todo) => todo.completed);

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-6">
      <div className="mb-8 text-center">
        <h1 className="text-3xl md:text-4xl font-bold mb-2 flex items-center justify-center gap-2">
          <ListTodo className="h-8 w-8" />
          Todo List dengan Zustand
        </h1>
        <p className="text-muted-foreground">
          Kelola tugas Anda dengan mudah menggunakan CRUD sederhana
        </p>
      </div>

      {/* Form untuk Create/Edit */}
      <TodoForm 
        todo={editingTodo} 
        onCancel={() => {}}
      />

      {/* Statistik */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Todo</p>
                <p className="text-2xl font-bold mt-1">{todos.length}</p>
              </div>
              <ListTodo className="h-8 w-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Aktif</p>
                <p className="text-2xl font-bold mt-1">{activeTodos.length}</p>
              </div>
              <Square className="h-8 w-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Selesai</p>
                <p className="text-2xl font-bold mt-1">{completedTodos.length}</p>
              </div>
              <CheckSquare2 className="h-8 w-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* List Todo Aktif */}
      {activeTodos.length > 0 && (
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-4">
            <h2 className="text-xl font-semibold">Todo Aktif</h2>
            <Badge variant="secondary">{activeTodos.length}</Badge>
          </div>
          <div className="space-y-3">
            {activeTodos.map((todo) => (
              <TodoItem key={todo.id} todo={todo} />
            ))}
          </div>
        </div>
      )}

      {/* List Todo Selesai */}
      {completedTodos.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <h2 className="text-xl font-semibold">Todo Selesai</h2>
            <Badge variant="secondary">{completedTodos.length}</Badge>
          </div>
          <div className="space-y-3">
            {completedTodos.map((todo) => (
              <TodoItem key={todo.id} todo={todo} />
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {todos.length === 0 && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-12">
              <ListTodo className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-lg font-medium mb-2">Belum ada todo</p>
              <p className="text-muted-foreground">
                Tambahkan todo baru di atas untuk memulai! 🎉
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

