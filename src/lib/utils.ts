import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPkr(amount: number): string {
  if (amount <= 0) return "PKR 0";
  return `PKR ${amount.toLocaleString("en-PK")}`;
}
