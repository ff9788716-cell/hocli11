import { createElement, Fragment, type ReactNode } from 'react';

type AllowedTag = 'sub' | 'sup' | 'b' | 'i';

interface TreeNode {
  tag: AllowedTag | null;
  children: Array<string | TreeNode>;
}

const TOKEN_RE = /<\/?(sub|sup|b|i)>/gi;

/**
 * Safe tokenizer rendering only <sub>, <sup>, <b>, and <i> into React elements.
 * Any other HTML markup is left as plain text (zero dangerouslySetInnerHTML).
 */
export function parseChemTokens(input: string): Array<string | TreeNode> {
  const root: TreeNode = { tag: null, children: [] };
  const stack: TreeNode[] = [root];
  let cursor = 0;

  TOKEN_RE.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = TOKEN_RE.exec(input)) !== null) {
    if (match.index > cursor) {
      stack[stack.length - 1].children.push(input.slice(cursor, match.index));
    }
    const raw = match[0];
    const tag = match[1].toLowerCase() as AllowedTag;
    const isClosing = raw.startsWith('</');

    if (!isClosing) {
      const node: TreeNode = { tag, children: [] };
      stack[stack.length - 1].children.push(node);
      stack.push(node);
    } else {
      const idx = stack.map((n) => n.tag).lastIndexOf(tag);
      if (idx > 0) {
        stack.length = idx;
      }
    }
    cursor = match.index + raw.length;
  }

  if (cursor < input.length) {
    stack[stack.length - 1].children.push(input.slice(cursor));
  }

  return root.children;
}

function renderNodes(nodes: Array<string | TreeNode>, keyPrefix: string): ReactNode[] {
  return nodes.map((node, i) => {
    const key = `${keyPrefix}-${i}`;
    if (typeof node === 'string') return node;
    const children = renderNodes(node.children, key);
    if (node.tag === 'sub') {
      return createElement('sub', { key, className: 'text-[0.72em]' }, ...children);
    }
    if (node.tag === 'sup') {
      return createElement('sup', { key, className: 'text-[0.72em]' }, ...children);
    }
    if (node.tag === 'b') {
      return createElement('strong', { key, className: 'font-semibold' }, ...children);
    }
    return createElement('em', { key }, ...children);
  });
}

interface ChemTextProps {
  text: string;
  className?: string;
}

export function ChemText({ text, className }: ChemTextProps) {
  const nodes = renderNodes(parseChemTokens(text), 'c');
  if (className) {
    return <span className={className}>{nodes}</span>;
  }
  return <Fragment>{nodes}</Fragment>;
}
