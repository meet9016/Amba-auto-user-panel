"use client";

import React, { useId } from "react";
import { twMerge } from "tailwind-merge";
import { FormField } from "./FormField";

export interface InputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size"> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
  rightElement?: React.ReactNode;
  containerClassName?: string;
}

/** Reusable form input with consistent font sizing, red required mark, and inline error state. */
export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      hint,
      leftIcon,
      rightElement,
      containerClassName = "",
      className = "",
      required,
      id,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const inputId = id || generatedId;
    const errorId = `${inputId}-error`;

    const paddingClasses = `${leftIcon ? "pl-10" : "px-3.5"} ${
      rightElement ? "pr-10" : leftIcon ? "pr-3.5" : ""
    }`;

    const stateClasses = error
      ? "border-red-400 bg-white text-slate-900 placeholder:text-slate-400 focus:border-red-500 focus:ring-2 focus:ring-red-500/15"
      : "border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15";

    return (
      <FormField
        label={label}
        htmlFor={inputId}
        errorId={error ? errorId : undefined}
        required={required}
        error={error}
        hint={hint}
        className={containerClassName}
      >
        <div className="relative">
          {leftIcon && (
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
              {leftIcon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            required={required}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
            className={twMerge(
              "w-full rounded-xl border py-2.5 text-sm outline-none transition disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500",
              paddingClasses,
              stateClasses,
              className
            )}
            {...props}
          />
          {rightElement && (
            <span className="absolute right-3.5 top-1/2 -translate-y-1/2">
              {rightElement}
            </span>
          )}
        </div>
      </FormField>
    );
  }
);

Input.displayName = "Input";
