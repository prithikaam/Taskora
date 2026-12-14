import React from 'react';
import { getInitials } from '../../utils/permissions';
import { cn } from '../../utils/cn';

const SIZES = {
  xs: 'h-6 w-6 text-[10px]',
  sm: 'h-7 w-7 text-[11px]',
  md: 'h-8 w-8 text-xs',
  lg: 'h-10 w-10 text-sm',
  xl: 'h-12 w-12 text-base',
};

export function Avatar({ name, color = '#4338ca', size = 'md', className }) {
  return (
    <span
      title={name}
      style={{ backgroundColor: color }}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white ring-2 ring-white select-none',
        SIZES[size] || SIZES.md,
        className
      )}
    >
      {getInitials(name)}
    </span>
  );
}
