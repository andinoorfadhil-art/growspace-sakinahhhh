import { useForm, usePage } from '@inertiajs/react';
import Avatar from '../../Components/Atoms/Avatar';
import Badge from '../../Components/Atoms/Badge';
import Button from '../../Components/Atoms/Button';
import Icon from '../../Components/Atoms/Icon';
import FormField from '../../Components/Molecules/FormField';
import AdminLayout from '../../Layouts/AdminLayout';

export default function Profile() {
    const user = usePage().props.auth.user ?? {};
    const flash = usePage().props.flash;
    const form = useForm({
        name: user.name ?? '',
        email: user.email ?? '',
        phone: user.phone ?? '',
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const handleSubmit = (submitEvent) => {
        submitEvent.preventDefault();

        form.put('/admin/profile', {
            preserveScroll: true,
            onSuccess: () => form.reset('current_password', 'password', 'password_confirmation'),
        });
    };

    return (
        <AdminLayout
            title="Profil Admin | GrowSpace"
            activePath="/admin/profile"
        >
            <div className="space-y-8">
                <header className="space-y-3">
                    <Badge variant="gold">Akun administrator</Badge>
                    <h1 className="font-serif text-3xl font-semibold text-espresso sm:text-4xl">
                        Profil Admin
                    </h1>
                    <p className="text-sm text-mocha/85">
                        Perbarui identitas administrator yang digunakan di panel GrowSpace.
                    </p>
                </header>

                <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
                    <aside className="space-y-5">
                        <div className="rounded-3xl border border-taupe/25 bg-espresso p-6 text-center text-ivory shadow-editorial">
                            <Avatar name={form.data.name || user.name || 'Admin'} size="lg" />
                            <h2 className="mt-4 font-serif text-2xl font-semibold">
                                {form.data.name || user.name || 'Admin'}
                            </h2>
                            <p className="mt-1 text-xs text-ivory/70">
                                {user.role_label ?? user.role ?? 'Administrator'}
                            </p>
                            <div className="mt-5 flex justify-center">
                                <Badge variant="gold">Akses penuh</Badge>
                            </div>
                        </div>

                        <div className="rounded-2xl border border-dashed border-taupe/40 p-5 text-xs leading-relaxed text-taupe">
                            Perubahan profil dan kata sandi disimpan langsung ke server
                            GrowSpace.
                        </div>
                    </aside>

                    <form
                        onSubmit={handleSubmit}
                        noValidate
                        className="space-y-5 rounded-3xl border border-taupe/25 bg-ivory-light p-6 shadow-card sm:p-8"
                    >
                        <div className="space-y-1 border-b border-sand/70 pb-5">
                            <h2 className="font-serif text-2xl font-semibold text-espresso">
                                Data administrator
                            </h2>
                            <p className="text-xs text-mocha/80">
                                Pastikan kontak tetap valid agar pemberitahuan komunitas
                                tersampaikan.
                            </p>
                        </div>

                        <FormField
                            id="admin-profile-name"
                            name="name"
                            label="Nama lengkap"
                            required
                            autoComplete="name"
                            value={form.data.name}
                            onChange={(changeEvent) =>
                                form.setData('name', changeEvent.target.value)
                            }
                            error={form.errors.name}
                        />

                        <div className="grid gap-5 sm:grid-cols-2">
                            <FormField
                                id="admin-profile-email"
                                name="email"
                                label="Email"
                                type="email"
                                required
                                autoComplete="email"
                                value={form.data.email}
                                onChange={(changeEvent) =>
                                    form.setData('email', changeEvent.target.value)
                                }
                                error={form.errors.email}
                            />
                            <FormField
                                id="admin-profile-whatsapp"
                                name="phone"
                                label="No. WhatsApp"
                                type="tel"
                                required
                                autoComplete="tel"
                                value={form.data.phone}
                                onChange={(changeEvent) =>
                                    form.setData('phone', changeEvent.target.value)
                                }
                                error={form.errors.phone}
                            />
                        </div>

                        <div className="grid gap-5 sm:grid-cols-2">
                            <FormField
                                id="admin-profile-role"
                                name="role"
                                label="Peran"
                                value={user.role_label ?? user.role ?? 'Administrator'}
                                disabled
                                helper="Peran tidak dapat diubah dari panel ini."
                            />
                            <FormField
                                id="admin-profile-joined"
                                name="joinedAt"
                                label="Bergabung sejak"
                                value="—"
                                disabled
                                helper="Tanggal bergabung tidak tersedia pada akun ini."
                            />
                        </div>

                        <div className="space-y-1 border-b border-sand/70 pb-5 pt-2">
                            <h2 className="font-serif text-2xl font-semibold text-espresso">
                                Ganti kata sandi
                            </h2>
                            <p className="text-xs text-mocha/80">
                                Kosongkan jika tidak ingin mengganti kata sandi.
                            </p>
                        </div>

                        <FormField
                            id="admin-profile-current-password"
                            name="current_password"
                            label="Kata sandi saat ini"
                            type="password"
                            autoComplete="current-password"
                            value={form.data.current_password}
                            onChange={(changeEvent) =>
                                form.setData('current_password', changeEvent.target.value)
                            }
                            error={form.errors.current_password}
                        />

                        <div className="grid gap-5 sm:grid-cols-2">
                            <FormField
                                id="admin-profile-password"
                                name="password"
                                label="Kata sandi baru"
                                type="password"
                                autoComplete="new-password"
                                value={form.data.password}
                                onChange={(changeEvent) =>
                                    form.setData('password', changeEvent.target.value)
                                }
                                error={form.errors.password}
                            />
                            <FormField
                                id="admin-profile-password-confirmation"
                                name="password_confirmation"
                                label="Konfirmasi kata sandi"
                                type="password"
                                autoComplete="new-password"
                                value={form.data.password_confirmation}
                                onChange={(changeEvent) =>
                                    form.setData('password_confirmation', changeEvent.target.value)
                                }
                                error={form.errors.password_confirmation}
                            />
                        </div>

                        {flash?.status && (
                            <div
                                role="status"
                                className="flex items-start gap-2 rounded-xl border border-success/30 bg-success/10 p-4 text-sm text-success"
                            >
                                <Icon name="check-circle" className="mt-px h-4 w-4 shrink-0" />
                                <span>{flash.status}</span>
                            </div>
                        )}

                        <div className="flex flex-wrap items-center gap-3 border-t border-sand/70 pt-5">
                            <Button
                                type="submit"
                                variant="gold"
                                size="sm"
                                disabled={form.processing}
                            >
                                Simpan perubahan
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
            </div>
        </AdminLayout>
    );
}
