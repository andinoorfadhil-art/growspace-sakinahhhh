import { Link } from '@inertiajs/react';
import Avatar from '../../Components/Atoms/Avatar';
import Badge from '../../Components/Atoms/Badge';
import Button from '../../Components/Atoms/Button';
import Icon from '../../Components/Atoms/Icon';
import ArticleCard from '../../Components/Molecules/ArticleCard';
import { presentArticle } from '../../Data/presenters';
import PublicLayout from '../../Layouts/PublicLayout';

const HERO_BADGE_CLASSES = 'border-white/25! bg-white/15! text-white! backdrop-blur-xs';

export default function ArticleDetail({ article, relatedArticles }) {
    const presented = presentArticle(article);
    const presentedRelatedArticles = (relatedArticles ?? [])
        .map((related) => presentArticle(related))
        .filter(Boolean);

    if (!presented) {
        return (
            <PublicLayout title="Artikel tidak ditemukan">
                <div className="mx-auto max-w-2xl space-y-5 px-6 py-20 text-center">
                    <Icon name="search" className="mx-auto h-8 w-8 text-taupe" />
                    <h1 className="font-serif text-3xl text-espresso">
                        Artikel tidak ditemukan
                    </h1>
                    <p className="text-sm text-mocha/80">
                        Tautan mungkin sudah berubah. Kembali ke katalog untuk membaca artikel
                        lainnya.
                    </p>
                    <Button href="/articles" variant="primary" size="sm">
                        Kembali ke katalog
                    </Button>
                </div>
            </PublicLayout>
        );
    }

    const paragraphs = (presented.content ?? '')
        .split(/\n+/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean);

    return (
        <PublicLayout title={presented.title}>
            <div className="mx-auto max-w-6xl space-y-12 px-6 py-12">
                <Link
                    href="/articles"
                    className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.12em] text-mocha transition-colors hover:text-espresso"
                >
                    <Icon name="arrow-left" className="h-4 w-4" />
                    Kembali ke artikel
                </Link>

                {presented.cover_image_url ? (
                    <div className="relative overflow-hidden rounded-3xl border border-taupe/25 shadow-card">
                        <img
                            src={presented.cover_image_url}
                            alt={presented.title}
                            className="h-[340px] w-full object-cover object-center md:h-[400px]"
                        />
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#1F1812]/90 via-[#1F1812]/50 to-transparent"
                        />

                        <div className="absolute inset-0 flex flex-col justify-end p-6 md:p-10">
                            <div className="mx-auto max-w-3xl space-y-5">
                                <div className="flex flex-wrap items-center gap-2">
                                    <Badge
                                        variant="gold"
                                        className={HERO_BADGE_CLASSES}
                                    >
                                        {presented.category}
                                    </Badge>
                                    <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em] text-white/80">
                                        <Icon name="clock" className="h-3.5 w-3.5" />
                                        {presented.readingTime} menit baca
                                    </span>
                                </div>

                                <h1 className="font-serif text-4xl font-semibold leading-tight text-white sm:text-5xl">
                                    {presented.title}
                                </h1>

                                <p className="text-sm leading-relaxed text-white/85 sm:text-base">
                                    {presented.summary}
                                </p>

                                <div className="flex flex-wrap items-center gap-3 border-t border-white/25 pt-5 text-xs text-white/75">
                                    <Avatar name={presented.author} size="sm" />
                                    <div className="text-left">
                                        <p className="font-medium text-white">
                                            {presented.author}
                                        </p>
                                        <p className="mt-0.5 inline-flex items-center gap-1">
                                            <Icon name="calendar" className="h-3 w-3" />
                                            {presented.date}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="relative overflow-hidden rounded-3xl border border-taupe/25 bg-linear-to-br from-sand/60 via-ivory-light to-sand/30 px-6 py-14 shadow-card sm:px-12">
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full border border-gold/25"
                        />
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -bottom-24 right-24 h-52 w-52 rounded-full border border-taupe/20"
                        />

                        <div className="relative z-10 mx-auto max-w-3xl space-y-5">
                            <div className="flex flex-wrap items-center gap-2">
                                <Badge variant="gold">{presented.category}</Badge>
                                <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em] text-taupe">
                                    <Icon name="clock" className="h-3.5 w-3.5" />
                                    {presented.readingTime} menit baca
                                </span>
                            </div>

                            <h1 className="font-serif text-4xl font-semibold leading-tight text-espresso sm:text-5xl">
                                {presented.title}
                            </h1>

                            <p className="text-sm leading-relaxed text-mocha/85 sm:text-base">
                                {presented.summary}
                            </p>

                            <div className="flex flex-wrap items-center gap-3 border-t border-sand/70 pt-5 text-xs text-taupe">
                                <Avatar name={presented.author} size="sm" />
                                <div className="text-left">
                                    <p className="font-medium text-espresso">
                                        {presented.author}
                                    </p>
                                    <p className="mt-0.5 inline-flex items-center gap-1">
                                        <Icon name="calendar" className="h-3 w-3" />
                                        {presented.date}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                <article className="mx-auto max-w-3xl space-y-6 text-base leading-8 text-mocha/90">
                    {paragraphs.map((paragraph, index) => (
                        <p
                            key={index}
                            className={
                                index === 0
                                    ? 'first-letter:float-left first-letter:mr-2 first-letter:font-serif first-letter:text-6xl first-letter:font-semibold first-letter:leading-none first-letter:text-gold'
                                    : ''
                            }
                        >
                            {paragraph}
                        </p>
                    ))}

                    <blockquote className="my-8 border-l-2 border-gold pl-6 font-serif text-2xl italic leading-snug text-espresso">
                        “Ilmu yang diamalkan meneduhkan rumah.”
                    </blockquote>
                </article>

                <section className="border-t border-taupe/25 pt-10">
                    <div className="mb-6 space-y-1">
                        <h2 className="font-serif text-3xl font-semibold text-espresso">
                            Artikel terkait
                        </h2>
                        <p className="text-sm text-mocha/80">
                            Tulisan lain yang mungkin juga menyentuh perjalananmu.
                        </p>
                    </div>

                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {presentedRelatedArticles.map((related) => (
                            <ArticleCard key={related.slug} article={related} />
                        ))}
                    </div>
                </section>
            </div>
        </PublicLayout>
    );
}
