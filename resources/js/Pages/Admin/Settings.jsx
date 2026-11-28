import { useForm, usePage } from '@inertiajs/react';
import Badge from '../../Components/Atoms/Badge';
import Button from '../../Components/Atoms/Button';
import Icon from '../../Components/Atoms/Icon';
import FormField from '../../Components/Molecules/FormField';
import AdminLayout from '../../Layouts/AdminLayout';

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
    const flash = usePage().props.flash;
    const form = useForm({
        community_name: settings.community_name ?? '',
        contact_email: settings.contact_email ?? '',
        contact_whatsapp: settings.contact_whatsapp ?? '',
        activity_radius: settings.activity_radius ?? '',
        address: settings.address ?? '',
        reminder: settings.reminder ?? '0',
        weekly_digest: settings.weekly_digest ?? '0',
        auto_publish: settings.auto_publish ?? '0',
    });

    const handleSubmit = (submitEvent) => {
        submitEvent.preventDefault();

        form.put('/admin/settings', { preserveScroll: true });
    };

    return (
        <AdminLayout
            title="Pengaturan Komunitas | GrowSpace"
            activePath="/admin/settings"
        >
            <div className="space-y-8">
                <header className="space-y-3">
                    <Badge variant="gold">Pengaturan</Badge>
                    <h1 className="font-serif text-3xl font-semibold text-espresso sm:text-4xl">
                        Pengaturan Komunitas
                    </h1>
                    <p className="text-sm text-mocha/85">
                        Atur identitas komunitas dan preferensi pengelolaan panel GrowSpace.
                    </p>
                </header>

                {flash?.status && (
                    <div
                        role="status"
                        className="flex items-start gap-2 rounded-xl border border-success/30 bg-success/10 p-4 text-sm text-success"
                    >
                        <Icon name="check-circle" className="mt-px h-4 w-4 shrink-0" />
                        <span>{flash.status}</span>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <section className="space-y-5 rounded-3xl border border-taupe/25 bg-ivory-light p-6 shadow-card sm:p-8">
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
                    </section>

                    <section className="space-y-5 rounded-3xl border border-taupe/25 bg-ivory-light p-6 shadow-card sm:p-8">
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
                                    className="flex cursor-pointer items-start justify-between gap-5 rounded-2xl border border-sand/70 bg-ivory px-4 py-4"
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
                            Simpan pengaturan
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
