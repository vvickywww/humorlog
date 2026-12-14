import { ComprehensionLevel, HumorType } from '../types/humor';

export function formatDisplayDate(isoDate: string): string {
  if (!isoDate) return '';
  const [year, month, day] = isoDate.split('-').map(Number);
  if (!year || !month || !day) return isoDate;
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function getHumorTypeTint(type: HumorType): {
  bg: string;
  text: string;
  bar: string;
} {
  switch (type) {
    case 'Pun':
      return {
        bg: 'bg-[#E9F5EE]',
        text: 'text-[#175232]',
        bar: '#1F6E43',
      };
    case 'Wordplay':
      return {
        bg: 'bg-[#E9F5EE]',
        text: 'text-[#175232]',
        bar: '#2E8555',
      };
    case 'Sarcasm':
      return {
        bg: 'bg-[#F4F4F5]',
        text: 'text-[#18181B]',
        bar: '#18181B',
      };
    case 'Irony':
      return {
        bg: 'bg-[#F4F4F5]',
        text: 'text-[#27272A]',
        bar: '#3F3F46',
      };
    case 'Teasing':
      return {
        bg: 'bg-[#F4F4F5]',
        text: 'text-[#3F3F46]',
        bar: '#52525B',
      };
    case 'Self-deprecating Humor':
      return {
        bg: 'bg-[#E9F5EE]',
        text: 'text-[#1F6E43]',
        bar: '#3B9B67',
      };
    case 'Cultural Reference':
      return {
        bg: 'bg-[#F4F4F5]',
        text: 'text-[#3F3F46]',
        bar: '#71717A',
      };
    case 'Other':
    default:
      return {
        bg: 'bg-[#F4F4F5]',
        text: 'text-[#52525B]',
        bar: '#A1A1AA',
      };
  }
}

export function getComprehensionMeta(level: ComprehensionLevel): {
  label: string;
  textClass: string;
  surfaceClass: string;
} {
  switch (level) {
    case 'Yes':
      return {
        label: 'Understood (Yes)',
        textClass: 'text-[#1F6E43]',
        surfaceClass: 'bg-[#E9F5EE]',
      };
    case 'Partially':
      return {
        label: 'Partially understood',
        textClass: 'text-[#3F3F46]',
        surfaceClass: 'bg-[#F4F4F5]',
      };
    case 'No':
      return {
        label: 'Missed it (No)',
        textClass: 'text-[#18181B]',
        surfaceClass: 'bg-[#E4E4E7]',
      };
  }
}
