import { useMemo } from 'react';
import katex from 'katex';

interface FormulaProps {
  latex: string;
  block?: boolean;
  className?: string;
}

export function Formula({ latex, block = false, className = '' }: FormulaProps) {
  const html = useMemo(
    () =>
      katex.renderToString(latex, {
        displayMode: block,
        throwOnError: false,
        trust: false,
        strict: 'warn',
      }),
    [latex, block],
  );

  if (block) {
    return (
      <div
        className={`formula-block ${className}`}
        // Safe: KaTeX runs with trust: false and never executes raw HTML from input
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
