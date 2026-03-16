export default function Loading() {
    return (
        <div className="relative w-full min-h-screen bg-canvas pt-32 pb-40 px-6 md:px-12 font-sans overflow-hidden">
            {/* Texture Overlay */}
            <div className="fixed inset-0 pattern-opacity-5 pointer-events-none z-0" />

            <div className="max-w-7xl mx-auto relative z-10 flex flex-col md:flex-row gap-12">

                {/* Text Skeleton Area (Left Side) */}
                <div className="w-full md:w-1/3 flex flex-col gap-8">
                    <div className="animate-pulse">
                        <div className="h-4 bg-indigo/10 rounded-full w-24 mb-6"></div>
                        <div className="h-12 bg-indigo/10 rounded-xl w-3/4 mb-4"></div>
                        <div className="h-12 bg-indigo/10 rounded-xl w-1/2 mb-8"></div>

                        <div className="space-y-3">
                            <div className="h-3 bg-indigo/5 rounded-full w-full"></div>
                            <div className="h-3 bg-indigo/5 rounded-full w-5/6"></div>
                            <div className="h-3 bg-indigo/5 rounded-full w-4/6"></div>
                        </div>
                    </div>

                    {/* Filter Skeleton Area */}
                    <div className="flex flex-wrap gap-2 mt-8 animate-pulse">
                        <div className="h-8 bg-indigo/10 rounded-full w-20"></div>
                        <div className="h-8 bg-indigo/5 rounded-full w-24"></div>
                        <div className="h-8 bg-indigo/5 rounded-full w-20"></div>
                        <div className="h-8 bg-indigo/5 rounded-full w-28"></div>
                    </div>
                </div>

                {/* Grid Skeleton Area (Right Side) */}
                <div className="w-full md:w-2/3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 auto-rows-[250px]">
                        {[1, 2, 3, 4, 5, 6].map((i) => (
                            <div
                                key={i}
                                className={`
                                    bg-indigo/5 rounded-3xl animate-pulse relative overflow-hidden
                                    ${i === 1 || i === 4 ? 'col-span-1 sm:col-span-2 row-span-2' : 'col-span-1 row-span-1'}
                                `}
                            >
                                {/* Embedded Mock UI Elements for the skeleton */}
                                <div className="absolute bottom-6 left-6 right-6">
                                    <div className="h-3 bg-indigo/10 rounded-full w-1/3 mb-4"></div>
                                    <div className="h-6 bg-indigo/10 rounded-xl w-2/3 mb-6"></div>
                                    <div className="flex justify-between items-center">
                                        <div className="h-4 bg-indigo/10 rounded-full w-1/4"></div>
                                        <div className="h-8 bg-indigo/10 rounded-full w-1/3"></div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

            </div>
        </div>
    );
}
