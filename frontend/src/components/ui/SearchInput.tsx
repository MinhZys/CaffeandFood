import React from 'react';
import { Search, X } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface SearchInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  onClear?: () => void;
}

export function SearchInput({ className, value, onClear, onChange, ...props }: SearchInputProps) {
  return (
    <div className="relative flex items-center w-full">
      <Search className="w-4 h-4 text-espresso/40 absolute left-3.5 pointer-events-none" />
      <input
        type="text"
        value={value}
        onChange={onChange}
        className={cn(
          'w-full bg-white border border-[#DDD5CA] rounded-xl text-espresso text-sm pl-9 pr-9 py-2.5 placeholder:text-espresso/40 transition-all focus:outline-none focus:ring-2 focus:ring-terracotta/20 focus:border-terracotta',
          className
        )}
        {...props}
      />
      {value && onClear && (
        <button
          type="button"
          onClick={onClear}
          className="absolute right-3 p-0.5 text-espresso/40 hover:text-espresso rounded-md cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}
