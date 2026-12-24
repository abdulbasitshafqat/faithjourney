import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getBookSlug(id: string): string {
  if (id === 'bukhari') return 'sahih-al-bukhari';
  if (id === 'muslim') return 'sahih-al-muslim';
  if (id === 'abudawud') return 'sunan-abu-dawud';
  return id;
}
