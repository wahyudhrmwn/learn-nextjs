'use client';

import { useState } from 'react';
import { useApiTesterStore, type HttpMethod, type ContentType } from '@/store/apiTesterStore';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select } from '@/components/ui/select';
import {
  Send,
  Plus,
  Trash2,
  Copy,
  Play,
  Square,
  Globe,
  Settings,
  FileText,
  X,
  CheckCircle2,
  XCircle,
  Clock,
} from 'lucide-react';

const HTTP_METHODS: HttpMethod[] = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'];
const CONTENT_TYPES: { value: ContentType; label: string }[] = [
  { value: 'application/json', label: 'JSON' },
  { value: 'application/xml', label: 'XML' },
  { value: 'application/x-www-form-urlencoded', label: 'Form URL Encoded' },
  { value: 'text/plain', label: 'Text Plain' },
  { value: 'multipart/form-data', label: 'Multipart Form' },
];

export default function ApiTesterPage() {
  const {
    requests,
    activeRequestId,
    response,
    isRequesting,
    createRequest,
    updateRequest,
    deleteRequest,
    duplicateRequest,
    setActiveRequest,
    addHeader,
    updateHeader,
    removeHeader,
    addQueryParam,
    updateQueryParam,
    removeQueryParam,
    executeRequest,
    getActiveRequest,
  } = useApiTesterStore();

  const [newHeaderKey, setNewHeaderKey] = useState('');
  const [newHeaderValue, setNewHeaderValue] = useState('');
  const [newParamKey, setNewParamKey] = useState('');
  const [newParamValue, setNewParamValue] = useState('');

  const activeRequest = getActiveRequest();

  const handleAddHeader = () => {
    if (!activeRequest || !newHeaderKey.trim()) return;
    addHeader(activeRequest.id, newHeaderKey, newHeaderValue);
    setNewHeaderKey('');
    setNewHeaderValue('');
  };

  const handleAddQueryParam = () => {
    if (!activeRequest || !newParamKey.trim()) return;
    addQueryParam(activeRequest.id, newParamKey, newParamValue);
    setNewParamKey('');
    setNewParamValue('');
  };

  const getStatusColor = (status: number) => {
    if (status >= 200 && status < 300) return 'text-green-500';
    if (status >= 300 && status < 400) return 'text-yellow-500';
    if (status >= 400) return 'text-red-500';
    return 'text-gray-500';
  };

  return (
    <div className="min-h-screen bg-background p-6 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Globe className="h-8 w-8" />
              API Tester
            </h1>
            <p className="text-muted-foreground mt-2">
              Test API endpoints dengan berbagai HTTP methods dan custom headers
            </p>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => createRequest()} variant="outline">
              <Plus className="h-4 w-4 mr-2" />
              New Request
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Panel - Request List */}
          <div className="lg:col-span-1 space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Requests</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {requests.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      No requests yet
                    </p>
                  ) : (
                    requests.map((req) => (
                      <div
                        key={req.id}
                        className={`flex items-center justify-between p-3 border rounded-lg cursor-pointer hover:bg-muted/50 ${
                          req.id === activeRequestId ? 'bg-primary/10 border-primary' : ''
                        }`}
                        onClick={() => setActiveRequest(req.id)}
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <Badge variant="outline">{req.method}</Badge>
                            <p className="text-sm font-medium truncate">{req.name}</p>
                          </div>
                          <p className="text-xs text-muted-foreground truncate mt-1">
                            {req.url || 'No URL'}
                          </p>
                        </div>
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0"
                            onClick={(e) => {
                              e.stopPropagation();
                              duplicateRequest(req.id);
                            }}
                          >
                            <Copy className="h-3 w-3" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteRequest(req.id);
                            }}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Panel - Request Editor & Response */}
          <div className="lg:col-span-2 space-y-6">
            {activeRequest ? (
              <>
                {/* Request Editor */}
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>Request</CardTitle>
                      <div className="flex gap-2">
                        <Input
                          value={activeRequest.name}
                          onChange={(e) =>
                            updateRequest(activeRequest.id, { name: e.target.value })
                          }
                          className="w-48"
                          placeholder="Request name"
                        />
                        <Button
                          onClick={() => executeRequest(activeRequest.id)}
                          disabled={isRequesting || !activeRequest.url}
                        >
                          {isRequesting ? (
                            <>
                              <Square className="h-4 w-4 mr-2" />
                              Cancel
                            </>
                          ) : (
                            <>
                              <Play className="h-4 w-4 mr-2" />
                              Send
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Method & URL */}
                    <div className="flex gap-2">
                      <Select
                        value={activeRequest.method}
                        onChange={(e) =>
                          updateRequest(activeRequest.id, {
                            method: e.target.value as HttpMethod,
                          })
                        }
                      >
                        {HTTP_METHODS.map((method) => (
                          <option key={method} value={method}>
                            {method}
                          </option>
                        ))}
                      </Select>
                      <Input
                        value={activeRequest.url}
                        onChange={(e) =>
                          updateRequest(activeRequest.id, { url: e.target.value })
                        }
                        placeholder="https://api.example.com/endpoint"
                        className="flex-1"
                      />
                    </div>

                    {/* Query Parameters */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-sm font-medium">Query Parameters</label>
                        <div className="flex gap-2">
                          <Input
                            placeholder="Key"
                            value={newParamKey}
                            onChange={(e) => setNewParamKey(e.target.value)}
                            className="w-32"
                            onKeyPress={(e) => e.key === 'Enter' && handleAddQueryParam()}
                          />
                          <Input
                            placeholder="Value"
                            value={newParamValue}
                            onChange={(e) => setNewParamValue(e.target.value)}
                            className="w-32"
                            onKeyPress={(e) => e.key === 'Enter' && handleAddQueryParam()}
                          />
                          <Button onClick={handleAddQueryParam} size="sm">
                            Add
                          </Button>
                        </div>
                      </div>
                      <div className="space-y-2">
                        {activeRequest.queryParams.map((param, idx) => (
                          <div key={idx} className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={param.enabled}
                              onChange={(e) =>
                                updateQueryParam(activeRequest.id, idx, {
                                  enabled: e.target.checked,
                                })
                              }
                              className="rounded"
                            />
                            <Input
                              value={param.key}
                              onChange={(e) =>
                                updateQueryParam(activeRequest.id, idx, { key: e.target.value })
                              }
                              placeholder="Key"
                              className="flex-1"
                            />
                            <Input
                              value={param.value}
                              onChange={(e) =>
                                updateQueryParam(activeRequest.id, idx, { value: e.target.value })
                              }
                              placeholder="Value"
                              className="flex-1"
                            />
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => removeQueryParam(activeRequest.id, idx)}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Headers */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-sm font-medium">Headers</label>
                        <div className="flex gap-2">
                          <Input
                            placeholder="Key"
                            value={newHeaderKey}
                            onChange={(e) => setNewHeaderKey(e.target.value)}
                            className="w-32"
                            onKeyPress={(e) => e.key === 'Enter' && handleAddHeader()}
                          />
                          <Input
                            placeholder="Value"
                            value={newHeaderValue}
                            onChange={(e) => setNewHeaderValue(e.target.value)}
                            className="w-32"
                            onKeyPress={(e) => e.key === 'Enter' && handleAddHeader()}
                          />
                          <Button onClick={handleAddHeader} size="sm">
                            Add
                          </Button>
                        </div>
                      </div>
                      <div className="space-y-2">
                        {activeRequest.headers.map((header, idx) => (
                          <div key={idx} className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={header.enabled}
                              onChange={(e) =>
                                updateHeader(activeRequest.id, idx, {
                                  enabled: e.target.checked,
                                })
                              }
                              className="rounded"
                            />
                            <Input
                              value={header.key}
                              onChange={(e) =>
                                updateHeader(activeRequest.id, idx, { key: e.target.value })
                              }
                              placeholder="Key"
                              className="flex-1"
                            />
                            <Input
                              value={header.value}
                              onChange={(e) =>
                                updateHeader(activeRequest.id, idx, { value: e.target.value })
                              }
                              placeholder="Value"
                              className="flex-1"
                            />
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => removeHeader(activeRequest.id, idx)}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Body */}
                    {['POST', 'PUT', 'PATCH'].includes(activeRequest.method) && (
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <label className="text-sm font-medium">Body</label>
                          <Select
                            value={activeRequest.contentType}
                            onChange={(e) =>
                              updateRequest(activeRequest.id, {
                                contentType: e.target.value as ContentType,
                              })
                            }
                            className="text-sm"
                          >
                            {CONTENT_TYPES.map((type) => (
                              <option key={type.value} value={type.value}>
                                {type.label}
                              </option>
                            ))}
                          </Select>
                        </div>
                        <textarea
                          value={activeRequest.body}
                          onChange={(e) =>
                            updateRequest(activeRequest.id, { body: e.target.value })
                          }
                          placeholder="Request body..."
                          className="w-full h-40 p-3 font-mono text-sm border rounded-md resize-none"
                        />
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Response */}
                {response && (
                  <Card>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle>Response</CardTitle>
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm text-muted-foreground">
                              {response.time.toFixed(0)}ms
                            </span>
                          </div>
                          <Badge
                            className={
                              getStatusColor(response.status) + ' bg-transparent border-current'
                            }
                          >
                            {response.status} {response.statusText}
                          </Badge>
                          <span className="text-sm text-muted-foreground">
                            {(response.size / 1024).toFixed(2)} KB
                          </span>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {/* Response Headers */}
                        <div>
                          <h4 className="text-sm font-medium mb-2">Headers</h4>
                          <div className="bg-muted p-3 rounded text-xs font-mono max-h-32 overflow-y-auto">
                            {Object.entries(response.headers).map(([key, value]) => (
                              <div key={key} className="mb-1">
                                <span className="font-semibold">{key}:</span> {value}
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Response Body */}
                        <div>
                          <h4 className="text-sm font-medium mb-2">Body</h4>
                          <pre className="bg-muted p-4 rounded text-xs font-mono overflow-x-auto max-h-96 overflow-y-auto">
                            {response.body}
                          </pre>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </>
            ) : (
              <Card>
                <CardContent className="py-12 text-center">
                  <Globe className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                  <p className="text-muted-foreground">
                    No request selected. Create a new request to get started.
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

