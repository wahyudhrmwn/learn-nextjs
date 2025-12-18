'use client';

import { useState } from 'react';
import { useWorkflowStore } from '@/store/workflowStore';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Copy, 
  Play, 
  BarChart3, 
  Workflow,
  CheckCircle2,
  XCircle,
  Download,
  Settings,
} from 'lucide-react';
import Link from 'next/link';

export default function WorkflowBuilderPage() {
  const {
    workflows,
    searchQuery,
    showEnabledOnly,
    setSearchQuery,
    setShowEnabledOnly,
    resetFilters,
    getFilteredWorkflows,
    deleteWorkflow,
    duplicateWorkflow,
    generateDummyData,
  } = useWorkflowStore();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newWorkflowName, setNewWorkflowName] = useState('');
  const [newWorkflowDescription, setNewWorkflowDescription] = useState('');

  const filteredWorkflows = getFilteredWorkflows();

  const handleCreateWorkflow = () => {
    if (!newWorkflowName.trim()) return;

    useWorkflowStore.getState().addWorkflow({
      name: newWorkflowName,
      description: newWorkflowDescription || undefined,
      nodes: [],
      edges: [],
      settings: {
        enabled: false,
      },
      createdBy: 'current-user',
    });

    setNewWorkflowName('');
    setNewWorkflowDescription('');
    setShowCreateModal(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus workflow ini?')) {
      deleteWorkflow(id);
    }
  };

  const handleDuplicate = (id: string) => {
    duplicateWorkflow(id);
  };

  return (
    <div className="min-h-screen bg-background p-6 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-3xl font-bold mb-2">Workflow Automation Builder</h1>
              <p className="text-muted-foreground">
                Buat automation workflow dengan visual builder yang powerful
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => generateDummyData()}
              >
                Generate Dummy Data
              </Button>
              <Button onClick={() => setShowCreateModal(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Buat Workflow Baru
              </Button>
            </div>
          </div>

          {/* Search & Filter */}
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Cari workflow..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={showEnabledOnly}
                  onChange={(e) => setShowEnabledOnly(e.target.checked)}
                  className="rounded"
                />
                Hanya yang Enabled
              </label>
              {(searchQuery || showEnabledOnly) && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={resetFilters}
                >
                  Reset
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Workflows Grid */}
        {filteredWorkflows.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Workflow className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold mb-2">Belum ada workflow</h3>
              <p className="text-muted-foreground mb-4">
                {searchQuery || showEnabledOnly
                  ? 'Tidak ada workflow yang sesuai dengan filter Anda'
                  : 'Mulai dengan membuat workflow baru atau generate dummy data'}
              </p>
              {!searchQuery && !showEnabledOnly && (
                <Button onClick={() => setShowCreateModal(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Buat Workflow Pertama
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredWorkflows.map((workflow) => (
              <Card key={workflow.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <CardTitle className="text-lg">{workflow.name}</CardTitle>
                        {workflow.settings.enabled ? (
                          <CheckCircle2 className="h-4 w-4 text-green-500" title="Enabled" />
                        ) : (
                          <XCircle className="h-4 w-4 text-gray-400" title="Disabled" />
                        )}
                      </div>
                      {workflow.description && (
                        <CardDescription className="line-clamp-2">
                          {workflow.description}
                        </CardDescription>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* Stats */}
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Workflow className="h-4 w-4" />
                        <span>{workflow.nodes.length} Nodes</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <BarChart3 className="h-4 w-4" />
                        <span>{workflow.executionCount} Executions</span>
                      </div>
                    </div>

                    {workflow.lastExecutedAt && (
                      <p className="text-xs text-muted-foreground">
                        Last run: {new Date(workflow.lastExecutedAt).toLocaleString('id-ID')}
                      </p>
                    )}

                    {/* Actions */}
                    <div className="flex flex-wrap gap-2">
                      <Link href={`/workflow-builder/${workflow.id}/edit`} className="flex-1">
                        <Button variant="outline" size="sm" className="w-full">
                          <Edit className="h-4 w-4 mr-2" />
                          Edit
                        </Button>
                      </Link>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDuplicate(workflow.id)}
                        title="Duplicate"
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(workflow.id)}
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>

                    {/* Last Updated */}
                    <p className="text-xs text-muted-foreground">
                      Updated: {new Date(workflow.updatedAt).toLocaleDateString('id-ID')}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Create Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <Card className="w-full max-w-md">
              <CardHeader>
                <CardTitle>Buat Workflow Baru</CardTitle>
                <CardDescription>
                  Masukkan informasi dasar untuk workflow Anda
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Nama Workflow *
                  </label>
                  <Input
                    placeholder="Contoh: Auto Email Notification"
                    value={newWorkflowName}
                    onChange={(e) => setNewWorkflowName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleCreateWorkflow();
                    }}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Deskripsi (Opsional)
                  </label>
                  <Input
                    placeholder="Deskripsi singkat tentang workflow ini"
                    value={newWorkflowDescription}
                    onChange={(e) => setNewWorkflowDescription(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleCreateWorkflow();
                    }}
                  />
                </div>
                <div className="flex gap-2 justify-end">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowCreateModal(false);
                      setNewWorkflowName('');
                      setNewWorkflowDescription('');
                    }}
                  >
                    Batal
                  </Button>
                  <Button onClick={handleCreateWorkflow}>
                    Buat Workflow
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}

