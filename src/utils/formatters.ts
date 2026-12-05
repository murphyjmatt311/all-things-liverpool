import { format, formatDistanceToNow } from 'date-fns';

const NAMED_ENTITIES: Record<string, string> = {
    '&amp;': '&',
    '&lt;': '<',
    '&gt;': '>',
    '&quot;': '"',
    '&#39;': "'",
    '&apos;': "'",
    '&nbsp;': ' ',
    '&hellip;': '…',
    '&ndash;': '–',
    '&mdash;': '—',
    '&lsquo;': '‘',
    '&rsquo;': '’',
    '&ldquo;': '“',
    '&rdquo;': '”',
};

/**
 * Parses an RSS date string, treating SQL-formatted UTC strings from rss2json as UTC.
 */
export const parseRssDate = (dateStr?: string): Date | null => {
    if (!dateStr) return null;

    const trimmed = dateStr.trim();
    if (!trimmed) return null;

    const parsed = /^\d{4}-\d{2}-\d{2}\s\d{2}:\d{2}:\d{2}$/.test(trimmed)
        ? new Date(trimmed.replace(' ', 'T') + 'Z')
        : new Date(trimmed);

    return Number.isNaN(parsed.getTime()) ? null : parsed;
};

/**
 * Formats a date string into a concise relative label (e.g., "2 hours ago").
 */
export const formatRelativeTime = (dateStr?: string): string => {
    const date = parseRssDate(dateStr);
    if (!date) return 'Recently';

    if (date.getTime() > Date.now()) {
        return 'Just now';
    }

    return formatDistanceToNow(date, { addSuffix: true }).replace(/^about /, '');
};

/**
 * Formats a date string into a short readable date (e.g., "Dec 5").
 */
export const formatShortDate = (dateStr?: string): string => {
    const date = parseRssDate(dateStr);
    if (!date) return '';
    return format(date, 'MMM d');
};

/**
 * Decodes common named and numeric HTML entities into plain text characters.
 */
export const decodeHtmlEntities = (input: string): string => {
    return input
        .replace(/&(?:amp|lt|gt|quot|apos|nbsp|hellip|ndash|mdash|lsquo|rsquo|ldquo|rdquo|#39);/gi, (match) => {
            return NAMED_ENTITIES[match.toLowerCase()] ?? match;
        })
        .replace(/&#(\d+);/g, (_, dec: string) => {
            const code = Number.parseInt(dec, 10);
            return Number.isFinite(code) ? String.fromCodePoint(code) : _;
        })
        .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => {
            const code = Number.parseInt(hex, 16);
            return Number.isFinite(code) ? String.fromCodePoint(code) : _;
        });
};

/**
 * Strips HTML markup, decodes entities, and truncates cleanly at a word boundary.
 */
export const extractSummary = (
    contentSnippet?: string,
    content?: string,
    maxLength = 150
): string | null => {
    const raw = contentSnippet || content;
    if (!raw) return null;

    const plain = decodeHtmlEntities(raw.replace(/<[^>]+>/g, ' '))
        .replace(/\s*\[(?:…|\.\.\.)\]\s*$/, '')
        .replace(/\s+/g, ' ')
        .trim();

    if (plain.length <= 3) return null;
    if (plain.length <= maxLength) return plain;

    const sliced = plain.slice(0, maxLength);
    const lastSpace = sliced.lastIndexOf(' ');
    const cleanCut = lastSpace > maxLength * 0.6 ? sliced.slice(0, lastSpace) : sliced;

    return `${cleanCut.replace(/[.,;:!?-]+$/, '')}…`;
};
