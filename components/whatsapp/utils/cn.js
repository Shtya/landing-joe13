// Copied from So7baFit frontend/src/utils/cn.js for JOE13 (see WHATSAPP_PORT.md).
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
