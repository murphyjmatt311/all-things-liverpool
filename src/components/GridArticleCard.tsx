import { useState } from 'react';
import type { NewsItem } from '../services/rss';
import { ArrowUpRight, Clock } from 'lucide-react';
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

    const imageUrl = !hasError ? article.enclosure?.url : undefined;
    const hasPhoto = Boolean(imageUrl && imageUrl !== FALLBACK_IMAGE_URL);
    const timeAgo = formatRelativeTime(article.isoDate || article.pubDate);

    if (!hasPhoto) {
        const briefSummary = extractSummary(
            article.contentSnippet,
            article.content,
            compact ? 140 : 240
        );

        return (
            <article className="group flex flex-col h-full rounded-lg bg-[#FAF8F4] border border-stone-200/80 border-t-2 border-t-lfc-red/80 p-5 lg:p-6 transition-colors hover:border-stone-300">
                <div className="flex items-center justify-between gap-2 mb-3">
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
                        className={`font-bold font-serif text-gray-900 leading-snug group-hover:text-lfc-red transition-colors mb-2.5 ${
                            compact ? 'text-base lg:text-lg line-clamp-3' : 'text-xl lg:text-[21px] line-clamp-4'
                        }`}
                    >
                        {article.title}
                    </h3>
                </a>

                {briefSummary && (
                    <p
                        className={`text-gray-600 font-sans leading-relaxed mb-4 ${
                            compact ? 'text-xs line-clamp-3' : 'text-sm lg:text-[15px] line-clamp-5'
                        }`}
                    >
                        {briefSummary}
                    </p>
                )}

                <a
                    href={article.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-auto inline-flex items-center gap-1 text-xs font-semibold text-gray-500 group-hover:text-lfc-red transition-colors"
                >
                    Read article <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
            </article>
        );
    }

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
                    src={imageUrl}
                    alt={article.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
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
