import Button from '../Atoms/Button';
import ArticleCard from '../Molecules/ArticleCard';

const GRID_CLASSES = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
};

export default function ArticleGrid({
    articles = [],
    title = 'Pustaka Sakinah',
    subtitle = 'Koleksi buku pilihan untuk menemani langkahmu tumbuh.',
    columns = 3,
    showAllLink = true,
    allArticlesHref = '/articles',
    className = '',
    headingClassName = 'text-[#FAF0D7] drop-shadow-[0_2px_6px_rgba(18,10,6,0.85)]',
    subtitleClassName = 'text-[#F3E2BE] drop-shadow-[0_1px_4px_rgba(18,10,6,0.8)]',
    actionClassName = 'border-[#E8CFA0]/80! text-[#FAF0D7]! bg-[#24150E]/45! backdrop-blur-xs hover:bg-[#FAF0D7]! hover:text-[#38271F]! transition-colors',
    cardClassName = '',
}) {
    return (
        <section className={`w-full ${className}`.trim()}>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="space-y-1">
                    <h2 className={`font-serif text-3xl font-semibold ${headingClassName}`.trim()}>{title}</h2>
                    <p className={`text-sm ${subtitleClassName}`.trim()}>{subtitle}</p>
                </div>

                {showAllLink && (
                    <Button
                        href={allArticlesHref}
                        variant="outline"
                        size="sm"
                        className={actionClassName}
                    >
                        Lihat semua buku
                    </Button>
                )}
            </div>

            <div className={`mt-8 grid gap-6 ${GRID_CLASSES[columns] ?? GRID_CLASSES[3]}`}>
                {articles.map((article, index) => (
                    <ArticleCard key={article.id ?? index} article={article} className={cardClassName} />
                ))}
            </div>
        </section>
    );
}

