import { useNews } from '../hooks/useNews';
import { HeroArticle } from './HeroArticle';
import { GridArticleCard } from './GridArticleCard';
import { NewsFeedSkeleton } from './NewsFeedSkeleton';
import { PodcastSection } from './PodcastSection';
import { AlertCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useMemo, useState } from 'react';
import { formatRelativeTime, parseRssDate } from '../utils/formatters';

export const NewsFeed = () => {
    const { data: allNews, isLoading, error } = useNews();
    const [isTopicsExpanded, setIsTopicsExpanded] = useState(false);
    const [visibleCount, setVisibleCount] = useState(8); // 4 full 2-column rows initially

    const { mainNews, redditNews, podcasts } = useMemo(() => {
        if (!allNews) return { mainNews: [], redditNews: [], podcasts: [] };
        return {
            mainNews: allNews.filter(item => item.source !== 'Reddit' && item.type !== 'podcast'),
            redditNews: allNews.filter(item => item.source === 'Reddit'),
            podcasts: allNews.filter(item => item.type === 'podcast'),
        };
    }, [allNews]);

    const popularTopics = useMemo(() => {
        if (!mainNews) return [];

        const twoWeeksAgo = new Date();
        twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);

        const topicCounts: Record<string, number> = {};

        mainNews.forEach(article => {
            const pubDate = parseRssDate(article.isoDate || article.pubDate);

            if (pubDate && pubDate >= twoWeeksAgo) {
                article.tags.forEach(tag => {
                    topicCounts[tag] = (topicCounts[tag] || 0) + 1;
                });
            }
        });

        return Object.entries(topicCounts)
            .sort(([, a], [, b]) => b - a)
            .slice(0, 50)
            .map(([tag]) => tag);
    }, [mainNews]);

    const displayedTopics = isTopicsExpanded ? popularTopics : popularTopics.slice(0, 8);

    const { heroArticle, featuredArticles, gridArticles, sidebarArticles, hasMoreNews } = useMemo(() => {
        if (!mainNews || mainNews.length === 0) {
            return {
                heroArticle: undefined,
                featuredArticles: [],
                gridArticles: [],
                sidebarArticles: [],
                hasMoreNews: false,
            };
        }

        // Prioritize articles with real photos for the visual Bento header
        const photoArticles = mainNews.filter(item => Boolean(item.enclosure?.url));
        const bentoSet = new Set(photoArticles.slice(0, 3));
        for (const item of mainNews) {
            if (bentoSet.size >= 3) break;
            bentoSet.add(item);
        }

        const bentoArticles = Array.from(bentoSet);
        const remainingNews = mainNews.filter(item => !bentoSet.has(item));

        return {
            heroArticle: bentoArticles[0],
            featuredArticles: bentoArticles.slice(1, 3),
            gridArticles: remainingNews.slice(0, visibleCount),
            sidebarArticles: remainingNews.slice(visibleCount, visibleCount + 5),
            hasMoreNews: remainingNews.length > visibleCount,
        };
    }, [mainNews, visibleCount]);

    const handleLoadMore = () => {
        setVisibleCount(prev => prev + 8);
    };

    if (isLoading) {
        return <NewsFeedSkeleton />;
    }

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center py-20 text-center">
                <AlertCircle className="h-10 w-10 text-red-500 mb-4" />
                <h3 className="text-lg font-bold font-serif text-gray-900">Unable to load news</h3>
                <p className="text-gray-600 text-sm mt-2">Please check your connection and try again.</p>
                <button
                    onClick={() => window.location.reload()}
                    className="mt-6 rounded-full bg-lfc-red px-6 py-2 text-sm font-semibold text-white hover:bg-red-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lfc-red focus-visible:ring-offset-2"
                >
                    Retry
                </button>
            </div>
        );
    }

    if (!heroArticle) {
        return (
            <div className="py-20 text-center text-gray-500 text-sm">
                No news available at the moment.
            </div>
        );
    }

    return (
        <div className="py-6 lg:py-8">
            {/* Desktop Header: Bento Box Layout (Hero + 2 Stacked) */}
            <div className="hidden lg:grid grid-cols-12 gap-8 mb-10">
                {/* Left Column: Hero Article (Takes 2/3) */}
                <div className="col-span-8">
                    <HeroArticle article={heroArticle} />
                </div>

                {/* Right Column: Stacked Articles (Takes 1/3) */}
                <div className="col-span-4 flex flex-col gap-6">
                    {featuredArticles.map(article => (
                        <GridArticleCard
                            key={article.link}
                            article={article}
                            hideSummary
                            compact
                        />
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pt-4 lg:border-t lg:border-gray-200/80 lg:pt-8">
                {/* Main Content Grid (2 Columns for comfortable headline readability) */}
                <div className="lg:col-span-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-10">
                        {/* Mobile & Tablet: First 3 articles as standard cards */}
                        <div className="contents lg:hidden">
                            <GridArticleCard article={heroArticle} />
                            {featuredArticles.map(article => (
                                <GridArticleCard key={article.link} article={article} />
                            ))}
                        </div>

                        {gridArticles.map((article) => (
                            <GridArticleCard key={article.link} article={article} />
                        ))}
                    </div>

                    {/* Load More Button */}
                    {hasMoreNews && (
                        <div className="mt-12 text-center">
                            <button
                                onClick={handleLoadMore}
                                className="px-8 py-3 bg-white border border-gray-200 text-gray-900 text-sm font-semibold rounded-full hover:bg-stone-50 hover:border-gray-300 transition-all shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lfc-red focus-visible:ring-offset-2"
                            >
                                Load More News
                            </button>
                        </div>
                    )}
                </div>

                {/* Sidebar */}
                <aside className="lg:col-span-4 space-y-10">
                    {/* Hot on Reddit Section */}
                    {redditNews.length > 0 && (
                        <section className="bg-[#FFF8F6] rounded-xl p-6 border border-[#FF4500]/15">
                            <h3 className="text-lg font-bold font-serif text-[#C93700] mb-4 flex items-center">
                                <span className="mr-2" aria-hidden="true">🔥</span> Hot on r/LiverpoolFC
                            </h3>
                            <div className="divide-y divide-[#FF4500]/10">
                                {redditNews.slice(0, 5).map((article) => (
                                    <a
                                        key={article.link}
                                        href={article.link}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="group block py-3 first:pt-0 last:pb-0 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4500]"
                                    >
                                        <h4 className="text-sm font-medium text-gray-900 group-hover:text-[#C93700] transition-colors leading-snug line-clamp-2">
                                            {article.title}
                                        </h4>
                                        <span className="block text-xs text-gray-500 mt-1">
                                            {formatRelativeTime(article.isoDate || article.pubDate)}
                                        </span>
                                    </a>
                                ))}
                            </div>
                        </section>
                    )}

                    {/* Podcasts Section */}
                    <PodcastSection podcasts={podcasts} />

                    {/* More Headlines Section */}
                    {sidebarArticles.length > 0 && (
                        <section>
                            <h3 className="text-lg font-bold font-serif text-gray-900 mb-4 border-b border-gray-200 pb-2">
                                More Headlines
                            </h3>
                            <div className="divide-y divide-gray-100">
                                {sidebarArticles.map((article) => (
                                    <a
                                        key={article.link}
                                        href={article.link}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="group block py-3.5 first:pt-0 last:pb-0 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lfc-red"
                                    >
                                        <h4 className="text-[15px] font-semibold font-serif text-gray-900 group-hover:text-lfc-red transition-colors leading-snug mb-1">
                                            {article.title}
                                        </h4>
                                        <span className="text-xs text-gray-500 font-medium">
                                            {article.source} · {formatRelativeTime(article.isoDate || article.pubDate)}
                                        </span>
                                    </a>
                                ))}
                            </div>
                        </section>
                    )}

                    {/* Topics Section */}
                    {popularTopics.length > 0 && (
                        <section>
                            <div className="flex items-center justify-between mb-5 border-b border-gray-200 pb-2">
                                <h3 className="text-lg font-bold font-serif text-gray-900">
                                    Popular Topics
                                </h3>
                            </div>

                            <div className="flex flex-wrap gap-2">
                                {displayedTopics.map((topic) => (
                                    <Link
                                        key={topic}
                                        to={`/topic/${encodeURIComponent(topic)}`}
                                        className="px-3 py-1 bg-stone-100 text-gray-700 border border-stone-200/70 text-xs font-medium rounded-full hover:bg-lfc-red hover:text-white hover:border-lfc-red transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lfc-red"
                                    >
                                        {topic}
                                    </Link>
                                ))}
                            </div>

                            {popularTopics.length > 8 && (
                                <button
                                    onClick={() => setIsTopicsExpanded(!isTopicsExpanded)}
                                    className="mt-4 flex items-center text-xs font-semibold uppercase tracking-wider text-lfc-red hover:text-red-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lfc-red rounded-sm"
                                >
                                    {isTopicsExpanded ? (
                                        <>
                                            Show Less <ChevronUp className="ml-1 h-4 w-4" />
                                        </>
                                    ) : (
                                        <>
                                            Show More Topics <ChevronDown className="ml-1 h-4 w-4" />
                                        </>
                                    )}
                                </button>
                            )}
                        </section>
                    )}
                </aside>
            </div>
        </div>
    );
};
