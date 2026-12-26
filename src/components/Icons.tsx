interface IconProps {
  size?: number;
  className?: string;
}

const baseProps = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true as const,
  focusable: 'false' as const,
  style: { flexShrink: 0 },
};

export function IconMail({ size = 16, className }: IconProps) {
  return (
    <svg width={size} height={size} className={className} {...baseProps}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  );
}

export function IconExternalLink({ size = 15, className }: IconProps) {
  return (
    <svg width={size} height={size} className={className} {...baseProps}>
      <path d="M14 5h5v5" />
      <path d="M10 14 19 5" />
      <path d="M19 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h4" />
    </svg>
  );
}

export function IconTable({ size = 20, className }: IconProps) {
  return (
    <svg width={size} height={size} className={className} {...baseProps}>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M3 10h18" />
      <path d="M3 15h18" />
      <path d="M9 10v10" />
    </svg>
  );
}

export function IconTrendingUp({ size = 20, className }: IconProps) {
  return (
    <svg width={size} height={size} className={className} {...baseProps}>
      <path d="m3 17 6-6 4 4 7-7" />
      <path d="M15 8h5v5" />
    </svg>
  );
}

export function IconLayers({ size = 20, className }: IconProps) {
  return (
    <svg width={size} height={size} className={className} {...baseProps}>
      <path d="m12 3 9 5-9 5-9-5 9-5Z" />
      <path d="m3 12 9 5 9-5" />
      <path d="m3 16 9 5 9-5" />
    </svg>
  );
}

export function IconShield({ size = 16, className }: IconProps) {
  return (
    <svg width={size} height={size} className={className} {...baseProps}>
      <path d="M12 3 5 6v5c0 4.5 3 8.2 7 10 4-1.8 7-5.5 7-10V6l-7-3Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

export function IconRotateCcw({ size = 14, className }: IconProps) {
  return (
    <svg width={size} height={size} className={className} {...baseProps}>
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
    </svg>
  );
}

export function IconChevronDown({ size = 14, className }: IconProps) {
  return (
    <svg width={size} height={size} className={className} {...baseProps}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}
