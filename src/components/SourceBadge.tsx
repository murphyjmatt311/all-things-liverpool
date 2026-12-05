import { getSourceBadgeStyle } from '../utils/sourceStyles';

interface SourceBadgeProps {
    source: string;
    size?: 'sm' | 'md';
}

export const SourceBadge = ({ source, size = 'sm' }: SourceBadgeProps) => {
    const { badgeClass, dotClass } = getSourceBadgeStyle(source);
    const sizeClasses = size === 'md'
        ? 'px-2.5 py-1 text-[11px]'
        : 'px-2 py-0.5 text-[10px]';

    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full font-semibold uppercase tracking-wider ${sizeClasses} ${badgeClass}`}
        >
            <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${dotClass}`} aria-hidden="true" />
            {source}
        </span>
    );
};
