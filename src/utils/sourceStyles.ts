export interface SourceBadgeStyle {
    badgeClass: string;
    dotClass: string;
}

const SOURCE_DOT_MAP: Record<string, string> = {
    'BBC Sport': 'bg-[#E6B800]',
    'The Guardian': 'bg-[#052962]',
    'Liverpool Echo': 'bg-[#3C1053]',
    'Liverpool.com': 'bg-[#C8102E]',
    'This Is Anfield': 'bg-[#D00027]',
    'Empire of the Kop': 'bg-gray-900',
    'Anfield Watch': 'bg-red-700',
    'Reddit': 'bg-[#FF4500]',
    'Sky Sports': 'bg-[#003594]',
};

const MUTED_BADGE_CLASS = 'bg-stone-100 text-gray-700 border border-stone-200/80';

/**
 * Returns muted editorial badge classes and an outlet accent dot color.
 */
export const getSourceBadgeStyle = (source: string): SourceBadgeStyle => {
    return {
        badgeClass: MUTED_BADGE_CLASS,
        dotClass: SOURCE_DOT_MAP[source] ?? 'bg-gray-400',
    };
};

export const getSourceStyles = (source: string): string => {
    return getSourceBadgeStyle(source).badgeClass;
};
