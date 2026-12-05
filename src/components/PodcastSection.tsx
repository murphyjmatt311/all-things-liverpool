import { Mic } from 'lucide-react';
import type { NewsItem } from '../services/rss';
import { formatShortDate } from '../utils/formatters';

interface PodcastSectionProps {
    podcasts: NewsItem[];
}

export const PodcastSection = ({ podcasts }: PodcastSectionProps) => {
    if (!podcasts || podcasts.length === 0) return null;

    return (
        <section className="bg-stone-50 rounded-xl p-6 border border-stone-200/70">
            <h3 className="text-lg font-bold font-serif text-gray-900 mb-4 flex items-center">
                <Mic className="h-4 w-4 mr-2 text-lfc-red" aria-hidden="true" />
                Listen
            </h3>
            <div className="divide-y divide-stone-200/70">
                {podcasts.slice(0, 5).map((podcast) => {
                    const dateLabel = formatShortDate(podcast.isoDate || podcast.pubDate);
                    return (
                        <a
                            key={podcast.link}
                            href={podcast.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group block py-3 first:pt-0 last:pb-0 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lfc-red"
                        >
                            <h4 className="text-sm font-medium text-gray-900 group-hover:text-lfc-red transition-colors leading-snug line-clamp-2">
                                {podcast.title}
                            </h4>
                            <div className="flex items-center text-xs text-gray-500 mt-1.5 gap-2">
                                <span className="font-semibold text-gray-700">{podcast.source}</span>
                                {dateLabel && (
                                    <>
                                        <span aria-hidden="true">·</span>
                                        <span>{dateLabel}</span>
                                    </>
                                )}
                            </div>
                        </a>
                    );
                })}
            </div>
        </section>
    );
};
