import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
}

export default function Card({ children, className, hover = true }: CardProps) {
  return (
    <div
      className={cn(
        "bubble bg-white rounded-[10px] overflow-hidden",
        hover && "bubble-hover",
        className
      )}
    >
      {children}
    </div>
  );
}
