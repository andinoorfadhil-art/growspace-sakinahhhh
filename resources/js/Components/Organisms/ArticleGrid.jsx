import Button from '../Atoms/Button';
import ArticleCard from '../Molecules/ArticleCard';

const GRID_CLASSES = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
};

export default function ArticleGrid({
    articles = [],
    title = 'Cerita & Ilmu',
    subtitle = 'Tulisan pendek untuk menemani langkahmu tumbuh.',
    columns = 3,
    showAllLink = true,
    allArticlesHref = '/articles',
    className = '',
}) {
    return (
        <section className={`w-full ${className}`.trim()}>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="space-y-1">
                    <h2 className="font-serif text-3xl font-semibold text-espresso">{title}</h2>
                    <p className="text-sm text-mocha/80">{subtitle}</p>
                </div>

                {showAllLink && (
                    <Button href={allArticlesHref} variant="outline" size="sm">
                        Lihat semua artikel
                    </Button>
                )}
            </div>

            <div className={`mt-8 grid gap-6 ${GRID_CLASSES[columns] ?? GRID_CLASSES[3]}`}>
                {articles.map((article, index) => (
                    <ArticleCard key={article.id ?? index} article={article} />
                ))}
            </div>
        </section>
    );
}
