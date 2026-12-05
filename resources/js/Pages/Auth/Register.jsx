import { Link, useForm } from '@inertiajs/react';
import Button from '../../Components/Atoms/Button';
import FormField from '../../Components/Molecules/FormField';
import AuthLayout from '../../Layouts/AuthLayout';

const DOMISILI_OPTIONS = [
    { value: '', label: 'Pilih kecamatan' },
    { value: 'Telanaipura', label: 'Telanaipura' },
    { value: 'Jambi Timur', label: 'Jambi Timur' },
    { value: 'Jambi Selatan', label: 'Jambi Selatan' },
    { value: 'Danau Sipin', label: 'Danau Sipin' },
    { value: 'Paal Merah', label: 'Paal Merah' },
    { value: 'Alam Barajo', label: 'Alam Barajo' },
    { value: 'Muara Bulian', label: 'Muara Bulian' },
];

export default function Register() {
    const form = useForm({
        name: '',
        email: '',
        phone: '',
        district: '',
        password: '',
        password_confirmation: '',
    });

    const updateField = (field) => (changeEvent) => {
        form.setData(field, changeEvent.target.value);
    };

    const handleSubmit = (submitEvent) => {
        submitEvent.preventDefault();

        form.post('/register', {
            preserveScroll: true,
            onFinish: () => form.reset('password', 'password_confirmation'),
        });
    };

    return (
        <AuthLayout
            title="Daftar Anggota Baru"
            subtitle="Bergabung dengan Komunitas Muslimah Sakinah Jambi dan mulai tumbuh bersama."
        >
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <FormField
                    id="register-name"
                    name="name"
                    label="Nama lengkap"
                    required
                    autoComplete="name"
                    placeholder="Nama sesuai identitas"
                    value={form.data.name}
                    onChange={updateField('name')}
                    error={form.errors.name}
                />

                <FormField
                    id="register-email"
                    name="email"
                    label="Email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="nama@email.com"
                    value={form.data.email}
                    onChange={updateField('email')}
                    error={form.errors.email}
                />

                <FormField
                    id="register-whatsapp"
                    name="phone"
                    label="No. WhatsApp"
                    required
                    type="tel"
                    autoComplete="tel"
                    placeholder="08xxxxxxxxxx"
                    value={form.data.phone}
                    onChange={updateField('phone')}
                    error={form.errors.phone}
                />

                <FormField
                    id="register-domisili"
                    name="district"
                    label="Domisili / Kecamatan"
                    as="select"
                    required
                    options={DOMISILI_OPTIONS}
                    helper="Saat ini fokus di wilayah Kota Jambi dan sekitarnya."
                    value={form.data.district}
                    onChange={updateField('district')}
                    error={form.errors.district}
                />

                <FormField
                    id="register-password"
                    name="password"
                    label="Kata sandi"
                    type="password"
                    required
                    autoComplete="new-password"
                    placeholder="Minimal 8 karakter"
                    value={form.data.password}
                    onChange={updateField('password')}
                    error={form.errors.password}
                />

                <FormField
                    id="register-password-confirmation"
                    name="password_confirmation"
                    label="Konfirmasi kata sandi"
                    type="password"
                    required
                    autoComplete="new-password"
                    placeholder="Ulangi kata sandi"
                    value={form.data.password_confirmation}
                    onChange={updateField('password_confirmation')}
                    error={form.errors.password_confirmation}
                />

                <Button
                    type="submit"
                    variant="gold"
                    size="md"
                    className="w-full"
                    disabled={form.processing}
                >
                    {form.processing ? 'Mendaftarkan...' : 'Buat akun'}
                </Button>
            </form>

            <p className="mt-6 text-center text-xs text-mocha">
                Sudah punya akun?{' '}
                <Link
                    href="/login"
                    className="font-semibold text-mocha transition-colors hover:text-espresso"
                >
                    Masuk di sini
                </Link>
            </p>
        </AuthLayout>
    );
}

