import { useParams, Link } from 'react-router-dom';
import { useNews } from '../hooks/useNews';
import { GridArticleCard } from './GridArticleCard';
import { Skeleton } from './Skeleton';
import { AlertCircle, ArrowLeft } from 'lucide-react';

export const TopicPage = () => {
    const { topicId } = useParams();
    const { data: news, isLoading, error } = useNews();
    const decodedTopic = decodeURIComponent(topicId || '');

    if (isLoading) {
        return (
            <div className="py-10">
                <div className="mb-8 space-y-3">
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="h-9 w-64" />
                    <Skeleton className="h-4 w-32" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10">
                    {[...Array(6)].map((_, i) => (
                        <div key={i} className="space-y-3">
                            <Skeleton className="w-full aspect-[16/10] rounded-lg" />
                            <Skeleton className="h-5 w-24 rounded-full" />
                            <Skeleton className="h-6 w-full" />
                            <Skeleton className="h-4 w-3/4" />
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center py-20 text-center">
                <AlertCircle className="h-10 w-10 text-red-500 mb-4" />
                <h3 className="text-lg font-bold font-serif text-gray-900">Unable to load topic</h3>
                <p className="text-gray-600 text-sm mt-2">Please check your connection and try again.</p>
            </div>
        );
    }

    const filteredArticles = news?.filter(article => article.tags.includes(decodedTopic)) || [];

    return (
        <div className="py-8 lg:py-10">
            <div className="mb-8 pb-6 border-b border-gray-200/80">
                <Link
                    to="/"
                    className="inline-flex items-center text-sm font-medium text-gray-600 hover:text-lfc-red transition-colors mb-4 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lfc-red"
                >
                    <ArrowLeft className="h-4 w-4 mr-1.5" /> Back to Feed
                </Link>
                <h1 className="text-3xl font-bold font-serif text-gray-900">
                    Topic: <span className="text-lfc-red">{decodedTopic}</span>
                </h1>
                <p className="text-gray-500 text-sm mt-1.5">
                    {filteredArticles.length} {filteredArticles.length === 1 ? 'article' : 'articles'} found
                </p>
            </div>

            {filteredArticles.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10">
                    {filteredArticles.map((article) => (
                        <GridArticleCard key={article.link} article={article} />
                    ))}
                </div>
            ) : (
                <div className="py-20 text-center text-gray-500 text-sm bg-stone-50 rounded-xl border border-stone-200/70">
                    No recent articles found for this topic.
                </div>
            )}
        </div>
    );
};
