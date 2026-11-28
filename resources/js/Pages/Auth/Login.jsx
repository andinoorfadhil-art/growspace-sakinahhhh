import { Link, useForm, usePage } from '@inertiajs/react';
import Button from '../../Components/Atoms/Button';
import Icon from '../../Components/Atoms/Icon';
import FormField from '../../Components/Molecules/FormField';
import AuthLayout from '../../Layouts/AuthLayout';

const DEMO_ACCOUNTS = [
    {
        label: 'Masuk Cepat Demo Peserta',
        email: 'peserta@growspace.test',
        variant: 'outline',
    },
    {
        label: 'Masuk Cepat Demo Admin',
        email: 'admin@growspace.test',
        variant: 'gold',
    },
];

export default function Login() {
    const flashStatus = usePage().props.flash?.status;
    const form = useForm({
        email: '',
        password: '',
        remember: true,
    });

    const handleSubmit = (submitEvent) => {
        submitEvent.preventDefault();

        form.post('/login', {
            preserveScroll: true,
            onFinish: () => form.reset('password'),
        });
    };

    const loginAsDemo = (email) => {
        form.setData({ email, password: 'password', remember: true });
        form.post('/login', {
            preserveScroll: true,
            onFinish: () => form.reset('password'),
        });
    };

    return (
        <AuthLayout
            title="Masuk ke GrowSpace"
            subtitle="Sambung kembali perjalananmu bersama komunitas Muslimah Sakinah Jambi."
        >
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <FormField
                    id="login-email"
                    name="email"
                    label="Email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="nama@email.com"
                    helper="Gunakan email yang terdaftar di GrowSpace."
                    value={form.data.email}
                    onChange={(changeEvent) => form.setData('email', changeEvent.target.value)}
                    error={form.errors.email}
                />

                <FormField
                    id="login-password"
                    name="password"
                    label="Kata sandi"
                    type="password"
                    required
                    autoComplete="current-password"
                    placeholder="Minimal 8 karakter"
                    value={form.data.password}
                    onChange={(changeEvent) => form.setData('password', changeEvent.target.value)}
                    error={form.errors.password}
                />

                <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                    <label className="flex cursor-pointer items-center gap-2 text-mocha">
                        <input
                            type="checkbox"
                            checked={form.data.remember}
                            onChange={(changeEvent) =>
                                form.setData('remember', changeEvent.target.checked)
                            }
                            className="h-4 w-4 cursor-pointer rounded border-sand accent-gold"
                        />
                        Ingat saya
                    </label>

                    <Link
                        href="/register"
                        className="font-medium text-gold transition-colors hover:text-mocha"
                    >
                        Belum punya akun?
                    </Link>
                </div>

                {flashStatus && (
                    <div
                        role="status"
                        className="flex items-start gap-2 rounded-xl border border-[#B8CBB6] bg-[#E5ECE4] p-3 text-xs text-[#2F4A33]"
                    >
                        <Icon name="check-circle" className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{flashStatus}</span>
                    </div>
                )}

                <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    className="w-full"
                    disabled={form.processing}
                >
                    {form.processing ? 'Memeriksa...' : 'Masuk'}
                </Button>
            </form>

            <div className="mt-6 flex items-center gap-3 text-[11px] uppercase tracking-[0.14em] text-taupe">
                <span className="h-px flex-1 bg-sand/70" />
                atau gunakan akun demo
                <span className="h-px flex-1 bg-sand/70" />
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {DEMO_ACCOUNTS.map((account) => (
                    <Button
                        key={account.email}
                        type="button"
                        variant={account.variant}
                        size="sm"
                        disabled={form.processing}
                        onClick={() => loginAsDemo(account.email)}
                    >
                        {account.label}
                    </Button>
                ))}
            </div>

            <p className="mt-6 text-center text-xs text-mocha">
                Belum punya akun?{' '}
                <Link
                    href="/register"
                    className="font-semibold text-gold transition-colors hover:text-mocha"
                >
                    Daftar sekarang
                </Link>
            </p>
        </AuthLayout>
    );
}
