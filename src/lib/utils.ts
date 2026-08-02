import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merges class names dynamically using clsx and tailwind-merge.
 * Useful for building reusable Tailwind components with customizable styles.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Safely converts any value (undefined, null, string, NaN, Infinity) into a finite number.
 * Guards against NaN, Infinity, null, undefined, and empty strings.
 */
export function safeNumeric(value: any, fallback: number = 0): number {
  if (value === null || value === undefined || value === "") {
    return fallback;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

/**
 * Calculates a safe strokeDashoffset for SVG circular progress indicators.
 * Guards against NaN, undefined, null, empty strings, and out-of-bound values.
 * Returns a guaranteed finite number.
 */
export function safeStrokeDashoffset(
  value: any,
  radius: number = 40,
  maxVal: number = 100,
  fallback: number = 0
): number {
  const num = safeNumeric(value, fallback);
  const clamped = Math.max(0, Math.min(maxVal, num));
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - clamped / maxVal);
  return Number.isFinite(offset) ? offset : circumference;
}
