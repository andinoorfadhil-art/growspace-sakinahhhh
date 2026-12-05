import { useMemo, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import Badge from '../../Components/Atoms/Badge';
import Icon from '../../Components/Atoms/Icon';
import ArticleCard from '../../Components/Molecules/ArticleCard';
import SearchBar from '../../Components/Molecules/SearchBar';
import { presentArticle, presentRental } from '../../Data/presenters';
import PublicLayout from '../../Layouts/PublicLayout';

const RENTAL_STATUS_VARIANTS = {
    'Menunggu Konfirmasi': 'warning',
    'Sedang Disewa': 'success',
    Dikembalikan: 'ivory',
    Dibatalkan: 'danger',
};

const PAYMENT_STATUS_VARIANTS = {
    Lunas: 'success',
    'Menunggu Verifikasi': 'warning',
    'Belum Bayar': 'sand',
};

function FilterChip({ active, onClick, children }) {
    return (
        <button
            type="button"
            onClick={onClick}
            className="cursor-pointer rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/70 focus-visible:ring-offset-2 focus-visible:ring-offset-ivory-light"
        >
            <Badge variant={active ? 'espresso' : 'sand'}>{children}</Badge>
        </button>
    );
}

export default function Articles({ articles = [], myRentals = [] }) {
    const user = usePage().props.auth?.user ?? null;
    const [query, setQuery] = useState('');
    const [topic, setTopic] = useState('Semua buku');

    const presentedArticles = useMemo(() => articles.map(presentArticle), [articles]);
    const presentedRentals = useMemo(() => myRentals.map(presentRental), [myRentals]);
    const topics = [
        'Semua buku',
        ...Array.from(new Set(presentedArticles.map((article) => article.category))),
    ];

    const filteredArticles = useMemo(() => {
        const normalizedQuery = query.trim().toLowerCase();

        return presentedArticles.filter((article) => {
            const matchesTopic = topic === 'Semua buku' || article.category === topic;
            const haystack = [article.title, article.category, article.author, article.summary]
                .filter(Boolean)
                .join(' ')
                .toLowerCase();

            return matchesTopic && (!normalizedQuery || haystack.includes(normalizedQuery));
        });
    }, [presentedArticles, query, topic]);

    const isPeserta = user?.role === 'peserta';

    return (
        <PublicLayout title="Pustaka Sakinah">
            <div
                className="min-h-screen w-full bg-cover bg-center bg-fixed bg-no-repeat"
                style={{ backgroundImage: "url('/images/bunga.jpeg')" }}
            >
            <div className="mx-auto max-w-7xl space-y-10 px-6 py-12">
                <header className="space-y-3">
                    <Badge variant="gold" className="text-[#FAF7F2]! drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)]">Pustaka Sakinah</Badge>
                    <h1 className="font-serif text-4xl font-semibold text-[#FAF7F2] drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)] sm:text-5xl">
                        Pustaka &amp; Sewa Buku
                    </h1>
                    <p className="max-w-2xl text-sm leading-relaxed text-[#FAF7F2] drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)]">
                        Pilih buku untuk menemani perjalananmu: tentang keluarga, ilmu, ukhuwah,
                        dan kebiasaan kecil yang meneduhkan hari. Ajukan sewa langsung dari halaman
                        buku.
                    </p>
                </header>

                {isPeserta && (
                    <section className="space-y-4 rounded-2xl border border-sand/60 bg-[#FAF7F2]! growspace-glass-card p-5 shadow-card sm:p-6">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="space-y-1">
                                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-taupe">
                                    Pustaka Sakinah
                                </p>
                                <h2 className="font-serif text-2xl font-semibold text-espresso">
                                    Riwayat Sewa Buku Saya
                                </h2>
                            </div>
                            <Badge variant="ivory">{presentedRentals.length} transaksi</Badge>
                        </div>

                        {presentedRentals.length === 0 ? (
                            <div className="rounded-xl border border-dashed border-sand bg-ivory-light/60 px-5 py-8 text-center text-sm text-mocha">
                                Belum ada sewa buku. Pilih buku di katalog lalu ajukan sewa.
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {presentedRentals.map((rental) => (
                                    <article
                                        key={rental.id}
                                        className="flex flex-col gap-3 rounded-xl border border-sand/70 bg-ivory-light p-4 sm:flex-row sm:items-center sm:justify-between"
                                    >
                                        <div className="space-y-1.5">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <Badge variant={RENTAL_STATUS_VARIANTS[rental.status] ?? 'sand'}>
                                                    {rental.status}
                                                </Badge>
                                                <Badge variant={PAYMENT_STATUS_VARIANTS[rental.statusPembayaran] ?? 'sand'}>
                                                    {rental.statusPembayaran}
                                                </Badge>
                                            </div>
                                            <p className="font-serif text-lg font-semibold text-espresso">
                                                {rental.articleTitle}
                                            </p>
                                            <p className="text-xs text-taupe">
                                                {rental.tanggalSewa} &ndash; {rental.tanggalKembali} · {rental.durasiSewa} · {rental.hargaLabel}
                                            </p>
                                        </div>
                                        <Link
                                            href={rental.articleSlug ? `/articles/${rental.articleSlug}` : '/articles'}
                                            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-taupe transition-colors hover:text-espresso"
                                        >
                                            Lihat buku
                                            <Icon name="arrow-right" className="h-3.5 w-3.5" />
                                        </Link>
                                    </article>
                                ))}
                            </div>
                        )}
                    </section>
                )}

                <div className="space-y-5 rounded-2xl border border-sand/60 bg-[#FAF7F2]! growspace-glass-card p-5 shadow-card sm:p-6">
                    <SearchBar
                        id="articles-search"
                        value={query}
                        onValueChange={setQuery}
                        onReset={() => setQuery('')}
                        placeholder="Cari judul buku, penulis, atau kategori..."
                    />

                    <div className="space-y-2">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-taupe">
                            Kategori buku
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
                        <ArticleCard key={article.slug} article={article} className="bg-[#FAF7F2]!" />
                    ))}
                </div>

                {filteredArticles.length === 0 && (
                    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-sand/60 bg-[#FAF7F2]! growspace-glass-card px-6 py-14 text-center">
                        <Icon name="search" className="h-6 w-6 text-taupe" />
                        <p className="text-sm text-mocha">
                            Belum ada buku yang cocok dengan pencarian ini.
                        </p>
                    </div>
                )}
            </div>
            </div>
        </PublicLayout>
    );
}
