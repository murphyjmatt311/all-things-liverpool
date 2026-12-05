import { useState } from 'react';
import type { NewsItem } from '../services/rss';
import { Clock } from 'lucide-react';
import { FALLBACK_IMAGE_URL } from '../constants';
import { extractSummary, formatRelativeTime } from '../utils/formatters';
import { SourceBadge } from './SourceBadge';

interface GridArticleCardProps {
    article: NewsItem;
    hideSummary?: boolean;
    compact?: boolean;
}

export const GridArticleCard = ({
    article,
    hideSummary = false,
    compact = false,
}: GridArticleCardProps) => {
    const [hasError, setHasError] = useState(false);
    const [prevUrl, setPrevUrl] = useState(article.enclosure?.url);

    if (article.enclosure?.url !== prevUrl) {
        setPrevUrl(article.enclosure?.url);
        setHasError(false);
    }

    const imgSrc = (!hasError && article.enclosure?.url) ? article.enclosure.url : FALLBACK_IMAGE_URL;
    const isFallback = imgSrc === FALLBACK_IMAGE_URL;
    const timeAgo = formatRelativeTime(article.isoDate || article.pubDate);
    const summary = hideSummary ? null : extractSummary(article.contentSnippet, article.content, 135);

    return (
        <article className="flex flex-col group h-full">
            <a
                href={article.link}
                target="_blank"
                rel="noopener noreferrer"
                className={`block overflow-hidden rounded-lg ring-1 ring-black/5 bg-[#F9F7F2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lfc-red ${
                    compact ? 'aspect-[16/9] mb-3' : 'aspect-[16/10] mb-3.5'
                }`}
            >
                <img
                    src={imgSrc}
                    alt={article.title}
                    loading="lazy"
                    className={`h-full w-full transition-transform duration-500 group-hover:scale-[1.03] ${
                        isFallback ? 'object-contain p-6 bg-pattern-dots opacity-85' : 'object-cover'
                    }`}
                    onError={() => setHasError(true)}
                />
            </a>

            <div className="flex flex-col flex-1">
                <div className="flex items-center justify-between gap-2 mb-2">
                    <SourceBadge source={article.source} size="sm" />
                    <span className="text-gray-500 text-xs font-medium flex items-center shrink-0">
                        <Clock className="h-3 w-3 mr-1 text-gray-400" aria-hidden="true" />
                        {timeAgo}
                    </span>
                </div>

                <a
                    href={article.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lfc-red"
                >
                    <h3
                        className={`font-bold font-serif text-gray-900 leading-snug group-hover:text-lfc-red transition-colors ${
                            compact ? 'text-base lg:text-[17px] line-clamp-2' : 'text-lg lg:text-[19px] mb-2 line-clamp-3'
                        }`}
                    >
                        {article.title}
                    </h3>
                </a>

                {summary && (
                    <p className="text-gray-600 text-sm font-sans leading-relaxed line-clamp-2 mt-auto">
                        {summary}
                    </p>
                )}
            </div>
        </article>
    );
};
