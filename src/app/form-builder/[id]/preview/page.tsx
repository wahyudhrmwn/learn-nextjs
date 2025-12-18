'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useFormBuilderStore } from '@/store/formBuilderStore';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import SignaturePad from '@/components/form-builder/SignaturePad';

export default function PreviewFormPage() {
  const params = useParams();
  const router = useRouter();
  const formId = params.id as string;
  
  const { getFormById, addSubmission } = useFormBuilderStore();
  const form = getFormById(formId);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    if (!form) {
      router.push('/form-builder');
    } else {
      // Initialize form data with default values
      const initialData: Record<string, any> = {};
      form.fields.forEach(field => {
        if (field.defaultValue !== undefined) {
          initialData[field.name] = field.defaultValue;
        }
      });
      setFormData(initialData);
    }
  }, [form, router]);

  if (!form) {
    return (
      <div className="min-h-screen bg-background p-6 flex items-center justify-center">
        <p>Form tidak ditemukan</p>
      </div>
    );
  }

  const validateField = (field: any, value: any): string | null => {
    if (field.required && (value === null || value === undefined || value === '')) {
      return `${field.label} wajib diisi`;
    }

    if (field.validation) {
      for (const rule of field.validation) {
        if (rule.type === 'required' && !value) {
          return rule.message || `${field.label} wajib diisi`;
        }
        if (rule.type === 'minLength' && value && value.length < (rule.value as number)) {
          return rule.message || `Minimal ${rule.value} karakter`;
        }
        if (rule.type === 'maxLength' && value && value.length > (rule.value as number)) {
          return rule.message || `Maksimal ${rule.value} karakter`;
        }
        if (rule.type === 'email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          return rule.message || 'Format email tidak valid';
        }
        if (rule.type === 'min' && value && Number(value) < (rule.value as number)) {
          return rule.message || `Minimal ${rule.value}`;
        }
        if (rule.type === 'max' && value && Number(value) > (rule.value as number)) {
          return rule.message || `Maksimal ${rule.value}`;
        }
      }
    }

    return null;
  };

  const handleChange = (fieldName: string, value: any) => {
    setFormData(prev => ({ ...prev, [fieldName]: value }));
    
    // Clear error for this field
    if (errors[fieldName]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[fieldName];
        return newErrors;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate all fields
    const newErrors: Record<string, string> = {};
    form.fields.forEach(field => {
      const error = validateField(field, formData[field.name]);
      if (error) {
        newErrors[field.name] = error;
      }
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    addSubmission({
      formId: form.id,
      data: formData,
    });

    setIsSubmitting(false);
    setIsSubmitted(true);
  };

  const renderField = (field: any) => {
    const value = formData[field.name];
    const error = errors[field.name];
    const isDisabled = field.disabled;

    switch (field.type) {
      case 'text':
      case 'email':
      case 'password':
      case 'url':
      case 'phone':
        return (
          <Input
            type={field.type === 'url' ? 'url' : field.type === 'phone' ? 'tel' : field.type}
            placeholder={field.placeholder}
            value={value || ''}
            onChange={(e) => handleChange(field.name, e.target.value)}
            disabled={isDisabled}
            className={error ? 'border-red-500' : ''}
          />
        );

      case 'number':
        return (
          <Input
            type="text"
            inputMode="decimal"
            placeholder={field.placeholder}
            value={value === 0 ? '' : (value || '')}
            onChange={(e) => {
              const val = e.target.value;
              if (val === '' || /^-?\d*\.?\d*$/.test(val)) {
                const numValue = val === '' ? '' : parseFloat(val);
                if (field.min !== undefined && numValue !== '' && numValue < field.min) return;
                if (field.max !== undefined && numValue !== '' && numValue > field.max) return;
                handleChange(field.name, numValue);
              }
            }}
            disabled={isDisabled}
            className={error ? 'border-red-500' : ''}
          />
        );

      case 'textarea':
        return (
          <textarea
            placeholder={field.placeholder}
            value={value || ''}
            onChange={(e) => handleChange(field.name, e.target.value)}
            rows={field.rows || 4}
            disabled={isDisabled}
            className={`flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 ${error ? 'border-red-500' : ''}`}
          />
        );

      case 'select':
        return (
          <Select
            value={value || ''}
            onChange={(e) => handleChange(field.name, e.target.value)}
            disabled={isDisabled}
            className={error ? 'border-red-500' : ''}
          >
            <option value="">Pilih...</option>
            {field.options?.map((opt: any, idx: number) => (
              <option key={idx} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </Select>
        );

      case 'multiselect':
        return (
          <div className="space-y-2">
            {field.options?.map((opt: any, idx: number) => (
              <label key={idx} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Array.isArray(value) && value.includes(opt.value)}
                  onChange={(e) => {
                    const currentValues = Array.isArray(value) ? value : [];
                    if (e.target.checked) {
                      handleChange(field.name, [...currentValues, opt.value]);
                    } else {
                      handleChange(field.name, currentValues.filter((v: any) => v !== opt.value));
                    }
                  }}
                  disabled={isDisabled}
                  className="rounded"
                />
                <span className="text-sm">{opt.label}</span>
              </label>
            ))}
          </div>
        );

      case 'radio':
        return (
          <div className="space-y-2">
            {field.options?.map((opt: any, idx: number) => (
              <label key={idx} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name={field.name}
                  value={opt.value}
                  checked={value === opt.value}
                  onChange={(e) => handleChange(field.name, e.target.value)}
                  disabled={isDisabled}
                />
                <span className="text-sm">{opt.label}</span>
              </label>
            ))}
          </div>
        );

      case 'checkbox':
        return (
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={value || false}
              onChange={(e) => handleChange(field.name, e.target.checked)}
              disabled={isDisabled}
              className="rounded"
            />
            <span className="text-sm">{field.label}</span>
          </label>
        );

      case 'switch':
        return (
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={value || false}
              onChange={(e) => handleChange(field.name, e.target.checked)}
              disabled={isDisabled}
              className="rounded"
            />
            <span className="text-sm">{field.label}</span>
          </label>
        );

      case 'date':
      case 'datetime':
      case 'time':
        return (
          <Input
            type={field.type === 'datetime' ? 'datetime-local' : field.type}
            value={value || ''}
            onChange={(e) => handleChange(field.name, e.target.value)}
            disabled={isDisabled}
            className={error ? 'border-red-500' : ''}
          />
        );

      case 'file':
        return (
          <Input
            type="file"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                handleChange(field.name, file.name);
              }
            }}
            disabled={isDisabled}
            accept={field.accept}
            multiple={field.multiple}
            className={error ? 'border-red-500' : ''}
          />
        );

      case 'rating':
        const maxStars = field.maxStars || 5;
        return (
          <div className="flex gap-1">
            {Array.from({ length: maxStars }).map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleChange(field.name, idx + 1)}
                disabled={isDisabled}
                className={`text-2xl ${value && idx < value ? 'text-yellow-400' : 'text-gray-300'} hover:text-yellow-400 transition-colors disabled:opacity-50`}
              >
                ★
              </button>
            ))}
          </div>
        );

      case 'color':
        return (
          <div className="flex items-center gap-3">
            <Input
              type="color"
              value={value || '#000000'}
              onChange={(e) => handleChange(field.name, e.target.value)}
              disabled={isDisabled}
              className="w-20 h-10 cursor-pointer"
            />
            <Input
              type="text"
              value={value || '#000000'}
              onChange={(e) => handleChange(field.name, e.target.value)}
              disabled={isDisabled}
              placeholder="#000000"
              className={error ? 'border-red-500' : ''}
            />
          </div>
        );

      case 'range':
        return (
          <div className="space-y-2">
            <input
              type="range"
              min={field.min || 0}
              max={field.max || 100}
              step={field.step || 1}
              value={value || field.min || 0}
              onChange={(e) => handleChange(field.name, parseFloat(e.target.value))}
              disabled={isDisabled}
              className="w-full"
            />
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>{field.min || 0}</span>
              <span className="font-medium">{value || field.min || 0}</span>
              <span>{field.max || 100}</span>
            </div>
          </div>
        );

      case 'currency':
        return (
          <div className="relative">
            {field.prefix && (
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                {field.prefix}
              </span>
            )}
            <Input
              type="text"
              inputMode="decimal"
              placeholder={field.placeholder}
              value={value === 0 ? '' : (value || '')}
              onChange={(e) => {
                const val = e.target.value;
                if (val === '' || /^-?\d*\.?\d*$/.test(val)) {
                  const numValue = val === '' ? '' : parseFloat(val);
                  if (field.min !== undefined && numValue !== '' && numValue < field.min) return;
                  if (field.max !== undefined && numValue !== '' && numValue > field.max) return;
                  handleChange(field.name, numValue);
                }
              }}
              disabled={isDisabled}
              className={`${field.prefix ? 'pl-12' : ''} ${error ? 'border-red-500' : ''}`}
            />
            {field.currency && (
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                {field.currency}
              </span>
            )}
          </div>
        );

      case 'percentage':
        return (
          <div className="relative">
            <Input
              type="text"
              inputMode="decimal"
              placeholder={field.placeholder}
              value={value === 0 ? '' : (value || '')}
              onChange={(e) => {
                const val = e.target.value;
                if (val === '' || /^\d*\.?\d*$/.test(val)) {
                  const numValue = val === '' ? '' : parseFloat(val);
                  const min = field.min || 0;
                  const max = field.max || 100;
                  if (numValue !== '' && numValue < min) return;
                  if (numValue !== '' && numValue > max) return;
                  handleChange(field.name, numValue);
                }
              }}
              disabled={isDisabled}
              className={`${field.suffix ? 'pr-8' : ''} ${error ? 'border-red-500' : ''}`}
            />
            {field.suffix && (
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                {field.suffix}
              </span>
            )}
          </div>
        );

      case 'tags':
        const tags = Array.isArray(value) ? value : value ? [value] : [];
        return (
          <div className="space-y-2">
            <div className="flex flex-wrap gap-2">
              {tags.map((tag: string, idx: number) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1 px-2 py-1 bg-primary/10 text-primary rounded-md text-sm"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => {
                      const newTags = tags.filter((_: any, i: number) => i !== idx);
                      handleChange(field.name, newTags);
                    }}
                    disabled={isDisabled}
                    className="hover:text-red-500"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
            <Input
              type="text"
              placeholder="Tekan Enter untuk menambah tag"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && e.currentTarget.value.trim()) {
                  e.preventDefault();
                  handleChange(field.name, [...tags, e.currentTarget.value.trim()]);
                  e.currentTarget.value = '';
                }
              }}
              disabled={isDisabled}
              className={error ? 'border-red-500' : ''}
            />
          </div>
        );

      case 'autocomplete':
        const autocompleteValue = String(value || '');
        const filteredOptions = field.options?.filter((opt: any) =>
          opt.label.toLowerCase().includes(autocompleteValue.toLowerCase())
        ) || [];
        
        return (
          <div className="relative">
            <Input
              type="text"
              placeholder={field.placeholder}
              value={autocompleteValue}
              onChange={(e) => {
                handleChange(field.name, e.target.value);
                const matched = field.options?.find((opt: any) => 
                  opt.label.toLowerCase() === e.target.value.toLowerCase()
                );
                if (matched) {
                  handleChange(field.name, matched.value);
                }
              }}
              disabled={isDisabled}
              className={error ? 'border-red-500' : ''}
            />
            {autocompleteValue && filteredOptions.length > 0 && (
              <div className="absolute z-10 w-full mt-1 bg-card border rounded-md shadow-lg max-h-48 overflow-y-auto">
                {filteredOptions.map((opt: any, idx: number) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      handleChange(field.name, opt.value);
                    }}
                    className="w-full text-left px-3 py-2 hover:bg-accent text-sm"
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        );

      case 'image':
        return (
          <div className="space-y-2">
            <Input
              type="file"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  handleChange(field.name, file.name);
                }
              }}
              disabled={isDisabled}
              accept={field.accept || 'image/*'}
              multiple={field.multiple}
              className={error ? 'border-red-500' : ''}
            />
            {value && (
              <p className="text-sm text-muted-foreground">Selected: {value}</p>
            )}
          </div>
        );

      case 'signature':
        return (
          <SignaturePad
            width={field.width}
            height={field.height || 200}
            value={value}
            onChange={(signatureData) => handleChange(field.name, signatureData)}
            disabled={isDisabled}
          />
        );

      case 'address':
        const addressFields = field.addressFields || ['street', 'city', 'province', 'postalCode'];
        return (
          <div className="space-y-3 border rounded-md p-4">
            {addressFields.map((addrField: string) => (
              <div key={addrField}>
                <label className="text-sm font-medium mb-1 block capitalize">
                  {addrField.replace(/([A-Z])/g, ' $1').trim()}
                </label>
                <Input
                  type="text"
                  value={value?.[addrField] || ''}
                  onChange={(e) => {
                    handleChange(field.name, {
                      ...(value || {}),
                      [addrField]: e.target.value,
                    });
                  }}
                  disabled={isDisabled}
                  className={error ? 'border-red-500' : ''}
                />
              </div>
            ))}
          </div>
        );

      case 'heading':
        const HeadingTag = `h${field.level || 2}` as keyof JSX.IntrinsicElements;
        return (
          <HeadingTag className={`font-bold ${
            field.level === 1 ? 'text-4xl' :
            field.level === 2 ? 'text-3xl' :
            field.level === 3 ? 'text-2xl' :
            field.level === 4 ? 'text-xl' :
            field.level === 5 ? 'text-lg' :
            'text-base'
          }`}>
            {field.label}
          </HeadingTag>
        );

      case 'divider':
        return <hr className="my-4 border-t" />;

      case 'html':
        return (
          <div
            dangerouslySetInnerHTML={{ __html: field.htmlContent || '' }}
            className="prose max-w-none"
          />
        );

      case 'hidden':
        return (
          <Input
            type="hidden"
            value={value || field.defaultValue || ''}
            onChange={(e) => handleChange(field.name, e.target.value)}
          />
        );

      default:
        return <Input disabled value={value || ''} />;
    }
  };

  const sortedFields = [...form.fields].sort((a, b) => a.order - b.order);

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardContent className="py-12 text-center">
              <CheckCircle2 className="h-16 w-16 mx-auto mb-4 text-green-500" />
              <h2 className="text-2xl font-bold mb-2">Form Berhasil Dikirim!</h2>
              <p className="text-muted-foreground mb-6">
                {form.settings.successMessage}
              </p>
              <div className="flex gap-2 justify-center">
                <Link href="/form-builder">
                  <Button variant="outline">Kembali ke Form Builder</Button>
                </Link>
                <Button onClick={() => {
                  setIsSubmitted(false);
                  setFormData({});
                  setErrors({});
                }}>
                  Kirim Lagi
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <Link href={`/form-builder/${formId}/edit`}>
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Kembali ke Editor
            </Button>
          </Link>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{form.title}</CardTitle>
            {form.description && (
              <CardDescription>{form.description}</CardDescription>
            )}
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {sortedFields.map((field) => {
                // Skip rendering untuk hidden, heading, divider, html (tidak perlu label)
                if (field.type === 'hidden') {
                  return (
                    <div key={field.id}>
                      {renderField(field)}
                    </div>
                  );
                }
                
                if (field.type === 'heading' || field.type === 'divider' || field.type === 'html') {
                  return (
                    <div key={field.id}>
                      {renderField(field)}
                    </div>
                  );
                }

                return (
                  <div key={field.id}>
                    <label className="text-sm font-medium mb-2 block">
                      {field.label}
                      {field.required && <span className="text-red-500 ml-1">*</span>}
                    </label>
                    {field.description && (
                      <p className="text-xs text-muted-foreground mb-2">
                        {field.description}
                      </p>
                    )}
                    {renderField(field)}
                    {errors[field.name] && (
                      <p className="text-sm text-red-500 mt-1">{errors[field.name]}</p>
                    )}
                  </div>
                );
              })}

              <div className="flex gap-2 pt-4">
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1"
                >
                  {isSubmitting ? 'Mengirim...' : form.settings.submitButtonText}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

