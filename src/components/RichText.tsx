import { Fragment } from 'react';
import { Formula } from './Formula';

interface RichTextProps {
  text: string;
  className?: string;
}

/**
 * Safely render inline LaTeX ($...$), display LaTeX ($$...$$),
 * bold (**...**), and newlines without ever rendering raw HTML.
 */
export function RichText({ text, className = '' }: RichTextProps) {
  const lines = text.split('\n');

  const renderInline = (line: string, lineKey: string) => {
    const tokens = line.split(/(\$\$[^$]+\$\$|\$[^$]+\$|\*\*[^*]+\*\*)/g);
    return tokens.map((tok, idx) => {
      const key = `${lineKey}-${idx}`;
      if (tok.startsWith('$$') && tok.endsWith('$$')) {
        return <Formula key={key} latex={tok.slice(2, -2)} block />;
      }
      if (tok.startsWith('$') && tok.endsWith('$')) {
        return <Formula key={key} latex={tok.slice(1, -1)} />;
      }
      if (tok.startsWith('**') && tok.endsWith('**')) {
        return <strong key={key}>{renderInline(tok.slice(2, -2), `${key}-b`)}</strong>;
      }
      return <Fragment key={key}>{tok}</Fragment>;
    });
  };

  return (
    <span className={className}>
      {lines.map((line, i) => (
        <Fragment key={i}>
          {renderInline(line, `l${i}`)}
          {i < lines.length - 1 && <br />}
        </Fragment>
      ))}
    </span>
  );
}
