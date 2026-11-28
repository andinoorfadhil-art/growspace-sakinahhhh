import Badge from '../Components/Atoms/Badge';
import Button from '../Components/Atoms/Button';
import Icon from '../Components/Atoms/Icon';
import StatCard from '../Components/Molecules/StatCard';
import ArticleGrid from '../Components/Organisms/ArticleGrid';
import EventGrid from '../Components/Organisms/EventGrid';
import HeroSection from '../Components/Organisms/HeroSection';
import { presentArticle, presentEvent } from '../Data/presenters';
import PublicLayout from '../Layouts/PublicLayout';

export default function Welcome({ stats = [], events = [], articles = [], myRegistrations = [] }) {
    const registrationsByEvent = myRegistrations.reduce((grouped, registration) => {
        grouped[registration.event_id] = registration;

        return grouped;
    }, {});

    const upcomingEvents = events
        .filter((event) => event.status !== 'draft')
        .slice(0, 6)
        .map((event) => presentEvent(event, registrationsByEvent[event.id]));
    const publishedArticles = articles.slice(0, 3).map(presentArticle);

    return (
        <PublicLayout title="Beranda">
            <div className="mx-auto max-w-7xl space-y-20 px-6 py-10 sm:py-14">
                <HeroSection />

                <section
                    id="komunitas"
                    className="grid items-center gap-10 rounded-3xl border border-taupe/25 bg-ivory-light p-8 shadow-card lg:grid-cols-[1.1fr_0.9fr] lg:p-12"
                >
                    <div className="space-y-5">
                        <Badge variant="gold">Tentang kami</Badge>

                        <h2 className="font-serif text-3xl font-semibold leading-snug text-espresso sm:text-4xl">
                            Komunitas Muslimah Sakinah Jambi
                        </h2>

                        <p className="text-sm leading-relaxed text-mocha/90">
                            GrowSpace adalah ruang kecil di Jambi tempat keluarga Muslimah
                            bertemu, belajar, dan saling menguatkan. Kami merawat ilmu lewat
                            kajian, merawat ukhuwah lewat kegiatan, dan merawat hari lewat
                            cerita-cerita yang jujur.
                        </p>

                        <p className="text-sm leading-relaxed text-mocha/90">
                            Tumbuh tidak perlu tergesa. Di sini, setiap langkah pelan pun punya
                            tempat untuk disyukuri.
                        </p>

                        <div className="grid gap-4 sm:grid-cols-3">
                            {stats.map((stat) => (
                                <StatCard key={stat.label} {...stat} />
                            ))}
                        </div>

                        <Button href="/#komunitas" variant="outline" size="sm">
                            Kenali kami lebih dekat
                            <Icon name="arrow-right" className="h-3.5 w-3.5" />
                        </Button>
                    </div>

                    <div className="relative flex min-h-72 items-center justify-center overflow-hidden rounded-2xl border border-sand bg-linear-to-br from-sand/60 via-ivory-light to-sand/30">
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full border border-gold/25"
                        />
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -bottom-20 -left-12 h-52 w-52 rounded-full border border-taupe/20"
                        />

                        <div className="relative z-10 flex flex-col items-center gap-4 px-6 text-center">
                            <span className="flex h-16 w-16 items-center justify-center rounded-full border border-gold/40 bg-gold/10 text-gold">
                                <Icon name="book-open" className="h-7 w-7" />
                            </span>
                            <p className="font-serif text-2xl italic leading-snug text-mocha">
                                “Ilmu yang diamalkan meneduhkan rumah.”
                            </p>
                            <Badge variant="sand">Sakinah · Jambi</Badge>
                        </div>
                    </div>
                </section>

                <EventGrid events={upcomingEvents} />

                <ArticleGrid articles={publishedArticles} />

                <section className="rounded-3xl bg-espresso px-6 py-12 text-center text-ivory shadow-editorial sm:px-12">
                    <div className="mx-auto max-w-2xl space-y-5">
                        <Badge variant="gold">Gabung komunitas</Badge>

                        <h2 className="font-serif text-3xl font-semibold sm:text-4xl">
                            Ruang untuk bertumbuh bersama.
                        </h2>

                        <p className="text-sm leading-relaxed text-ivory/75">
                            Jangan berjalan sendirian. Temukan teman seperjuangan, ilmu yang
                            menenangkan, dan kegiatan yang bisa kamu ikuti mulai hari ini.
                        </p>

                        <Button href="/register" variant="gold" size="md">
                            Daftar sekarang
                            <Icon name="arrow-right" className="h-4 w-4" />
                        </Button>
                    </div>
                </section>
            </div>
        </PublicLayout>
    );
}
