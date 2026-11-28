import { useMemo, useState } from 'react';
import Badge from '../../Components/Atoms/Badge';
import Icon from '../../Components/Atoms/Icon';
import ArticleCard from '../../Components/Molecules/ArticleCard';
import SearchBar from '../../Components/Molecules/SearchBar';
import { presentArticle } from '../../Data/presenters';
import PublicLayout from '../../Layouts/PublicLayout';

function FilterChip({ active, onClick, children }) {
    return (
        <button
            type="button"
            onClick={onClick}
            className="cursor-pointer rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/70 focus-visible:ring-offset-2 focus-visible:ring-offset-ivory"
        >
            <Badge variant={active ? 'espresso' : 'sand'}>{children}</Badge>
        </button>
    );
}

export default function Articles({ articles = [] }) {
    const [query, setQuery] = useState('');
    const [topic, setTopic] = useState('Semua topik');

    const presentedArticles = useMemo(() => articles.map(presentArticle), [articles]);
    const topics = ['Semua topik', ...Array.from(new Set(presentedArticles.map((article) => article.category)))];

    const filteredArticles = useMemo(() => {
        const normalizedQuery = query.trim().toLowerCase();

        return presentedArticles.filter((article) => {
            const matchesTopic = topic === 'Semua topik' || article.category === topic;
            const haystack = [article.title, article.category, article.author, article.summary]
                .filter(Boolean)
                .join(' ')
                .toLowerCase();

            return matchesTopic && (!normalizedQuery || haystack.includes(normalizedQuery));
        });
    }, [presentedArticles, query, topic]);

    return (
        <PublicLayout title="Artikel Pembinaan">
            <div className="mx-auto max-w-7xl space-y-10 px-6 py-12">
                <header className="space-y-3">
                    <Badge variant="gold">Cerita &amp; ilmu</Badge>
                    <h1 className="font-serif text-4xl font-semibold text-espresso sm:text-5xl">
                        Artikel Pembinaan
                    </h1>
                    <p className="max-w-2xl text-sm leading-relaxed text-mocha/85">
                        Tulisan pendek untuk menemani perjalananmu: tentang keluarga, ilmu,
                        ukhuwah, dan kebiasaan kecil yang meneduhkan hari.
                    </p>
                </header>

                <div className="space-y-5 rounded-2xl border border-taupe/25 bg-ivory-light p-5 shadow-card sm:p-6">
                    <SearchBar
                        id="articles-search"
                        value={query}
                        onValueChange={setQuery}
                        onReset={() => setQuery('')}
                        placeholder="Cari judul, penulis, atau topik..."
                    />

                    <div className="space-y-2">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-taupe">
                            Topik pembinaan
                        </p>
                        <div className="flex flex-wrap gap-2">
                            {topics.map((item) => (
                                <FilterChip
                                    key={item}
                                    active={topic === item}
                                    onClick={() => setTopic(item)}
                                >
                                    {item}
                                </FilterChip>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {filteredArticles.map((article) => (
                        <ArticleCard key={article.slug} article={article} />
                    ))}
                </div>

                {filteredArticles.length === 0 && (
                    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-taupe/40 bg-ivory-light px-6 py-14 text-center">
                        <Icon name="search" className="h-6 w-6 text-taupe" />
                        <p className="text-sm text-mocha">
                            Belum ada artikel yang cocok dengan pencarian ini.
                        </p>
                    </div>
                )}
            </div>
        </PublicLayout>
    );
}
