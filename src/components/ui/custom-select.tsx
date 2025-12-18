'use client';

import * as React from "react"
import { cn } from "@/lib/utils"
import { ChevronDown } from "lucide-react"
import { Button } from "@/components/ui/button"

export interface CustomSelectProps {
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  required?: boolean;
}

const CustomSelect = React.forwardRef<HTMLDivElement, CustomSelectProps>(
  ({ value, onChange, children, placeholder = "Pilih...", className, disabled, required, ...props }, ref) => {
    const [isOpen, setIsOpen] = React.useState(false);
    const selectRef = React.useRef<HTMLDivElement>(null);

    // Close dropdown when clicking outside
    React.useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (selectRef.current && !selectRef.current.contains(event.target as Node)) {
          setIsOpen(false);
        }
      };

      if (isOpen) {
        document.addEventListener('mousedown', handleClickOutside);
      }

      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }, [isOpen]);

    const selectedOption = React.Children.toArray(children).find(
      (child) => React.isValidElement(child) && child.props.value === value
    ) as React.ReactElement | undefined;

    const handleSelect = (newValue: string) => {
      onChange(newValue);
      setIsOpen(false);
    };

    return (
      <div ref={selectRef} className={cn("relative w-full", className)} {...props}>
        <Button
          type="button"
          variant="outline"
          onClick={() => !disabled && setIsOpen(!isOpen)}
          disabled={disabled}
          className={cn(
            "w-full justify-between h-9 px-3 text-left font-normal",
            !selectedOption && "text-muted-foreground",
            required && !value && "border-destructive"
          )}
        >
          <span className="truncate">
            {selectedOption ? selectedOption.props.children : placeholder}
          </span>
          <ChevronDown className={cn(
            "h-4 w-4 opacity-50 transition-transform",
            isOpen && "rotate-180"
          )} />
        </Button>

        {isOpen && (
          <div className="absolute z-50 w-full mt-1 bg-popover border border-border rounded-md shadow-md max-h-60 overflow-auto">
            <div className="p-1">
              {React.Children.map(children, (child) => {
                if (React.isValidElement(child)) {
                  return (
                    <div
                      key={child.props.value}
                      onClick={() => handleSelect(child.props.value)}
                      className={cn(
                        "relative flex w-full cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors",
                        "hover:bg-accent hover:text-accent-foreground",
                        "focus:bg-accent focus:text-accent-foreground",
                        value === child.props.value && "bg-accent text-accent-foreground"
                      )}
                    >
                      {child.props.children}
                    </div>
                  );
                }
                return null;
              })}
            </div>
          </div>
        )}
      </div>
    );
  }
);
CustomSelect.displayName = "CustomSelect";

export interface CustomSelectOptionProps {
  value: string;
  children: React.ReactNode;
}

const CustomSelectOption = ({ value, children }: CustomSelectOptionProps) => {
  return <>{children}</>;
};

CustomSelectOption.displayName = "CustomSelectOption";

export { CustomSelect, CustomSelectOption };

