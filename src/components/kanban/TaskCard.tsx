'use client';

import { Task, TaskPriority } from '@/store/kanbanStore';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Calendar, 
  Users, 
  AlertCircle, 
  Clock,
  Tag,
} from 'lucide-react';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDragStart: (e: React.DragEvent, task: Task) => void;
  onDragEnd: () => void;
}

const priorityColors: Record<TaskPriority, string> = {
  low: 'bg-blue-100 text-blue-800 border-blue-300',
  medium: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  high: 'bg-orange-100 text-orange-800 border-orange-300',
  critical: 'bg-red-100 text-red-800 border-red-300',
};

const priorityIcons: Record<TaskPriority, string> = {
  low: '🔵',
  medium: '🟡',
  high: '🟠',
  critical: '🔴',
};

export default function TaskCard({ task, onEdit, onDragStart, onDragEnd }: TaskCardProps) {
  const getDueDateInfo = () => {
    if (!task.dueDate) return null;
    
    const dueDate = new Date(task.dueDate);
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    dueDate.setHours(0, 0, 0, 0);
    
    const timeDiff = dueDate.getTime() - now.getTime();
    const daysDiff = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));
    
    const isPast = timeDiff < 0;
    const isToday = daysDiff === 0;
    
    if (isPast && !isToday) {
      return {
        text: `${Math.abs(daysDiff)} hari terlambat`,
        className: 'text-red-600 bg-red-50 border-red-200',
        urgent: true,
      };
    }
    
    if (isToday) {
      return {
        text: 'Hari ini',
        className: 'text-orange-600 bg-orange-50 border-orange-200',
        urgent: true,
      };
    }
    
    if (daysDiff <= 3) {
      return {
        text: `${daysDiff} hari lagi`,
        className: 'text-yellow-600 bg-yellow-50 border-yellow-200',
        urgent: true,
      };
    }
    
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const formattedDate = `${dueDate.getDate()} ${months[dueDate.getMonth()]}`;
    
    return {
      text: formattedDate,
      className: 'text-muted-foreground bg-muted border-border',
      urgent: false,
    };
  };

  const dueDateInfo = getDueDateInfo();

  return (
    <Card
      draggable
      onDragStart={(e) => onDragStart(e, task)}
      onDragEnd={onDragEnd}
      onClick={() => onEdit(task)}
      className="p-4 mb-3 cursor-move hover:shadow-md transition-shadow cursor-pointer group relative"
    >
      <div className="space-y-3">
        {/* Header dengan Priority */}
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-sm flex-1 line-clamp-2 group-hover:text-primary transition-colors">
            {task.title}
          </h3>
          <div className="flex items-center gap-1 flex-shrink-0">
            <span className="text-xs" title={`Priority: ${task.priority}`}>
              {priorityIcons[task.priority]}
            </span>
          </div>
        </div>

        {/* Description */}
        {task.description && (
          <p className="text-xs text-muted-foreground line-clamp-2">
            {task.description}
          </p>
        )}

        {/* Labels */}
        {task.labels.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {task.labels.slice(0, 3).map((label) => (
              <Badge
                key={label.id}
                variant="outline"
                className="text-xs px-2 py-0"
                style={{
                  borderColor: label.color,
                  color: label.color,
                  backgroundColor: `${label.color}15`,
                }}
              >
                <Tag className="h-2.5 w-2.5 mr-1" />
                {label.name}
              </Badge>
            ))}
            {task.labels.length > 3 && (
              <Badge variant="outline" className="text-xs px-2 py-0">
                +{task.labels.length - 3}
              </Badge>
            )}
          </div>
        )}

        {/* Footer dengan Due Date dan Assignees */}
        <div className="flex items-center justify-between gap-2 pt-2 border-t">
          {dueDateInfo && (
            <div className={`flex items-center gap-1 text-xs px-2 py-1 rounded border ${dueDateInfo.className}`}>
              <Calendar className="h-3 w-3" />
              <span className="font-medium">{dueDateInfo.text}</span>
            </div>
          )}
          
          {task.assignees.length > 0 && (
            <div className="flex items-center gap-1">
              <Users className="h-3 w-3 text-muted-foreground" />
              <div className="flex -space-x-2">
                {task.assignees.slice(0, 3).map((assignee, idx) => (
                  <div
                    key={assignee.id}
                    className="w-6 h-6 rounded-full bg-primary/10 border-2 border-background flex items-center justify-center text-xs"
                    title={assignee.name}
                    style={{ zIndex: 10 - idx }}
                  >
                    {assignee.avatar || assignee.name.charAt(0).toUpperCase()}
                  </div>
                ))}
                {task.assignees.length > 3 && (
                  <div className="w-6 h-6 rounded-full bg-muted border-2 border-background flex items-center justify-center text-xs">
                    +{task.assignees.length - 3}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

      </div>
    </Card>
  );
}

