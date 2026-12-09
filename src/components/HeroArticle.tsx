import { useState } from 'react';
import type { NewsItem } from '../services/rss';
import { Clock } from 'lucide-react';
import { FALLBACK_IMAGE_URL } from '../constants';
import { extractSummary, formatRelativeTime } from '../utils/formatters';
import { SourceBadge } from './SourceBadge';

interface HeroArticleProps {
    article: NewsItem;
}

export const HeroArticle = ({ article }: HeroArticleProps) => {
    const [hasError, setHasError] = useState(false);
    const [prevUrl, setPrevUrl] = useState(article.enclosure?.url);

    if (article.enclosure?.url !== prevUrl) {
        setPrevUrl(article.enclosure?.url);
        setHasError(false);
    }

    const hasImage = Boolean(!hasError && article.enclosure?.url);
    const timeAgo = formatRelativeTime(article.isoDate || article.pubDate);
    const summary = extractSummary(article.contentSnippet, article.content, 220);

    return (
        <article className="flex flex-col h-full gap-5">
            {/* Hero Image */}
            <div className="w-full">
                <a
                    href={article.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group block w-full overflow-hidden rounded-xl ring-1 ring-black/5 bg-[#F9F7F2] aspect-[16/9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lfc-red"
                >
                    {hasImage ? (
                        <img
                            src={article.enclosure!.url}
                            alt={article.title}
                            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                            onError={() => setHasError(true)}
                        />
                    ) : (
                        <div className="flex h-full w-full items-center justify-center bg-pattern-dots p-8">
                            <img
                                src={FALLBACK_IMAGE_URL}
                                alt={article.title}
                                className="max-h-24 w-auto object-contain mix-blend-multiply opacity-85 transition-transform duration-500 group-hover:scale-105"
                            />
                        </div>
                    )}
                </a>
            </div>

            {/* Text Content */}
            <div className="flex flex-col flex-1">
                <div className="flex items-center gap-3 mb-3">
                    <SourceBadge source={article.source} size="md" />
                    <span className="text-gray-500 text-xs font-medium flex items-center">
                        <Clock className="h-3.5 w-3.5 mr-1 text-gray-400" aria-hidden="true" />
                        {timeAgo}
                    </span>
                </div>

                <a
                    href={article.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lfc-red"
                >
                    <h2 className="text-3xl lg:text-[2.25rem] font-serif font-bold text-gray-900 leading-[1.18] tracking-tight mb-3 group-hover:text-lfc-red transition-colors">
                        {article.title}
                    </h2>
                </a>

                {summary && (
                    <p className="text-gray-600 font-sans text-base lg:text-[17px] leading-relaxed line-clamp-3">
                        {summary}
                    </p>
                )}
            </div>
        </article>
    );
};
