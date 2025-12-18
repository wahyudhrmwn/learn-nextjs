'use client';

import React, { useRef } from 'react';
import { Calendar } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

interface DateInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export const DateInput = React.forwardRef<HTMLInputElement, DateInputProps>(
  ({ className, label, ...props }, ref) => {
    const inputRef = useRef<HTMLInputElement>(null);
    const combinedRef = ref || inputRef;

    const handleWrapperClick = () => {
      if (inputRef.current) {
        inputRef.current.showPicker?.() || inputRef.current.focus();
      }
    };

    return (
      <div className="relative">
        {label && (
          <label className="text-sm font-medium mb-1 block">
            {label}
          </label>
        )}
        <div 
          className="relative cursor-pointer"
          onClick={handleWrapperClick}
        >
          <Input
            ref={combinedRef as React.RefObject<HTMLInputElement>}
            type="date"
            className={cn(
              "pr-10 cursor-pointer",
              className
            )}
            {...props}
          />
          <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
        </div>
      </div>
    );
  }
);

DateInput.displayName = 'DateInput';

