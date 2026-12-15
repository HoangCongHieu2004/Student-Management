
import type { ReactNode } from "react";

interface FormFieldProps {
  id: string;
  label: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
}

export default function FormField({
  id,
  label,
  error,
  required = true,
  children,
}: FormFieldProps) {
  return (
    <div>
      <label
        className="mb-2 block text-sm font-medium text-slate-700"
        htmlFor={id}
      >
        {label}
        {required && (
          <span aria-hidden="true" className="ml-1 text-rose-600">
            *
          </span>
        )}
      </label>

      {children}

      {error && (
        <p
          className="mt-2 text-sm text-rose-600"
          id={`${id}-error`}
          role="alert"
        >
          {error}
        </p>
      )}
    </div>
  );
}
