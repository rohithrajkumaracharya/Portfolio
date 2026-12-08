import React from 'react';

interface ArchitecturalMarqueeProps {
  variant?: 'light' | 'dark';
}

const ITEMS = [
  'IS 800 Steel Detailing',
  'IS 456 RCC Foundations',
  'Mono-Slope Warehouses',
  'Statutory DDF Dossiers',
  'Hospital Fire Safety',
  'Total Station Surveys',
  'Industrial Plant P&IDs',
  'Karnataka & Goa Execution',
];

export const ArchitecturalMarquee: React.FC<ArchitecturalMarqueeProps> = ({
  variant = 'light',
}) => {
  const isDark = variant === 'dark';

  const renderGroup = (prefix: string) => (
    <div className="flex items-center shrink-0">
      {ITEMS.map((item, idx) => (
        <span
          key={`${prefix}-${idx}`}
          className={`inline-flex items-center gap-6 pr-6 font-mono text-[11px] uppercase tracking-kicker whitespace-nowrap ${
            isDark ? 'text-neutral-400' : 'text-text-muted'
          }`}
        >
          <span>{item}</span>
          <span
            aria-hidden="true"
            className={isDark ? 'text-neutral-700' : 'text-neutral-300'}
          >
            +
          </span>
        </span>
      ))}
    </div>
  );

  return (
    <div
      aria-hidden="true"
      className={`marquee-viewport py-3.5 border-b ${
        isDark
          ? 'bg-[#0E0E0E] border-border-dark'
          : 'bg-surface-warm border-hairline'
      }`}
    >
      <div className="marquee-track">
        {renderGroup('a')}
        {renderGroup('b')}
      </div>
    </div>
  );
};
