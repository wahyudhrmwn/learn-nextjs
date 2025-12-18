'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useFormBuilderStore, type FormField, type FieldType } from '@/store/formBuilderStore';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { 
  ArrowLeft, 
  Save, 
  Eye, 
  GripVertical, 
  Plus, 
  Trash2,
  Settings,
  Type,
  Hash,
  Mail,
  Calendar,
  File,
  Star,
  CheckSquare,
  Radio,
  List,
  ToggleLeft,
  Link as LinkIcon,
  Phone,
  Palette,
  Sliders,
  DollarSign,
  Percent,
  Tags,
  Search,
  EyeOff,
  Minus,
  Heading,
  Code,
  Image,
  PenTool,
  MapPin,
} from 'lucide-react';
import Link from 'next/link';

const FIELD_TYPES: Array<{ type: FieldType; label: string; icon: any; category?: string }> = [
  // Basic Inputs
  { type: 'text', label: 'Text', icon: Type, category: 'Basic' },
  { type: 'textarea', label: 'Textarea', icon: Type, category: 'Basic' },
  { type: 'number', label: 'Number', icon: Hash, category: 'Basic' },
  { type: 'email', label: 'Email', icon: Mail, category: 'Basic' },
  { type: 'password', label: 'Password', icon: Type, category: 'Basic' },
  { type: 'url', label: 'URL', icon: LinkIcon, category: 'Basic' },
  { type: 'phone', label: 'Phone', icon: Phone, category: 'Basic' },
  
  // Date & Time
  { type: 'date', label: 'Date', icon: Calendar, category: 'Date & Time' },
  { type: 'datetime', label: 'Date & Time', icon: Calendar, category: 'Date & Time' },
  { type: 'time', label: 'Time', icon: Calendar, category: 'Date & Time' },
  
  // Selection
  { type: 'select', label: 'Select', icon: List, category: 'Selection' },
  { type: 'multiselect', label: 'Multi Select', icon: List, category: 'Selection' },
  { type: 'radio', label: 'Radio', icon: Radio, category: 'Selection' },
  { type: 'checkbox', label: 'Checkbox', icon: CheckSquare, category: 'Selection' },
  { type: 'switch', label: 'Switch', icon: ToggleLeft, category: 'Selection' },
  { type: 'autocomplete', label: 'Autocomplete', icon: Search, category: 'Selection' },
  
  // Advanced Inputs
  { type: 'color', label: 'Color Picker', icon: Palette, category: 'Advanced' },
  { type: 'range', label: 'Range Slider', icon: Sliders, category: 'Advanced' },
  { type: 'currency', label: 'Currency', icon: DollarSign, category: 'Advanced' },
  { type: 'percentage', label: 'Percentage', icon: Percent, category: 'Advanced' },
  { type: 'tags', label: 'Tags', icon: Tags, category: 'Advanced' },
  { type: 'rating', label: 'Rating', icon: Star, category: 'Advanced' },
  
  // File & Media
  { type: 'file', label: 'File Upload', icon: File, category: 'Media' },
  { type: 'image', label: 'Image Upload', icon: Image, category: 'Media' },
  { type: 'signature', label: 'Signature', icon: PenTool, category: 'Media' },
  
  // Layout & Display
  { type: 'heading', label: 'Heading', icon: Heading, category: 'Layout' },
  { type: 'divider', label: 'Divider', icon: Minus, category: 'Layout' },
  { type: 'html', label: 'HTML Content', icon: Code, category: 'Layout' },
  { type: 'hidden', label: 'Hidden Field', icon: EyeOff, category: 'Layout' },
  
  // Composite
  { type: 'address', label: 'Address', icon: MapPin, category: 'Composite' },
];

export default function EditFormPage() {
  const params = useParams();
  const router = useRouter();
  const formId = params.id as string;
  
  const {
    getFormById,
    updateForm,
    addField,
    updateField,
    deleteField,
    reorderFields,
    setEditingFieldId,
    editingFieldId,
  } = useFormBuilderStore();

  const form = getFormById(formId);
  const [draggedFieldId, setDraggedFieldId] = useState<string | null>(null);
  const [draggedOverIndex, setDraggedOverIndex] = useState<number | null>(null);

  useEffect(() => {
    if (!form) {
      router.push('/form-builder');
    }
  }, [form, router]);

  if (!form) {
    return (
      <div className="min-h-screen bg-background p-6 flex items-center justify-center">
        <p>Form tidak ditemukan</p>
      </div>
    );
  }

  const handleAddField = (fieldType: FieldType) => {
    const defaultField: Omit<FormField, 'id' | 'order'> = {
      type: fieldType,
      label: `Field ${form.fields.length + 1}`,
      name: `field_${form.fields.length + 1}`,
      required: false,
    };

    // Selection fields
    if (fieldType === 'select' || fieldType === 'radio' || fieldType === 'multiselect' || fieldType === 'autocomplete') {
      defaultField.options = [
        { label: 'Option 1', value: 'option1' },
        { label: 'Option 2', value: 'option2' },
      ];
    }

    // Textarea
    if (fieldType === 'textarea') {
      defaultField.rows = 4;
    }

    // Rating
    if (fieldType === 'rating') {
      defaultField.maxStars = 5;
    }

    // Range slider
    if (fieldType === 'range') {
      defaultField.min = 0;
      defaultField.max = 100;
      defaultField.step = 1;
      defaultField.defaultValue = 50;
    }

    // Currency
    if (fieldType === 'currency') {
      defaultField.currency = 'IDR';
      defaultField.prefix = 'Rp';
    }

    // Percentage
    if (fieldType === 'percentage') {
      defaultField.suffix = '%';
      defaultField.min = 0;
      defaultField.max = 100;
    }

    // Color
    if (fieldType === 'color') {
      defaultField.defaultValue = '#000000';
    }

    // Heading
    if (fieldType === 'heading') {
      defaultField.level = 2;
      defaultField.label = 'Heading';
    }

    // HTML
    if (fieldType === 'html') {
      defaultField.htmlContent = '<p>HTML Content</p>';
      defaultField.label = 'HTML Content';
    }

    // Image
    if (fieldType === 'image') {
      defaultField.accept = 'image/*';
    }

    // Signature
    if (fieldType === 'signature') {
      defaultField.width = 400;
      defaultField.height = 200;
    }

    // Address
    if (fieldType === 'address') {
      defaultField.addressFields = ['street', 'city', 'province', 'postalCode'];
    }

    // Hidden field
    if (fieldType === 'hidden') {
      defaultField.label = 'Hidden Field';
      defaultField.defaultValue = '';
    }

    addField(formId, defaultField);
  };

  const handleDragStart = (fieldId: string) => {
    setDraggedFieldId(fieldId);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    setDraggedOverIndex(index);
  };

  const handleDrop = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    
    if (draggedFieldId) {
      const currentFields = [...form.fields];
      const draggedIndex = currentFields.findIndex(f => f.id === draggedFieldId);
      
      if (draggedIndex !== -1 && draggedIndex !== targetIndex) {
        const [removed] = currentFields.splice(draggedIndex, 1);
        currentFields.splice(targetIndex, 0, removed);
        
        const fieldIds = currentFields.map(f => f.id);
        reorderFields(formId, fieldIds);
      }
    }
    
    setDraggedFieldId(null);
    setDraggedOverIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedFieldId(null);
    setDraggedOverIndex(null);
  };

  const sortedFields = [...form.fields].sort((a, b) => a.order - b.order);

  return (
    <div className="min-h-screen bg-background">
      <div className="flex h-screen">
        {/* Sidebar - Field Types */}
        <div className="w-64 border-r bg-card p-4 overflow-y-auto">
          <h3 className="font-semibold mb-4">Field Types</h3>
          <div className="space-y-4">
            {['Basic', 'Date & Time', 'Selection', 'Advanced', 'Media', 'Layout', 'Composite'].map((category) => {
              const categoryFields = FIELD_TYPES.filter(f => f.category === category);
              if (categoryFields.length === 0) return null;
              
              return (
                <div key={category}>
                  <h4 className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">
                    {category}
                  </h4>
                  <div className="space-y-1">
                    {categoryFields.map((fieldType) => {
                      const Icon = fieldType.icon;
                      return (
                        <button
                          key={fieldType.type}
                          onClick={() => handleAddField(fieldType.type)}
                          className="w-full flex items-center gap-2 p-2 rounded-lg border hover:bg-accent transition-colors text-left text-sm"
                        >
                          <Icon className="h-4 w-4" />
                          <span>{fieldType.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Header */}
          <div className="border-b bg-card p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Link href="/form-builder">
                  <Button variant="ghost" size="sm">
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Kembali
                  </Button>
                </Link>
                <div>
                  <h1 className="text-xl font-bold">{form.title}</h1>
                  {form.description && (
                    <p className="text-sm text-muted-foreground">{form.description}</p>
                  )}
                </div>
              </div>
              <div className="flex gap-2">
                <Link href={`/form-builder/${formId}/preview`}>
                  <Button variant="outline">
                    <Eye className="h-4 w-4 mr-2" />
                    Preview
                  </Button>
                </Link>
                <Button
                  onClick={() => {
                    updateForm(formId, { isPublished: !form.isPublished });
                  }}
                >
                  {form.isPublished ? 'Unpublish' : 'Publish'}
                </Button>
              </div>
            </div>
          </div>

          {/* Form Builder Area */}
          <div className="flex-1 overflow-y-auto p-6">
            <div className="max-w-3xl mx-auto space-y-4">
              {sortedFields.length === 0 ? (
                <Card>
                  <CardContent className="py-12 text-center">
                    <p className="text-muted-foreground mb-4">
                      Belum ada field. Pilih field type dari sidebar untuk menambahkannya.
                    </p>
                  </CardContent>
                </Card>
              ) : (
                sortedFields.map((field, index) => (
                  <div
                    key={field.id}
                    draggable
                    onDragStart={() => handleDragStart(field.id)}
                    onDragOver={(e) => handleDragOver(e, index)}
                    onDrop={(e) => handleDrop(e, index)}
                    onDragEnd={handleDragEnd}
                    className={`
                      relative group
                      ${draggedFieldId === field.id ? 'opacity-50' : ''}
                      ${draggedOverIndex === index ? 'border-t-4 border-primary' : ''}
                    `}
                  >
                    <Card className="hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <div className="cursor-move mt-1 text-muted-foreground hover:text-foreground">
                            <GripVertical className="h-5 w-5" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-2">
                                <span className="font-medium">{field.label}</span>
                                {field.required && (
                                  <span className="text-xs text-red-500">*</span>
                                )}
                                <span className="text-xs text-muted-foreground">
                                  ({field.type})
                                </span>
                              </div>
                              <div className="flex gap-1">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => setEditingFieldId(field.id)}
                                >
                                  <Settings className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => deleteField(formId, field.id)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {field.description && <p>{field.description}</p>}
                              <p className="mt-1">Name: {field.name}</p>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Sidebar - Field Editor */}
        {editingFieldId && (
          <FieldEditor
            formId={formId}
            fieldId={editingFieldId}
            onClose={() => setEditingFieldId(null)}
          />
        )}
      </div>
    </div>
  );
}

// Field Editor Component
function FieldEditor({ 
  formId, 
  fieldId, 
  onClose 
}: { 
  formId: string; 
  fieldId: string; 
  onClose: () => void;
}) {
  const { getFieldById, updateField } = useFormBuilderStore();
  const field = getFieldById(formId, fieldId);

  if (!field) return null;

  const [formData, setFormData] = useState({
    label: field.label,
    name: field.name,
    placeholder: field.placeholder || '',
    description: field.description || '',
    required: field.required || false,
    disabled: field.disabled || false,
    defaultValue: field.defaultValue || '',
    rows: field.rows || 4,
    min: field.min,
    max: field.max,
    step: field.step,
    maxStars: field.maxStars || 5,
    options: field.options || [],
    currency: field.currency || 'IDR',
    prefix: field.prefix || '',
    suffix: field.suffix || '',
    level: field.level || 2,
    htmlContent: field.htmlContent || '',
    accept: field.accept || '',
    multiple: field.multiple || false,
    width: field.width,
    height: field.height,
    addressFields: field.addressFields || ['street', 'city', 'province', 'postalCode'],
  });

  const handleSave = () => {
    updateField(formId, fieldId, {
      ...formData,
      options: formData.options.length > 0 ? formData.options : undefined,
      min: formData.min !== undefined ? formData.min : undefined,
      max: formData.max !== undefined ? formData.max : undefined,
      step: formData.step !== undefined ? formData.step : undefined,
      currency: formData.currency || undefined,
      prefix: formData.prefix || undefined,
      suffix: formData.suffix || undefined,
      level: formData.level || undefined,
      htmlContent: formData.htmlContent || undefined,
      accept: formData.accept || undefined,
      width: formData.width || undefined,
      height: formData.height || undefined,
      addressFields: formData.addressFields || undefined,
    });
    onClose();
  };

  const handleAddOption = () => {
    setFormData({
      ...formData,
      options: [
        ...formData.options,
        { label: `Option ${formData.options.length + 1}`, value: `option${formData.options.length + 1}` },
      ],
    });
  };

  const handleUpdateOption = (index: number, updates: Partial<{ label: string; value: string | number }>) => {
    const newOptions = [...formData.options];
    newOptions[index] = { ...newOptions[index], ...updates };
    setFormData({ ...formData, options: newOptions });
  };

  const handleDeleteOption = (index: number) => {
    setFormData({
      ...formData,
      options: formData.options.filter((_, i) => i !== index),
    });
  };

  const needsOptions = ['select', 'multiselect', 'radio', 'autocomplete'].includes(field.type);
  const needsNumberProps = ['number', 'date', 'datetime', 'time', 'range', 'percentage'].includes(field.type);

  return (
    <div className="w-80 border-l bg-card p-4 overflow-y-auto">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold">Edit Field</h3>
        <Button variant="ghost" size="sm" onClick={onClose}>
          ×
        </Button>
      </div>

      <div className="space-y-4">
        <div>
          <label className="text-sm font-medium mb-1 block">Label *</label>
          <Input
            value={formData.label}
            onChange={(e) => setFormData({ ...formData, label: e.target.value })}
          />
        </div>

        <div>
          <label className="text-sm font-medium mb-1 block">Name *</label>
          <Input
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
        </div>

        <div>
          <label className="text-sm font-medium mb-1 block">Placeholder</label>
          <Input
            value={formData.placeholder}
            onChange={(e) => setFormData({ ...formData, placeholder: e.target.value })}
          />
        </div>

        <div>
          <label className="text-sm font-medium mb-1 block">Description</label>
          <Input
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />
        </div>

        <div>
          <label className="text-sm font-medium mb-1 block">Default Value</label>
          <Input
            value={formData.defaultValue}
            onChange={(e) => setFormData({ ...formData, defaultValue: e.target.value })}
          />
        </div>

        {field.type === 'textarea' && (
          <div>
            <label className="text-sm font-medium mb-1 block">Rows</label>
            <Input
              type="text"
              inputMode="numeric"
              value={formData.rows === 0 ? '' : formData.rows}
              onChange={(e) => {
                const value = e.target.value;
                if (value === '' || /^\d+$/.test(value)) {
                  setFormData({ ...formData, rows: value === '' ? 0 : parseInt(value) || 4 });
                }
              }}
              placeholder="4"
            />
          </div>
        )}

        {needsNumberProps && (
          <>
            <div>
              <label className="text-sm font-medium mb-1 block">Min</label>
              <Input
                type="text"
                inputMode="decimal"
                value={formData.min === 0 ? '' : (formData.min || '')}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value === '' || /^-?\d*\.?\d*$/.test(value)) {
                    setFormData({ ...formData, min: value === '' ? undefined : parseFloat(value) });
                  }
                }}
                placeholder="Min"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Max</label>
              <Input
                type="text"
                inputMode="decimal"
                value={formData.max === 0 ? '' : (formData.max || '')}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value === '' || /^-?\d*\.?\d*$/.test(value)) {
                    setFormData({ ...formData, max: value === '' ? undefined : parseFloat(value) });
                  }
                }}
                placeholder="Max"
              />
            </div>
            {field.type === 'number' && (
              <div>
                <label className="text-sm font-medium mb-1 block">Step</label>
                <Input
                  type="text"
                  inputMode="decimal"
                  value={formData.step === 0 ? '' : (formData.step || '')}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value === '' || /^\d*\.?\d*$/.test(value)) {
                      setFormData({ ...formData, step: value === '' ? undefined : parseFloat(value) });
                    }
                  }}
                  placeholder="Step"
                />
              </div>
            )}
          </>
        )}

        {field.type === 'rating' && (
          <div>
            <label className="text-sm font-medium mb-1 block">Max Stars</label>
            <Input
              type="text"
              inputMode="numeric"
              value={formData.maxStars === 0 ? '' : formData.maxStars}
              onChange={(e) => {
                const value = e.target.value;
                if (value === '' || /^\d+$/.test(value)) {
                  setFormData({ ...formData, maxStars: value === '' ? 0 : parseInt(value) || 5 });
                }
              }}
              placeholder="5"
            />
          </div>
        )}

        {needsOptions && (
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium">Options</label>
              <Button variant="outline" size="sm" onClick={handleAddOption}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <div className="space-y-2">
              {formData.options.map((option, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    placeholder="Label"
                    value={option.label}
                    onChange={(e) => handleUpdateOption(index, { label: e.target.value })}
                  />
                  <Input
                    placeholder="Value"
                    value={option.value}
                    onChange={(e) => handleUpdateOption(index, { value: e.target.value })}
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDeleteOption(index)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {field.type === 'currency' && (
          <div>
            <label className="text-sm font-medium mb-1 block">Currency</label>
            <Input
              value={formData.currency}
              onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
              placeholder="IDR, USD, EUR"
            />
          </div>
        )}

        {field.type === 'currency' && (
          <div>
            <label className="text-sm font-medium mb-1 block">Prefix</label>
            <Input
              value={formData.prefix}
              onChange={(e) => setFormData({ ...formData, prefix: e.target.value })}
              placeholder="Rp, $, €"
            />
          </div>
        )}

        {field.type === 'percentage' && (
          <div>
            <label className="text-sm font-medium mb-1 block">Suffix</label>
            <Input
              value={formData.suffix}
              onChange={(e) => setFormData({ ...formData, suffix: e.target.value })}
              placeholder="%"
            />
          </div>
        )}

        {field.type === 'heading' && (
          <div>
            <label className="text-sm font-medium mb-1 block">Level</label>
            <Select
              value={formData.level.toString()}
              onChange={(e) => setFormData({ ...formData, level: parseInt(e.target.value) as 1 | 2 | 3 | 4 | 5 | 6 })}
            >
              <option value={1}>H1</option>
              <option value={2}>H2</option>
              <option value={3}>H3</option>
              <option value={4}>H4</option>
              <option value={5}>H5</option>
              <option value={6}>H6</option>
            </Select>
          </div>
        )}

        {field.type === 'html' && (
          <div>
            <label className="text-sm font-medium mb-1 block">HTML Content</label>
            <textarea
              value={formData.htmlContent}
              onChange={(e) => setFormData({ ...formData, htmlContent: e.target.value })}
              rows={6}
              className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
            />
          </div>
        )}

        {(field.type === 'file' || field.type === 'image') && (
          <>
            <div>
              <label className="text-sm font-medium mb-1 block">Accept</label>
              <Input
                value={formData.accept}
                onChange={(e) => setFormData({ ...formData, accept: e.target.value })}
                placeholder="image/*, .pdf, .doc"
              />
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.multiple}
                onChange={(e) => setFormData({ ...formData, multiple: e.target.checked })}
                className="rounded"
              />
              <span className="text-sm">Multiple files</span>
            </label>
          </>
        )}

        {field.type === 'signature' && (
          <>
            <div>
              <label className="text-sm font-medium mb-1 block">Width</label>
              <Input
                type="text"
                inputMode="numeric"
                value={formData.width === 0 ? '' : (formData.width || '')}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value === '' || /^\d+$/.test(value)) {
                    setFormData({ ...formData, width: value === '' ? undefined : parseInt(value) });
                  }
                }}
                placeholder="Width"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Height</label>
              <Input
                type="text"
                inputMode="numeric"
                value={formData.height === 0 ? '' : (formData.height || '')}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value === '' || /^\d+$/.test(value)) {
                    setFormData({ ...formData, height: value === '' ? undefined : parseInt(value) });
                  }
                }}
                placeholder="Height"
              />
            </div>
          </>
        )}

        {field.type === 'range' && (
          <>
            <div>
              <label className="text-sm font-medium mb-1 block">Min</label>
              <Input
                type="text"
                inputMode="decimal"
                value={formData.min === 0 ? '' : (formData.min || '')}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value === '' || /^-?\d*\.?\d*$/.test(value)) {
                    setFormData({ ...formData, min: value === '' ? undefined : parseFloat(value) });
                  }
                }}
                placeholder="Min"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Max</label>
              <Input
                type="text"
                inputMode="decimal"
                value={formData.max === 0 ? '' : (formData.max || '')}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value === '' || /^-?\d*\.?\d*$/.test(value)) {
                    setFormData({ ...formData, max: value === '' ? undefined : parseFloat(value) });
                  }
                }}
                placeholder="Max"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Step</label>
              <Input
                type="text"
                inputMode="decimal"
                value={formData.step === 0 ? '' : (formData.step || '')}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value === '' || /^\d*\.?\d*$/.test(value)) {
                    setFormData({ ...formData, step: value === '' ? undefined : parseFloat(value) });
                  }
                }}
                placeholder="Step"
              />
            </div>
          </>
        )}

        <div className="space-y-2">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.required}
              onChange={(e) => setFormData({ ...formData, required: e.target.checked })}
              className="rounded"
            />
            <span className="text-sm">Required</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.disabled}
              onChange={(e) => setFormData({ ...formData, disabled: e.target.checked })}
              className="rounded"
            />
            <span className="text-sm">Disabled</span>
          </label>
        </div>

        <div className="flex gap-2 pt-4">
          <Button variant="outline" onClick={onClose} className="flex-1">
            Batal
          </Button>
          <Button onClick={handleSave} className="flex-1">
            <Save className="h-4 w-4 mr-2" />
            Simpan
          </Button>
        </div>
      </div>
    </div>
  );
}

