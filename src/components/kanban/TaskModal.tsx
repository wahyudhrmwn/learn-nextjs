'use client';

import { useState, useEffect, useMemo } from 'react';
import { Task, TaskStatus, TaskPriority, TaskLabel, TaskAssignee, useKanbanStore, COLUMNS } from '@/store/kanbanStore';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { X, Calendar, Users, Tag, MessageSquare, Trash2 } from 'lucide-react';

interface TaskModalProps {
  task: Task | null;
  isOpen: boolean;
  onClose: () => void;
  initialStatus?: TaskStatus;
}

export default function TaskModal({ task, isOpen, onClose, initialStatus }: TaskModalProps) {
  const {
    labels,
    assignees,
    addTask,
    updateTask,
    deleteTask,
    addComment,
    deleteComment,
    getTaskById,
  } = useKanbanStore();

  // Get tasks from store to ensure reactive updates when comments are added
  const tasks = useKanbanStore((state) => state.tasks);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: (initialStatus || 'todo') as TaskStatus,
    priority: 'medium' as TaskPriority,
    selectedLabels: [] as string[],
    selectedAssignees: [] as string[],
    dueDate: '',
  });

  const [newComment, setNewComment] = useState('');
  const [showComments, setShowComments] = useState(false);

  // Get latest task from store to ensure reactive updates
  // This will automatically update when tasks array changes (including when comments are added)
  const displayTask = useMemo(() => {
    return task ? tasks.find((t) => t.id === task.id) || task : null;
  }, [task, tasks]);

  // Only update formData when task.id changes or modal opens/closes, not when comments change
  useEffect(() => {
    if (displayTask) {
      setFormData({
        title: displayTask.title,
        description: displayTask.description,
        status: displayTask.status,
        priority: displayTask.priority,
        selectedLabels: displayTask.labels.map((l) => l.id),
        selectedAssignees: displayTask.assignees.map((a) => a.id),
        dueDate: displayTask.dueDate ? new Date(displayTask.dueDate).toISOString().split('T')[0] : '',
      });
      setShowComments(true);
    } else {
      setFormData({
        title: '',
        description: '',
        status: initialStatus || 'todo',
        priority: 'medium',
        selectedLabels: [],
        selectedAssignees: [],
        dueDate: '',
      });
      setShowComments(false);
    }
    setNewComment('');
  }, [task?.id, initialStatus, isOpen]); // Only depend on task.id, not the whole displayTask

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      alert('Judul task tidak boleh kosong!');
      return;
    }

    const taskLabels = labels.filter((l) => formData.selectedLabels.includes(l.id));
    const taskAssignees = assignees.filter((a) => formData.selectedAssignees.includes(a.id));

    const taskData = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      status: formData.status,
      priority: formData.priority,
      labels: taskLabels,
      assignees: taskAssignees,
      dueDate: formData.dueDate ? new Date(formData.dueDate) : undefined,
      createdBy: 'current-user',
    };

    if (displayTask) {
      updateTask(displayTask.id, taskData);
    } else {
      addTask(taskData);
    }

    onClose();
  };

  const handleDelete = () => {
    if (displayTask && confirm('Apakah Anda yakin ingin menghapus task ini?')) {
      deleteTask(displayTask.id);
      onClose();
    }
  };

  const handleAddComment = () => {
    if (!newComment.trim() || !displayTask) return;

    addComment(displayTask.id, {
      userId: 'current-user',
      userName: 'You',
      content: newComment.trim(),
    });

    setNewComment('');
    // Comment akan otomatis muncul karena displayTask akan update dari store
  };

  const toggleLabel = (labelId: string) => {
    setFormData((prev) => ({
      ...prev,
      selectedLabels: prev.selectedLabels.includes(labelId)
        ? prev.selectedLabels.filter((id) => id !== labelId)
        : [...prev.selectedLabels, labelId],
    }));
  };

  const toggleAssignee = (assigneeId: string) => {
    setFormData((prev) => ({
      ...prev,
      selectedAssignees: prev.selectedAssignees.includes(assigneeId)
        ? prev.selectedAssignees.filter((id) => id !== assigneeId)
        : [...prev.selectedAssignees, assigneeId],
    }));
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <CardHeader className="flex-shrink-0 border-b">
          <div className="flex items-center justify-between">
            <CardTitle>{displayTask ? 'Edit Task' : 'Tambah Task Baru'}</CardTitle>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>

        <CardContent className="flex-1 overflow-y-auto p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Title */}
            <div>
              <label className="text-sm font-medium mb-2 block">
                Judul Task <span className="text-red-500">*</span>
              </label>
              <Input
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Masukkan judul task..."
                required
              />
            </div>

            {/* Description */}
            <div>
              <label className="text-sm font-medium mb-2 block">Deskripsi</label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Masukkan deskripsi task..."
                rows={4}
              />
            </div>

            {/* Status & Priority */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Status</label>
                <Select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as TaskStatus })}
                >
                  {COLUMNS.map((col) => (
                    <option key={col.id} value={col.id}>
                      {col.title}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Priority</label>
                <Select
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: e.target.value as TaskPriority })}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </Select>
              </div>
            </div>

            {/* Due Date */}
            <div>
              <DateInput
                label="Due Date"
                value={formData.dueDate}
                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
              />
            </div>

            {/* Labels */}
            <div>
              <label className="text-sm font-medium mb-2 block flex items-center gap-2">
                <Tag className="h-4 w-4" />
                Labels
              </label>
              <div className="flex flex-wrap gap-2">
                {labels.map((label) => (
                  <Badge
                    key={label.id}
                    variant={formData.selectedLabels.includes(label.id) ? 'default' : 'outline'}
                    className="cursor-pointer"
                    style={
                      formData.selectedLabels.includes(label.id)
                        ? {
                            backgroundColor: label.color,
                            borderColor: label.color,
                            color: 'white',
                          }
                        : {
                            borderColor: label.color,
                            color: label.color,
                          }
                    }
                    onClick={() => toggleLabel(label.id)}
                  >
                    {label.name}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Assignees */}
            <div>
              <label className="text-sm font-medium mb-2 block flex items-center gap-2">
                <Users className="h-4 w-4" />
                Assignees
              </label>
              <div className="flex flex-wrap gap-2">
                {assignees.map((assignee) => (
                  <Badge
                    key={assignee.id}
                    variant={formData.selectedAssignees.includes(assignee.id) ? 'default' : 'outline'}
                    className="cursor-pointer"
                    onClick={() => toggleAssignee(assignee.id)}
                  >
                    {assignee.avatar && <span className="mr-1">{assignee.avatar}</span>}
                    {assignee.name}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Comments Section (only for existing tasks) */}
            {displayTask && (
              <div className="border-t pt-4">
                <div className="flex items-center justify-between mb-3">
                  <label className="text-sm font-medium flex items-center gap-2">
                    <MessageSquare className="h-4 w-4" />
                    Comments ({displayTask.comments.length})
                  </label>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowComments(!showComments)}
                  >
                    {showComments ? 'Hide' : 'Show'}
                  </Button>
                </div>

                {showComments && (
                  <div className="space-y-3 mb-3">
                    {displayTask.comments.map((comment) => (
                      <div key={comment.id} className="bg-muted p-3 rounded-lg">
                        <div className="flex items-start justify-between mb-1">
                          <span className="text-sm font-medium">{comment.userName}</span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => deleteComment(displayTask.id, comment.id)}
                            className="h-6 w-6 p-0"
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                        <p className="text-sm text-muted-foreground">{comment.content}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {new Date(comment.createdAt).toLocaleString('id-ID')}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex gap-2">
                  <Input
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Tambah komentar..."
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleAddComment();
                      }
                    }}
                  />
                  <Button type="button" onClick={handleAddComment} disabled={!newComment.trim()}>
                    Add
                  </Button>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-2 pt-4 border-t">
              <Button type="submit" className="flex-1">
                {displayTask ? 'Update Task' : 'Tambah Task'}
              </Button>
              {displayTask && (
                <Button type="button" variant="destructive" onClick={handleDelete}>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Hapus
                </Button>
              )}
              <Button type="button" variant="outline" onClick={onClose}>
                Batal
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

