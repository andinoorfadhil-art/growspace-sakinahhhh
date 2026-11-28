import { useForm, usePage } from '@inertiajs/react';
import Avatar from '../../Components/Atoms/Avatar';
import Badge from '../../Components/Atoms/Badge';
import Button from '../../Components/Atoms/Button';
import Icon from '../../Components/Atoms/Icon';
import FormField from '../../Components/Molecules/FormField';
import PesertaLayout from '../../Layouts/PesertaLayout';

const DISTRICT_OPTIONS = [
    { value: '', label: 'Pilih kecamatan' },
    { value: 'Telanaipura', label: 'Telanaipura' },
    { value: 'Jambi Timur', label: 'Jambi Timur' },
    { value: 'Jambi Selatan', label: 'Jambi Selatan' },
    { value: 'Danau Sipin', label: 'Danau Sipin' },
    { value: 'Paal Merah', label: 'Paal Merah' },
    { value: 'Alam Barajo', label: 'Alam Barajo' },
    { value: 'Muara Bulian', label: 'Muara Bulian (Batanghari)' },
];

function profileValues(user) {
    return {
        name: user?.name ?? '',
        email: user?.email ?? '',
        phone: user?.phone ?? '',
        district: user?.district ?? '',
        growth_goal: user?.growth_goal ?? '',
    };
}

function formatJoinedDate(date) {
    if (! date) {
        return 'Belum tersedia';
    }

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return 'Belum tersedia';
    }

    return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }).format(parsedDate);
}

function StatCard({ icon, label, value, note }) {
    return (
        <div className="rounded-2xl border border-sand/70 bg-ivory-light p-4">
            <div className="flex items-center gap-2 text-mocha">
                <Icon name={icon} className="h-4 w-4 text-gold" />
                <p className="text-xs font-medium">{label}</p>
            </div>
            <p className="mt-3 font-serif text-3xl font-semibold text-espresso">{value}</p>
            <p className="mt-1 text-[11px] text-taupe">{note}</p>
        </div>
    );
}

export default function Profile() {
    const { auth, flash, activity_summary: activitySummary } = usePage().props;
    const user = auth?.user ?? {};
    const profileForm = useForm(profileValues(user));
    const passwordForm = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const handleProfileSubmit = (submitEvent) => {
        submitEvent.preventDefault();

        profileForm.put('/peserta/profile', { preserveScroll: true });
    };

    const handlePasswordSubmit = (submitEvent) => {
        submitEvent.preventDefault();

        passwordForm.put('/peserta/profile/password', {
            preserveScroll: true,
            onSuccess: () => passwordForm.reset(),
        });
    };

    const handleProfileReset = () => {
        profileForm.assign(profileValues(user));
    };

    return (
        <PesertaLayout title="Profil Peserta" activePath="/peserta/profile">
            <div className="space-y-8">
                {flash?.status && (
                    <div
                        role="status"
                        className="flex items-start gap-2 rounded-xl border border-gold/40 bg-ivory-light p-4 text-sm text-mocha shadow-card"
                    >
                        <Icon name="check-circle" className="mt-px h-4 w-4 shrink-0 text-gold" />
                        <span>{flash.status}</span>
                    </div>
                )}

                <header className="space-y-3">
                    <Badge variant="gold">Pengaturan akun</Badge>
                    <h1 className="font-serif text-3xl font-semibold text-espresso sm:text-4xl">
                        Profil Peserta
                    </h1>
                    <p className="text-sm text-mocha/85">
                        Lihat identitas dan aktivitasmu, lalu perbarui data diri serta kata sandi
                        agar akun tetap aman.
                    </p>
                </header>

                <section
                    className="overflow-hidden rounded-3xl border border-sand/70 bg-ivory-light shadow-card"
                    aria-label="Ringkasan identitas peserta"
                >
                    <div className="bg-linear-to-r from-ivory to-ivory-light p-6 sm:p-8">
                        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                            <Avatar
                                name={user.name ?? ''}
                                size="lg"
                                className="border-gold/50 text-lg"
                            />
                            <div className="min-w-0 space-y-2">
                                <div className="flex flex-wrap items-center gap-2">
                                    <h2 className="font-serif text-2xl font-semibold text-espresso sm:text-3xl">
                                        {user.name ?? 'Anggota GrowSpace'}
                                    </h2>
                                    <Badge variant="gold">Peserta</Badge>
                                </div>
                                <p className="truncate text-sm text-mocha">{user.email ?? '-'}</p>
                                <p className="flex items-center gap-1.5 text-xs text-taupe">
                                    <Icon name="calendar" className="h-3.5 w-3.5 text-gold" />
                                    Bergabung {formatJoinedDate(user.created_at)}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="grid gap-4 border-t border-sand/70 p-6 sm:grid-cols-3 sm:p-8">
                        <StatCard
                            icon="calendar"
                            label="Kegiatan terdaftar"
                            value={activitySummary?.registered_events ?? 0}
                            note="Pendaftaran aktif kamu"
                        />
                        <StatCard
                            icon="file-text"
                            label="Artikel tersimpan"
                            value={activitySummary?.saved_articles ?? 0}
                            note="Tersimpan pada akunmu"
                        />
                        <StatCard
                            icon="book-open"
                            label="Catatan muhasabah"
                            value={activitySummary?.journals ?? 0}
                            note="Jurnal refleksi yang ditulis"
                        />
                    </div>
                </section>

                <div className="grid items-start gap-6 lg:grid-cols-2">
                    <form
                        onSubmit={handleProfileSubmit}
                        noValidate
                        className="space-y-5 rounded-3xl border border-taupe/25 bg-ivory-light p-6 shadow-card sm:p-8"
                    >
                        <div className="space-y-1 border-b border-sand/70 pb-5">
                            <h2 className="font-serif text-2xl font-semibold text-espresso">
                                Informasi pribadi
                            </h2>
                            <p className="text-xs text-mocha/80">
                                Data ini membantu komunitas menghubungkanmu dengan kegiatan yang
                                sesuai.
                            </p>
                        </div>

                        <FormField
                            id="profile-name"
                            name="name"
                            label="Nama lengkap"
                            required
                            minLength={3}
                            autoComplete="name"
                            value={profileForm.data.name}
                            onChange={(changeEvent) =>
                                profileForm.setData('name', changeEvent.target.value)
                            }
                            error={profileForm.errors.name}
                        />

                        <div className="grid gap-5 sm:grid-cols-2">
                            <FormField
                                id="profile-email"
                                name="email"
                                label="Email"
                                type="email"
                                required
                                autoComplete="email"
                                value={profileForm.data.email}
                                onChange={(changeEvent) =>
                                    profileForm.setData('email', changeEvent.target.value)
                                }
                                error={profileForm.errors.email}
                            />

                            <FormField
                                id="profile-phone"
                                name="phone"
                                label="No. WhatsApp"
                                type="tel"
                                required
                                autoComplete="tel"
                                value={profileForm.data.phone}
                                onChange={(changeEvent) =>
                                    profileForm.setData('phone', changeEvent.target.value)
                                }
                                error={profileForm.errors.phone}
                            />
                        </div>

                        <FormField
                            id="profile-district"
                            name="district"
                            label="Domisili / Kecamatan"
                            as="select"
                            required
                            options={DISTRICT_OPTIONS}
                            helper="Saat ini komunitas aktif di Kota Jambi dan sekitarnya."
                            value={profileForm.data.district}
                            onChange={(changeEvent) =>
                                profileForm.setData('district', changeEvent.target.value)
                            }
                            error={profileForm.errors.district}
                        />

                        <FormField
                            id="profile-growth-goal"
                            name="growth_goal"
                            label="Catatan tujuan bertumbuh"
                            as="textarea"
                            rows={5}
                            helper="Apa yang ingin kamu rawat dan perbaiki dalam perjalanan ini?"
                            value={profileForm.data.growth_goal}
                            onChange={(changeEvent) =>
                                profileForm.setData('growth_goal', changeEvent.target.value)
                            }
                            error={profileForm.errors.growth_goal}
                        />

                        <div className="flex flex-wrap items-center gap-3 border-t border-sand/70 pt-5">
                            <Button
                                type="submit"
                                variant="gold"
                                size="md"
                                disabled={profileForm.processing}
                            >
                                Simpan data pribadi
                            </Button>
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={handleProfileReset}
                            >
                                Kembalikan data awal
                            </Button>
                        </div>
                    </form>

                    <div className="space-y-6">
                        <form
                            onSubmit={handlePasswordSubmit}
                            noValidate
                            className="space-y-5 rounded-3xl border border-taupe/25 bg-ivory-light p-6 shadow-card sm:p-8"
                        >
                            <div className="space-y-1 border-b border-sand/70 pb-5">
                                <h2 className="font-serif text-2xl font-semibold text-espresso">
                                    Ubah kata sandi
                                </h2>
                                <p className="text-xs text-mocha/80">
                                    Gunakan kata sandi baru minimal 8 karakter dan bedakan dari
                                    akun lain.
                                </p>
                            </div>

                            <FormField
                                id="password-current"
                                name="current_password"
                                label="Kata sandi saat ini"
                                type="password"
                                required
                                autoComplete="current-password"
                                value={passwordForm.data.current_password}
                                onChange={(changeEvent) =>
                                    passwordForm.setData('current_password', changeEvent.target.value)
                                }
                                error={passwordForm.errors.current_password}
                            />

                            <FormField
                                id="password-new"
                                name="password"
                                label="Kata sandi baru"
                                type="password"
                                required
                                minLength={8}
                                autoComplete="new-password"
                                value={passwordForm.data.password}
                                onChange={(changeEvent) =>
                                    passwordForm.setData('password', changeEvent.target.value)
                                }
                                error={passwordForm.errors.password}
                            />

                            <FormField
                                id="password-confirmation"
                                name="password_confirmation"
                                label="Konfirmasi kata sandi baru"
                                type="password"
                                required
                                autoComplete="new-password"
                                value={passwordForm.data.password_confirmation}
                                onChange={(changeEvent) =>
                                    passwordForm.setData('password_confirmation', changeEvent.target.value)
                                }
                                error={passwordForm.errors.password_confirmation}
                            />

                            <div className="border-t border-sand/70 pt-5">
                                <Button
                                    type="submit"
                                    variant="primary"
                                    size="md"
                                    disabled={passwordForm.processing}
                                >
                                    Perbarui kata sandi
                                </Button>
                            </div>
                        </form>

                        <aside className="rounded-2xl border border-dashed border-taupe/40 bg-ivory p-5 text-xs leading-relaxed text-mocha/80">
                            <p className="font-semibold text-espresso">Tips keamanan akun</p>
                            <p className="mt-2">
                                Perubahan kata sandi tidak mengubah peran akunmu sebagai Peserta.
                                Jika kata sandi baru berhasil disimpan, gunakanlah untuk masuk
                                berikutnya.
                            </p>
                        </aside>
                    </div>
                </div>
            </div>
        </PesertaLayout>
    );
}
