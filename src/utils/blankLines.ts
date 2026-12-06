import { marked, type MarkedOptions, type Token } from 'marked';

/** An empty line of the note, as tall in the export as a line of text. */
export const BLANK_LINE = '<p>&nbsp;</p>';

// Blank lines at the end of a block's own markdown (a heading takes them with it).
const BLANK_END = /\n[^\S\n]*(?:\n[^\S\n]*)+$/;

/**
 * The note as HTML with its empty lines kept. Markdown drops them; the editor shows each blank
 * line after the first between two blocks as an empty line, and so does the export: lines added
 * to push a section down move it on paper as they do in the note. Plain TypeScript, shared by the
 * phone and the desktop.
 */
export function withBlankLines(md: string, options: MarkedOptions = {}): string {
  const tokens = marked.lexer(md, options);
  const out: Token[] = [];
  tokens.forEach((token, i) => {
    let blank = token.type === 'space' ? token.raw : '';
    if (!blank && tokens[i + 1]?.type !== 'space') blank = BLANK_END.exec(token.raw)?.[0] ?? '';
    if (token.type !== 'space') out.push(token);
    // None before the first block or after the last: a note doesn't start or end with empty paper.
    const between = out.length > 0 && tokens.slice(i + 1).some((t) => t.type !== 'space');
    const lines = between ? (blank.replace(/\r\n/g, '\n').match(/\n\n/g)?.length ?? 0) - 1 : 0;
    for (let n = 0; n < lines; n++) out.push({ type: 'html', raw: BLANK_LINE, text: BLANK_LINE, block: true, pre: false });
  });
  return marked.parser(out, options);
}
