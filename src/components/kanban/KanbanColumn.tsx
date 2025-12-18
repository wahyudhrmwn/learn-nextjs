'use client';

import { Task, TaskStatus } from '@/store/kanbanStore';
import TaskCard from './TaskCard';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface KanbanColumnProps {
  columnId: TaskStatus;
  title: string;
  tasks: Task[];
  onTaskEdit: (task: Task) => void;
  onTaskDragStart: (e: React.DragEvent, task: Task) => void;
  onTaskDragEnd: () => void;
  onTaskDrop: (e: React.DragEvent, columnId: TaskStatus) => void;
  onTaskDragOver: (e: React.DragEvent) => void;
  onAddTask: (columnId: TaskStatus) => void;
  isDraggedOver: boolean;
}

export default function KanbanColumn({
  columnId,
  title,
  tasks,
  onTaskEdit,
  onTaskDragStart,
  onTaskDragEnd,
  onTaskDrop,
  onTaskDragOver,
  onAddTask,
  isDraggedOver,
}: KanbanColumnProps) {
  return (
    <div className="flex-1 min-w-[280px]">
      <Card className="h-full flex flex-col">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CardTitle className="text-base font-semibold">{title}</CardTitle>
              <Badge variant="secondary" className="text-xs">
                {tasks.length}
              </Badge>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onAddTask(columnId)}
              className="h-7 w-7 p-0"
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent
          className={`flex-1 overflow-y-auto space-y-2 p-3 ${
            isDraggedOver ? 'bg-primary/5 border-2 border-dashed border-primary rounded-lg' : ''
          }`}
          onDrop={(e) => onTaskDrop(e, columnId)}
          onDragOver={onTaskDragOver}
        >
          {tasks.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-sm">
              <p>No tasks</p>
              <p className="text-xs mt-1">Drag tasks here</p>
            </div>
          ) : (
            tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onEdit={onTaskEdit}
                onDragStart={onTaskDragStart}
                onDragEnd={onTaskDragEnd}
              />
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}

