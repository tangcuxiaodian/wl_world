/**
 * Recursively extract plain text from TipTap JSON content.
 * Handles all node types: paragraphs, headings, lists, blockquotes, code blocks, etc.
 */
export function extractTipTapText(node: unknown): string {
  if (typeof node === 'string') return node;
  if (!node || typeof node !== 'object') return '';

  const n = node as Record<string, unknown>;

  // Leaf text node
  if (n.text && typeof n.text === 'string') {
    // Handle marks (bold/italic links etc.) — just return the text
    return n.text;
  }

  // Container node with content array
  if (Array.isArray(n.content)) {
    const parts = n.content.map(extractTipTapText);
    const joined = parts.join('');

    // Add spacing based on node type
    const type = n.type;
    if (type === 'paragraph') return joined + ' ';
    if (type === 'heading') return joined + ' ';
    if (type === 'listItem') return joined + ' ';
    if (type === 'blockquote') return joined + ' ';
    if (type === 'codeBlock') return joined + ' ';

    return joined;
  }

  return '';
}

/**
 * Extract a preview string from stored TipTap JSON content.
 * Returns first ~150 characters of readable text, or the raw string if JSON parsing fails.
 */
export function getEntryPreview(content: string, maxLen = 150): string {
  if (!content) return '(空内容)';

  // Try JSON content (from TipTap editor)
  try {
    const json = JSON.parse(content);
    const text = extractTipTapText(json).trim();
    if (text) return text.slice(0, maxLen);
  } catch {
    // Not JSON, treat as plain text
  }

  // Plain text content
  const cleaned = content.replace(/[{}[\]"]/g, ' ').trim();
  return cleaned.slice(0, maxLen) || '(空内容)';
}
