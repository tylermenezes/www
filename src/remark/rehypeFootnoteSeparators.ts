interface HastNode {
  type: string
  tagName?: string
  value?: string
  properties?: Record<string, unknown>
  children?: HastNode[]
}

/** True for the `<sup><a data-footnote-ref>` that remark-gfm renders for `[^1]`. */
function isFootnoteRef(node: HastNode | undefined): boolean {
  return node?.type === 'element'
    && node.tagName === 'sup'
    && !!node.children?.some(child => child.type === 'element' && child.properties?.dataFootnoteRef);
}

function isBlank(node: HastNode | undefined): boolean {
  return node?.type === 'text' && !node.value?.trim();
}

const separator = (): HastNode => ({
  type: 'element',
  tagName: 'sup',
  properties: { className: ['footnote-separator'] },
  children: [{ type: 'text', value: ',' }],
});

/**
 * Puts a superscript comma between footnote references that sit next to each
 * other (`[^1][^2]` or `[^1] [^2]`), so they read as 1,2 rather than 12.
 */
export function rehypeFootnoteSeparators() {
  const walk = (node: HastNode) => {
    const { children } = node;
    if (!children) return;

    for (let i = 0; i < children.length; i += 1) {
      if (!isFootnoteRef(children[i])) continue;
      // Drop whitespace between two references, then add the comma.
      if (isBlank(children[i + 1]) && isFootnoteRef(children[i + 2])) children.splice(i + 1, 1);
      if (isFootnoteRef(children[i + 1])) {
        children.splice(i + 1, 0, separator());
        i += 1;
      }
    }

    children.forEach(walk);
  };

  return (tree: HastNode) => walk(tree);
}
