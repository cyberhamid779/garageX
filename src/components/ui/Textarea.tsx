import { TextareaHTMLAttributes, forwardRef } from 'react';

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, className = '', ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5">
        {label && <label className="text-sm text-gray-400 font-medium">{label}</label>}
        <textarea
          ref={ref}
          className={`bg-[#111] border border-[#2a2a2a] rounded-xl px-4 py-2.5 text-white text-sm placeholder-gray-600 focus:border-[#444] focus:ring-1 focus:ring-[#444] outline-none transition-all duration-200 resize-none ${error ? 'border-red-500/50' : ''} ${className}`}
          rows={3}
          {...props}
        />
        {error && <span className="text-xs text-red-400">{error}</span>}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';
