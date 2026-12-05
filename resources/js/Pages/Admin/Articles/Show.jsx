import Avatar from '../../../Components/Atoms/Avatar';
import Badge from '../../../Components/Atoms/Badge';
import Button from '../../../Components/Atoms/Button';
import Icon from '../../../Components/Atoms/Icon';
import { presentArticle } from '../../../Data/presenters';
import AdminLayout from '../../../Layouts/AdminLayout';

const HEADER_CLASSES =
    'relative overflow-hidden rounded-3xl border border-sand/60 bg-linear-to-br from-ivory-light via-ivory to-sand/40 px-6 py-12 shadow-card sm:px-12';

const READING_CARD_CLASSES =
    'rounded-3xl border border-[#D5C2AA]/85 bg-[#FAF7F2]/92 p-6 shadow-card backdrop-blur-md sm:p-10';

export default function Show({ article }) {
    const presented = presentArticle(article);

    if (! presented) {
        return (
            <AdminLayout title="Buku tidak ditemukan" activePath="/admin/articles" fluid className="bg-transparent">
                <div
                    className="min-h-screen w-full bg-cover bg-center bg-fixed bg-no-repeat"
                    style={{ backgroundImage: "url('/images/bunga.jpeg')" }}
                >
                <div className="relative z-10 mx-auto w-full max-w-2xl px-4 py-16 sm:px-6">
                <div className={`${READING_CARD_CLASSES} space-y-4 p-10 text-center`}>
                    <h1 className="font-serif text-3xl font-semibold text-espresso">
                        Buku tidak ditemukan
                    </h1>
                    <Button href="/admin/articles" variant="gold" size="sm">
                        Kembali ke daftar buku
                    </Button>
                </div>
                </div>
                </div>
            </AdminLayout>
        );
    }

    const paragraphs = (presented.content ?? '')
        .split(/\n+/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean);

    return (
        <AdminLayout
            title={`${presented.title} | Admin GrowSpace`}
            activePath="/admin/articles"
            fluid
            className="bg-transparent"
        >
            <div
                className="min-h-screen w-full bg-cover bg-center bg-fixed bg-no-repeat"
                style={{ backgroundImage: "url('/images/bunga.jpeg')" }}
            >
            <div className="relative z-10 mx-auto w-full max-w-7xl space-y-8 px-4 py-6 pb-16 sm:px-6 md:py-8 lg:px-8">
            <section className={HEADER_CLASSES}>
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full border border-gold/25"
                />
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-24 right-24 h-52 w-52 rounded-full border border-sand/40"
                />

                <div className="relative z-10 mx-auto max-w-3xl space-y-6">
                    {presented.cover_image_url && (
                        <img
                            src={presented.cover_image_url}
                            alt={presented.title}
                            className="h-56 w-full rounded-2xl border border-sand/60 object-cover object-center sm:h-72"
                        />
                    )}

                    <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="gold">{presented.category}</Badge>
                        <Badge variant={presented.rawStatus === 'published' ? 'success' : 'warning'}>
                            {presented.status.toUpperCase()}
                        </Badge>
                        <Badge variant="ivory">{presented.hargaLabel}</Badge>
                        <Badge variant="sand">{presented.durasiSewa}</Badge>
                        <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em] text-taupe">
                            <Icon name="calendar" className="h-3.5 w-3.5" />
                            {presented.date}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em] text-taupe">
                            <Icon name="clock" className="h-3.5 w-3.5" />
                            {presented.readingTime} menit baca
                        </span>
                    </div>

                    <h1 className="font-serif text-4xl font-semibold leading-tight text-espresso sm:text-5xl">
                        {presented.title}
                    </h1>

                    <p className="text-sm leading-relaxed text-mocha/85 sm:text-base">
                        {presented.summary || 'Belum ada ringkasan untuk artikel ini.'}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 border-t border-sand/70 pt-5 text-xs text-taupe">
                        <Avatar name={presented.author} size="sm" />
                        <div className="text-left">
                            <p className="font-medium text-espresso">{presented.author}</p>
                            <p className="mt-0.5 inline-flex items-center gap-1">
                                <Icon name="calendar" className="h-3 w-3" />
                                {presented.date}
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-3 pt-2">
                        <Button href="/admin/dashboard" variant="outline" size="sm">
                            <Icon name="arrow-left" className="h-3.5 w-3.5" />
                            Kembali ke Beranda
                        </Button>
                        <Button href="/admin/articles" variant="gold" size="sm">
                            <Icon name="file-text" className="h-3.5 w-3.5" />
                            Edit Buku
                        </Button>
                    </div>
                </div>
            </section>

            <article className={`${READING_CARD_CLASSES} mx-auto max-w-3xl`}>
                <div className="space-y-6 text-base leading-8 text-espresso">
                    {paragraphs.length > 0 ? (
                        paragraphs.map((paragraph, index) => (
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
                        ))
                    ) : (
                        <p>Belum ada isi artikel yang ditulis.</p>
                    )}

                    <blockquote className="my-8 border-l-2 border-gold pl-6 font-serif text-2xl italic leading-snug text-espresso">
                        “Ilmu yang diamalkan meneduhkan rumah.”
                    </blockquote>
                </div>
            </article>
            </div>
            </div>
        </AdminLayout>
    );
}
