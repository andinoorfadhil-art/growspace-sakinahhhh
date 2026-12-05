import { useEffect, useRef, useState } from 'react';
import { useForm } from '@inertiajs/react';
import Badge from '../../Components/Atoms/Badge';
import Button from '../../Components/Atoms/Button';
import FormField from '../../Components/Molecules/FormField';
import AdminLayout from '../../Layouts/AdminLayout';

const DEFAULT_HERO_IMAGE = '/images/hero-kajian.jpg';
const DEFAULT_HERO_CAPTION = 'Majelis Ilmu & Kajian Muslimah · Sakinah Jambi';

function appendCacheBust(url, version) {
    const cacheBust = version === null || version === undefined || version === '' ? null : String(version);

    if (cacheBust === null) {
        return url;
    }

    const separator = url.includes('?') ? '&' : '?';

    return `${url}${separator}v=${encodeURIComponent(cacheBust)}`;
}

function heroImageUrl(path, version = null) {
    if (!path) {
        return DEFAULT_HERO_IMAGE;
    }

    const raw = String(path);

    if (raw.startsWith('http://') || raw.startsWith('https://')) {
        return appendCacheBust(raw, version);
    }

    let normalized = raw.replace(/^\/+/, '');

    if (normalized.startsWith('storage/')) {
        normalized = normalized.slice('storage/'.length).replace(/^\/+/, '');
    }

    return appendCacheBust(`/storage/${normalized}`, version);
}

const TOGGLES = [
    {
        key: 'reminder',
        title: 'Pengingat muhasabah bulanan',
        description: 'Ingatkan anggota saat periode pengisian Self-Assessment dibuka.',
    },
    {
        key: 'weekly_digest',
        title: 'Ringkasan kegiatan mingguan',
        description: 'Kirim ringkasan kajian dan artikel baru kepada anggota aktif.',
    },
    {
        key: 'auto_publish',
        title: 'Publikasi otomatis artikel',
        description: 'Artikel baru langsung tayang tanpa status draf terlebih dahulu.',
    },
];

export default function Settings({ settings }) {
    const [heroPreview, setHeroPreview] = useState(null);
    const heroFileInputRef = useRef(null);
    const form = useForm({
        _method: 'put',
        community_name: settings.community_name ?? '',
        contact_email: settings.contact_email ?? '',
        contact_whatsapp: settings.contact_whatsapp ?? '',
        activity_radius: settings.activity_radius ?? '',
        address: settings.address ?? '',
        instagram: settings.instagram ?? 'sakinah.jambi',
        reminder: settings.reminder ?? '0',
        weekly_digest: settings.weekly_digest ?? '0',
        auto_publish: settings.auto_publish ?? '0',
        hero_image: null,
        hero_image_caption: settings.hero_image_caption || DEFAULT_HERO_CAPTION,
    });

    useEffect(() => {
        if (!(form.data.hero_image instanceof File)) {
            setHeroPreview(null);

            return undefined;
        }

        const objectUrl = URL.createObjectURL(form.data.hero_image);
        setHeroPreview(objectUrl);

        return () => URL.revokeObjectURL(objectUrl);
    }, [form.data.hero_image]);

    const handleSubmit = (submitEvent) => {
        submitEvent.preventDefault();

        form.post('/admin/settings', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                form.setData('hero_image', null);

                if (heroFileInputRef.current) {
                    heroFileInputRef.current.value = '';
                }
            },
        });
    };

    return (
        <AdminLayout
            title="Pengaturan Komunitas | GrowSpace"
            activePath="/admin/settings"
        >
            <div className="space-y-8">
                <header className="space-y-3">
                    <Badge variant="gold">Pengaturan</Badge>
                    <h1 className="font-serif text-3xl font-semibold text-[#FAF0D7] drop-shadow-[0_2px_6px_rgba(18,10,6,0.85)] sm:text-4xl">
                        Pengaturan Komunitas
                    </h1>
                    <p className="text-sm text-[#F3E2BE] drop-shadow-[0_1px_4px_rgba(18,10,6,0.8)]">
                        Atur identitas komunitas dan preferensi pengelolaan panel GrowSpace.
                    </p>
                </header>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <section className="space-y-5 rounded-3xl border border-sand/60 bg-ivory-light growspace-glass-card p-6 shadow-card sm:p-8">
                        <div className="space-y-1 border-b border-sand/70 pb-5">
                            <h2 className="font-serif text-2xl font-semibold text-espresso">
                                Identitas komunitas
                            </h2>
                            <p className="text-xs text-mocha/80">
                                Informasi ini tampil pada halaman publik GrowSpace.
                            </p>
                        </div>

                        <div className="grid gap-5 sm:grid-cols-2">
                            <FormField
                                id="settings-community-name"
                                name="community_name"
                                label="Nama komunitas"
                                required
                                value={form.data.community_name}
                                onChange={(changeEvent) =>
                                    form.setData('community_name', changeEvent.target.value)
                                }
                                error={form.errors.community_name}
                            />
                            <FormField
                                id="settings-contact-email"
                                name="contact_email"
                                label="Email kontak"
                                type="email"
                                required
                                value={form.data.contact_email}
                                onChange={(changeEvent) =>
                                    form.setData('contact_email', changeEvent.target.value)
                                }
                                error={form.errors.contact_email}
                            />
                        </div>

                        <div className="grid gap-5 sm:grid-cols-2">
                            <FormField
                                id="settings-contact-whatsapp"
                                name="contact_whatsapp"
                                label="Nomor WhatsApp"
                                type="tel"
                                required
                                value={form.data.contact_whatsapp}
                                onChange={(changeEvent) =>
                                    form.setData('contact_whatsapp', changeEvent.target.value)
                                }
                                error={form.errors.contact_whatsapp}
                            />
                            <FormField
                                id="settings-radius"
                                name="activity_radius"
                                label="Area kegiatan"
                                value={form.data.activity_radius}
                                onChange={(changeEvent) =>
                                    form.setData('activity_radius', changeEvent.target.value)
                                }
                                error={form.errors.activity_radius}
                            />
                        </div>

                        <FormField
                            id="settings-address"
                            name="address"
                            label="Alamat sekretariat"
                            as="textarea"
                            rows={3}
                            value={form.data.address}
                            onChange={(changeEvent) =>
                                form.setData('address', changeEvent.target.value)
                            }
                            error={form.errors.address}
                        />

                        <FormField
                            id="settings-instagram"
                            name="instagram"
                            label="Instagram"
                            required
                            helper="Nama pengguna tanpa @, misalnya sakinah.jambi."
                            value={form.data.instagram}
                            onChange={(changeEvent) =>
                                form.setData('instagram', changeEvent.target.value)
                            }
                            error={form.errors.instagram}
                        />
                    </section>

                    <section className="space-y-5 rounded-3xl border border-sand/60 bg-ivory-light growspace-glass-card p-6 shadow-card sm:p-8">
                        <div className="space-y-1 border-b border-sand/70 pb-5">
                            <h2 className="font-serif text-2xl font-semibold text-espresso">
                                Foto Sampul / Hero Beranda
                            </h2>
                            <p className="text-xs text-mocha/80">
                                Foto ini tampil di kolom kanan area hero pada halaman Beranda
                                publik. Jika belum ada foto baru, beranda memakai gambar bawaan.
                            </p>
                        </div>

                        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
                            <div>
                                <div className="overflow-hidden rounded-2xl border border-[#D4AF37]/30">
                                    <img
                                        src={heroPreview ?? heroImageUrl(settings.hero_image, settings.hero_image_version ?? null)}
                                        alt="Preview foto hero Beranda"
                                        className="aspect-[4/3] w-full object-cover"
                                    />
                                </div>
                                <p className="mt-2 text-xs text-mocha/80">
                                    {form.data.hero_image instanceof File
                                        ? `Foto baru dipilih: ${form.data.hero_image.name}`
                                        : 'Foto saat ini yang tampil di beranda publik.'}
                                </p>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label
                                        htmlFor="settings-hero-image"
                                        className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.1em] text-taupe"
                                    >
                                        Unggah foto baru
                                    </label>
                                    <input
                                        id="settings-hero-image"
                                        ref={heroFileInputRef}
                                        name="hero_image"
                                        type="file"
                                        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                                        onChange={(changeEvent) =>
                                            form.setData(
                                                'hero_image',
                                                changeEvent.target.files?.[0] ?? null,
                                            )
                                        }
                                        className="block w-full cursor-pointer rounded-xl border border-sand bg-ivory-light px-4 py-2.5 text-sm text-espresso transition-colors file:mr-3 file:rounded-full file:border-0 file:bg-[#38271F] file:px-4 file:py-2 file:text-xs file:font-medium file:text-[#F7EFE5] hover:file:bg-[#2A1D17] focus:outline-none focus:ring-2 focus:ring-gold/30"
                                    />
                                    <p className="mt-1.5 text-xs text-taupe">
                                        Format JPG, JPEG, PNG, atau WEBP. Ukuran maksimal 5 MB.
                                    </p>
                                    {form.errors.hero_image && (
                                        <p
                                            role="alert"
                                            className="mt-1.5 flex items-start gap-1.5 text-xs text-mocha"
                                        >
                                            <span>{form.errors.hero_image}</span>
                                        </p>
                                    )}
                                </div>

                                <FormField
                                    id="settings-hero-caption"
                                    name="hero_image_caption"
                                    label="Keterangan foto"
                                    helper="Tampil di bawah foto pada beranda publik."
                                    placeholder={DEFAULT_HERO_CAPTION}
                                    value={form.data.hero_image_caption}
                                    onChange={(changeEvent) =>
                                        form.setData(
                                            'hero_image_caption',
                                            changeEvent.target.value,
                                        )
                                    }
                                    error={form.errors.hero_image_caption}
                                />
                            </div>
                        </div>
                    </section>

                    <section className="space-y-5 rounded-3xl border border-sand/60 bg-ivory-light growspace-glass-card p-6 shadow-card sm:p-8">
                        <div className="space-y-1 border-b border-sand/70 pb-5">
                            <h2 className="font-serif text-2xl font-semibold text-espresso">
                                Preferensi pengelolaan
                            </h2>
                            <p className="text-xs text-mocha/80">
                                Gunakan sakelar untuk mengubah perilaku pengelolaan komunitas.
                            </p>
                        </div>

                        <div className="space-y-3">
                            {TOGGLES.map((toggle) => (
                                <label
                                    key={toggle.key}
                                    className="flex cursor-pointer items-start justify-between gap-5 rounded-2xl border border-sand/70 bg-ivory-light growspace-glass-card px-4 py-4"
                                >
                                    <span className="min-w-0 space-y-1">
                                        <span className="block text-sm font-medium text-espresso">
                                            {toggle.title}
                                        </span>
                                        <span className="block text-xs text-mocha/80">
                                            {toggle.description}
                                        </span>
                                    </span>
                                    <input
                                        type="checkbox"
                                        checked={
                                            form.data[toggle.key] === '1' ||
                                            form.data[toggle.key] === true
                                        }
                                        onChange={(changeEvent) =>
                                            form.setData(
                                                toggle.key,
                                                changeEvent.target.checked ? '1' : '0',
                                            )
                                        }
                                        className="mt-1 h-5 w-5 shrink-0 cursor-pointer rounded border-sand accent-gold"
                                    />
                                </label>
                            ))}
                        </div>
                    </section>

                    <div className="flex flex-wrap items-center gap-3">
                        <Button type="submit" variant="gold" size="sm" disabled={form.processing}>
                            {form.processing ? 'Menyimpan...' : 'Simpan Perubahan'}
                        </Button>
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => form.reset()}
                        >
                            Kembalikan data awal
                        </Button>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}

