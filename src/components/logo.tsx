import type { SVGProps } from 'react';
import { cn } from '@/lib/utils';

export function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M7 12.5a5.5 5.5 0 1 1 5.5 5.5H7v-5.5Z" />
      <path d="M12 12.5a5.5 5.5 0 1 0 0-11H7v5.5" />
      <path d="M18 18a4 4 0 0 0 4-4" />
      <path d="M18 6a4 4 0 0 1 4 4" />
    </svg>
  );
}
