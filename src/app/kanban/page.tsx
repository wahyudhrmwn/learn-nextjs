'use client';

import { useState, useCallback } from 'react';
import { useKanbanStore, Task, TaskStatus, TaskPriority, COLUMNS } from '@/store/kanbanStore';
import KanbanColumn from '@/components/kanban/KanbanColumn';
import TaskModal from '@/components/kanban/TaskModal';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import {
  KanbanSquare,
  Plus,
  Search,
  Filter,
  X,
  BarChart3,
  AlertCircle,
  Calendar,
  Users,
} from 'lucide-react';

export default function KanbanPage() {
  const {
    tasks,
    labels,
    assignees,
    editingTaskId,
    searchQuery,
    selectedPriority,
    selectedLabel,
    selectedAssignee,
    showOverdueOnly,
    draggedTaskId,
    draggedOverColumnId,
    getColumns,
    getFilteredTasks,
    getStatistics,
    setSearchQuery,
    setSelectedPriority,
    setSelectedLabel,
    setSelectedAssignee,
    setShowOverdueOnly,
    resetFilters,
    setDraggedTaskId,
    setDraggedOverColumnId,
    moveTask,
    setEditingTaskId,
    generateDummyData,
  } = useKanbanStore();

  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [initialStatus, setInitialStatus] = useState<TaskStatus | undefined>();

  const filteredTasks = getFilteredTasks();
  const columns = getColumns().map((col) => ({
    ...col,
    tasks: filteredTasks.filter((task) => task.status === col.id),
  }));
  const stats = getStatistics();

  const handleTaskEdit = useCallback((task: Task) => {
    setSelectedTask(task);
    setIsModalOpen(true);
  }, []);

  const handleAddTask = useCallback((columnId: TaskStatus) => {
    setSelectedTask(null);
    setInitialStatus(columnId);
    setIsModalOpen(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
    setSelectedTask(null);
    setInitialStatus(undefined);
    setEditingTaskId(null);
  }, [setEditingTaskId]);

  const handleDragStart = useCallback((e: React.DragEvent, task: Task) => {
    setDraggedTaskId(task.id);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', task.id);
  }, [setDraggedTaskId]);

  const handleDragEnd = useCallback(() => {
    setDraggedTaskId(null);
    setDraggedOverColumnId(null);
  }, [setDraggedTaskId, setDraggedOverColumnId]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent, columnId: TaskStatus) => {
      e.preventDefault();
      const taskId = e.dataTransfer.getData('text/plain');
      
      if (taskId && draggedTaskId === taskId) {
        moveTask(taskId, columnId);
      }
      
      setDraggedTaskId(null);
      setDraggedOverColumnId(null);
    },
    [draggedTaskId, moveTask, setDraggedTaskId, setDraggedOverColumnId]
  );

  const handleDragEnter = useCallback(
    (columnId: TaskStatus) => {
      if (draggedTaskId) {
        setDraggedOverColumnId(columnId);
      }
    },
    [draggedTaskId, setDraggedOverColumnId]
  );

  return (
    <div className="min-h-screen bg-background p-6 md:p-8">
      <div className="max-w-[1800px] mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-2 flex items-center gap-2">
            <KanbanSquare className="h-8 w-8" />
            Kanban Board
          </h1>
          <p className="text-muted-foreground">
            Kelola task dengan drag & drop, priority, labels, dan assignees
          </p>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Total Tasks</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
            </CardContent>
          </Card>

          {COLUMNS.map((col) => (
            <Card key={col.id}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">{col.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.byStatus[col.id]}</div>
              </CardContent>
            </Card>
          ))}

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-1">
                <AlertCircle className="h-4 w-4" />
                Overdue
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{stats.overdue}</div>
            </CardContent>
          </Card>
        </div>

        {/* Filter & Search */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filter & Pencarian
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <div className="md:col-span-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="text"
                    placeholder="Cari task..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              <Select
                value={selectedPriority}
                onChange={(e) => setSelectedPriority(e.target.value as TaskPriority | 'all')}
              >
                <option value="all">Semua Priority</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </Select>

              <Select
                value={selectedLabel}
                onChange={(e) => setSelectedLabel(e.target.value)}
              >
                <option value="all">Semua Label</option>
                {labels.map((label) => (
                  <option key={label.id} value={label.id}>
                    {label.name}
                  </option>
                ))}
              </Select>

              <div className="flex gap-2">
                <Select
                  value={selectedAssignee}
                  onChange={(e) => setSelectedAssignee(e.target.value)}
                >
                  <option value="all">Semua Assignee</option>
                  {assignees.map((assignee) => (
                    <option key={assignee.id} value={assignee.id}>
                      {assignee.name}
                    </option>
                  ))}
                </Select>
                {(searchQuery || selectedPriority !== 'all' || selectedLabel !== 'all' || selectedAssignee !== 'all' || showOverdueOnly) && (
                  <Button variant="outline" onClick={resetFilters} className="flex-shrink-0">
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>

            <div className="mt-4 flex items-center gap-4">
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={showOverdueOnly}
                  onChange={(e) => setShowOverdueOnly(e.target.checked)}
                  className="h-4 w-4"
                />
                <span>Tampilkan hanya overdue</span>
              </label>
              {tasks.length === 0 && (
                <Button variant="outline" onClick={generateDummyData}>
                  Generate Data Dummy
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Kanban Board */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {columns.map((column) => (
            <KanbanColumn
              key={column.id}
              columnId={column.id}
              title={column.title}
              tasks={column.tasks}
              onTaskEdit={handleTaskEdit}
              onTaskDragStart={handleDragStart}
              onTaskDragEnd={handleDragEnd}
              onTaskDrop={handleDrop}
              onTaskDragOver={handleDragOver}
              onAddTask={handleAddTask}
              isDraggedOver={draggedOverColumnId === column.id}
            />
          ))}
        </div>

        {/* Task Modal */}
        <TaskModal
          task={selectedTask}
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          initialStatus={initialStatus}
        />
      </div>
    </div>
  );
}

