import { useEffect, useMemo, useState } from 'react';
import Badge from '../../Components/Atoms/Badge';
import Icon from '../../Components/Atoms/Icon';
import GalleryHeroShowcase from '../../Components/Organisms/GalleryHeroShowcase';
import { presentGallery } from '../../Data/presenters';
import PublicLayout from '../../Layouts/PublicLayout';

const curatedImage = (photoId) =>
    `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=1200&q=80`;

const CURATED_GALLERY_ITEMS = [
    {
        id: 'curated-kopdar-sakinah',
        title: 'Kopdar Sakinah Jambi',
        category: 'Komunitas',
        dateLabel: '12 September 2026',
        location: 'Jambi',
        story:
            'Pertemuan hangat keluarga Muslimah Jambi untuk saling mengenal, berbagi cerita, dan mempererat ukhuwah di luar rutinitas sehari-hari.',
        image: curatedImage('photo-1511632765486-a01980e01a18'),
    },
    {
        id: 'curated-halaqah-tafsir',
        title: 'Halaqah Tafsir & Doa',
        category: 'Kajian',
        dateLabel: '05 Oktober 2026',
        location: 'Jambi',
        story:
            'Suasana khidmat saat kajian tafsir dan doa bersama. Ilmu yang dibahas pelan-pelan, lalu dibawa pulang menjadi amalan kecil di rumah.',
        image: curatedImage('photo-1517457373958-b7bdd4587205'),
    },
    {
        id: 'curated-lingkaran-parenting',
        title: 'Lingkaran Parenting',
        category: 'Parenting',
        dateLabel: '19 Oktober 2026',
        location: 'Jambi',
        story:
            'Ruang berbagi untuk ibu-ibu tentang pola asuh, kesabaran, dan cara membangun rumah tangga yang tenang dengan kebiasaan sederhana.',
        image: curatedImage('photo-1516627145497-ae6968895b74'),
    },
    {
        id: 'curated-workshop-bekal-sakinah',
        title: 'Workshop Bekal Sakinah',
        category: 'Workshop',
        dateLabel: '02 November 2026',
        location: 'Jambi',
        story:
            'Peserta belajar merancang bekal keluarga: dari pengelolaan waktu, komunikasi, sampai perencanaan kegiatan komunitas yang berkelanjutan.',
        image: curatedImage('photo-1552664730-d307ca884978'),
    },
    {
        id: 'curated-tahsin-bersama',
        title: 'Tahsin & Tilawah Bersama',
        category: 'Kajian',
        dateLabel: '16 November 2026',
        location: 'Jambi',
        story:
            'Barisan peserta menyimak penyempurnaan bacaan Al-Qur’an. Sesi ini menjadi pengingat bahwa belajar ilmu bisa terasa meneduhkan.',
        image: curatedImage('photo-1509062522246-3755977927d7'),
    },
    {
        id: 'curated-panitia-kopdar',
        title: 'Ruang Kecil Panitia',
        category: 'Komunitas',
        dateLabel: '23 November 2026',
        location: 'Jambi',
        story:
            'Di balik setiap pertemuan ada percakapan panitia yang sederhana: memastikan tempat, menyusun rundown, dan saling menguatkan.',
        image: curatedImage('photo-1529156069898-49953e39b3ac'),
    },
];

function DetailRow({ icon, children }) {
    return (
        <span className="inline-flex items-center gap-1.5 text-[#C3B399]">
            <Icon name={icon} className="h-3.5 w-3.5 shrink-0 text-[#C39A55]" />
            {children}
        </span>
    );
}

export default function Gallery({ galleryItems = [] }) {
    const [selectedItem, setSelectedItem] = useState(null);

    const allItems = useMemo(() => {
        const publishedItems = (galleryItems ?? [])
            .map((item, index) =>
                presentGallery({
                    ...item,
                    id: item.id ?? `gallery-${index}`,
                }),
            )
            .filter((item) => Boolean(item?.image));

        return publishedItems.length > 0
            ? publishedItems
            : CURATED_GALLERY_ITEMS.map((item) => presentGallery(item));
    }, [galleryItems]);

    useEffect(() => {
        if (!selectedItem) {
            return undefined;
        }

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                setSelectedItem(null);
            }
        };

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [selectedItem]);

    return (
        <PublicLayout
            title="Sakinah — Galeri Komunitas"
            activePath="/galeri"
            className="bg-transparent"
        >
            <GalleryHeroShowcase
                items={allItems}
                eyebrow="Galeri Komunitas · Jambi"
                onPrimaryAction={setSelectedItem}
                onDetailAction={setSelectedItem}
                primaryActionLabel="Buka detail momen"
                detailButtonLabel="Lihat detail"
                emptyState={
                    <div className="max-w-md rounded-3xl border border-white/20 bg-black/25 px-8 py-12 text-center backdrop-blur-md">
                        <Icon name="eye" className="mx-auto h-8 w-8 text-[#F1D9A4]" />
                        <p className="mt-4 font-condensed text-3xl font-semibold uppercase text-[#FFFDF8]">
                            Belum ada momen
                        </p>
                        <p className="mt-2 font-sans text-sm leading-6 text-[#F1E8D9]">
                            Dokumentasi galeri akan tampil di sini setelah foto
                            pertama ditambahkan.
                        </p>
                    </div>
                }
            />

            {selectedItem && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#0B0C09]/90 p-4 backdrop-blur-md"
                    onClick={() => setSelectedItem(null)}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-label={selectedItem.title}
                        onClick={(event) => event.stopPropagation()}
                        className="relative my-auto w-full max-w-4xl overflow-hidden rounded-[22px] border border-[#B88A3D]/45 bg-[#1D1A15] shadow-[0_40px_100px_-30px_rgba(0,0,0,0.95)]"
                    >
                        <button
                            type="button"
                            onClick={() => setSelectedItem(null)}
                            aria-label="Tutup pratinjau"
                            className="absolute right-4 top-4 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#B88A3D]/45 bg-[#181C18]/90 text-[#EBD5A5] transition-all duration-200 hover:border-[#E8C87C]/80 hover:bg-[#B88A3D]/20 active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C87C]/80"
                        >
                            <Icon name="x" className="h-4 w-4" />
                        </button>

                        <div className="grid max-h-[88vh] overflow-y-auto md:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
                            <div className="relative min-h-64 bg-[#0F0D09] p-2 sm:p-3">
                                <img
                                    src={selectedItem.image}
                                    alt={selectedItem.title}
                                    className="h-full max-h-[70vh] w-full rounded-[12px] border border-[#B88A3D]/25 object-cover"
                                />
                            </div>

                            <div className="space-y-4 p-6 sm:p-8">
                                <Badge variant="gold">{selectedItem.category}</Badge>
                                <h2 className="font-display text-3xl font-medium text-[#F5EFE2]">
                                    {selectedItem.title}
                                </h2>
                                <div className="flex flex-wrap gap-x-4 gap-y-1 font-sans text-xs">
                                    <DetailRow icon="calendar">{selectedItem.dateLabel}</DetailRow>
                                    <DetailRow icon="map-pin">{selectedItem.location}</DetailRow>
                                </div>
                                <p className="font-sans text-sm leading-relaxed text-[#C9BFAD]">
                                    {selectedItem.story}
                                </p>
                                <p className="border-t border-[#B88A3D]/20 pt-4 font-sans text-[10px] uppercase tracking-[0.16em] text-[#8F806A]">
                                    Klik di luar kartu atau tekan Esc untuk menutup
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </PublicLayout>
    );
}
