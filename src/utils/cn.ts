import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merges Tailwind classes and handles conditional logic
 * Example: cn("p-4 bg-red-500", isTrue && "opacity-50", "p-2") 
 * Result: "bg-red-500 opacity-50 p-2" (p-2 overrides p-4)
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}