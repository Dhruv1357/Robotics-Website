import * as React from "react";
import { cn } from "@/lib/utils";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = "text", ...props }, ref) => {
    return (
      <input
        ref={ref}
        type={type}
        className={cn(
          "flex min-h-12 w-full rounded-lg border border-border bg-canvas px-3.5 py-2.5 text-base text-foreground placeholder:text-muted/70 transition-colors focus-visible:border-accent disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:border-danger",
          className
        )}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";
