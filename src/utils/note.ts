import YAML from 'yaml';

export interface Note {
  title: string
  image: string | null
  createdAt: string | null
  updatedAt: string | null
  data: string
}

function toIsoOrNull(value: unknown): string | null {
  if (value instanceof Date && !isNaN(value.getTime())) return value.toISOString();
  if (typeof value === 'string' && value.trim()) return value.trim();
  return null;
}

export function parseNote(raw: string): Note {
  let body = raw.replace(/\r\n/g, '\n');
  let frontmatter: Record<string, unknown> = {};

  const fm = body.match(/^---\n([\s\S]*?)\n---[ \t]*(?:\n|$)/);
  if (fm) {
    try {
      const parsed = YAML.parse(fm[1]);
      if (parsed && typeof parsed === 'object') frontmatter = parsed;
    } catch {
      // Ignore malformed frontmatter.
    }
    body = body.slice(fm[0].length);
  }

  let h1: string | null = null;
  const lines = body.split('\n');
  const h1Index = lines.findIndex((line) => line.startsWith('# '));
  if (h1Index !== -1) {
    h1 = lines[h1Index].slice(2).trim();
    lines.splice(h1Index, 1);
  }

  const fmTitle = typeof frontmatter.title === 'string' ? frontmatter.title.trim() : '';

  return {
    title: fmTitle || h1 || 'Note',
    image: typeof frontmatter.image === 'string' ? frontmatter.image : null,
    createdAt: toIsoOrNull(frontmatter.createdAt ?? frontmatter.created),
    updatedAt: toIsoOrNull(frontmatter.updatedAt ?? frontmatter.updated),
    data: lines.join('\n').trim(),
  };
}
