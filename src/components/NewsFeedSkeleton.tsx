import { Skeleton } from './Skeleton';

export const NewsFeedSkeleton = () => {
    return (
        <div className="py-6 lg:py-8">
            {/* Desktop Bento Skeleton */}
            <div className="hidden lg:grid grid-cols-12 gap-8 mb-10">
                <div className="col-span-8 space-y-4">
                    <Skeleton className="w-full aspect-[16/9] rounded-xl" />
                    <div className="flex items-center gap-3">
                        <Skeleton className="h-6 w-24 rounded-full" />
                        <Skeleton className="h-4 w-20" />
                    </div>
                    <Skeleton className="h-10 w-5/6" />
                    <Skeleton className="h-5 w-full" />
                    <Skeleton className="h-5 w-3/4" />
                </div>

                <div className="col-span-4 flex flex-col gap-6">
                    {[...Array(2)].map((_, i) => (
                        <div key={i} className="space-y-3">
                            <Skeleton className="w-full aspect-[16/9] rounded-lg" />
                            <div className="flex justify-between">
                                <Skeleton className="h-5 w-20 rounded-full" />
                                <Skeleton className="h-4 w-16" />
                            </div>
                            <Skeleton className="h-5 w-full" />
                            <Skeleton className="h-5 w-2/3" />
                        </div>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pt-4 lg:border-t lg:border-gray-200/80 lg:pt-8">
                {/* Main 2-Column Content Grid Skeleton */}
                <div className="lg:col-span-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-10">
                        {[...Array(6)].map((_, i) => (
                            <div key={i} className="flex flex-col space-y-3">
                                <Skeleton className="w-full aspect-[16/10] rounded-lg" />
                                <div className="flex justify-between">
                                    <Skeleton className="h-5 w-24 rounded-full" />
                                    <Skeleton className="h-4 w-16" />
                                </div>
                                <Skeleton className="h-6 w-full" />
                                <Skeleton className="h-6 w-4/5" />
                                <Skeleton className="h-4 w-full" />
                            </div>
                        ))}
                    </div>
                </div>

                {/* Sidebar Skeleton */}
                <div className="lg:col-span-4 space-y-10">
                    <div className="rounded-xl border border-gray-100 bg-gray-50/70 p-6 space-y-4">
                        <Skeleton className="h-6 w-40" />
                        {[...Array(4)].map((_, i) => (
                            <div key={i} className="space-y-1.5">
                                <Skeleton className="h-4 w-full" />
                                <Skeleton className="h-3 w-20" />
                            </div>
                        ))}
                    </div>

                    <div className="rounded-xl border border-gray-100 bg-gray-50/70 p-6 space-y-4">
                        <Skeleton className="h-6 w-28" />
                        {[...Array(4)].map((_, i) => (
                            <div key={i} className="space-y-1.5">
                                <Skeleton className="h-4 w-full" />
                                <Skeleton className="h-3 w-32" />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};
