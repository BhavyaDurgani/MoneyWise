import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatINR(amount: number): string {
  const isNegative = amount < 0;
  const rounded = Math.round(Math.abs(amount));
  const formatted = new Intl.NumberFormat("en-IN").format(rounded);
  return `${isNegative ? "-" : ""}₹${formatted}`;
}

export function formatSignedINR(amount: number): string {
  if (amount > 0) return `+${formatINR(amount)}`;
  if (amount < 0) return formatINR(amount);
  return "₹0";
}

export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
}
