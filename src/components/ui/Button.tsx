"use client";

import { cn } from "@/lib/utils";
import { type ButtonHTMLAttributes, forwardRef } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
  asChild?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", children, ...props }, ref) => {
    const base =
      "justify-center disabled:opacity-50 disabled:pointer-events-none";

    const variants = {
      primary:
        "btn-primary",
      outline:
        "btn-outline",
      ghost:
        "btn-soft !bg-none !bg-transparent !shadow-none !text-[#4a4a4a] border-2 border-transparent hover:!bg-[#f0f3ee] hover:!text-[#839678]",
    };

    const sizes = {
      sm: "text-xs !px-4 !py-2",
      md: "text-sm !px-6 !py-3",
      lg: "text-base !px-8 !py-3.5",
    };

    return (
      <button
        ref={ref}
        className={cn(base, variants[variant], sizes[size], className)}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
export default Button;
