import { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import Button from '../../Components/Atoms/Button';
import Icon from '../../Components/Atoms/Icon';
import FormField from '../../Components/Molecules/FormField';

export default function Login() {
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);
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

    return (
        <>
            <Head title="Masuk ke GrowSpace" />

            <div className="relative isolate min-h-screen bg-[url('/images/bubbbb.jpeg')] bg-cover bg-center bg-no-repeat">
                <div className="pointer-events-none absolute inset-0 bg-[#1E1610]/55" aria-hidden="true" />
                <div className="relative z-10 flex min-h-screen flex-col">
                    <div className="flex w-full flex-1 items-center px-6 py-12 sm:py-16">
                        <div className="mx-auto grid w-full max-w-5xl grid-cols-1 items-center gap-10 sm:gap-12 lg:grid-cols-12">
                            {/* Kolom kiri — sambutan & tipografi editorial */}
                            <div className="text-left lg:col-span-7 lg:self-start lg:pt-4">
                                <Link
                                    href="/"
                                    className="inline-flex items-center gap-2 rounded-full bg-[#F5EFE6] px-3.5 py-1.5 text-xs font-semibold text-[#38271F] shadow-sm transition-colors hover:bg-[#FAF7F2]"
                                >
                                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#38271F] text-[#F5EFE6]">
                                        <Icon name="plus" className="h-3 w-3" />
                                    </span>
                                    GrowSpace
                                </Link>

                                <p className="mt-5 text-xs uppercase tracking-[0.2em] text-[#E5D3B3]/80">
                                    Ruang Tumbuh Komunitas
                                </p>

                                <h1 className="mt-2 font-['Playfair_Display'] text-4xl font-bold leading-[1.12] text-[#F7EFE5] sm:text-5xl lg:text-[54px]">
                                    Ruang Tenang untuk Terus Belajar
                                </h1>

                                <div className="my-5 h-[1px] w-14 bg-[#D4AF37]/60" />

                                <div className="space-y-4 font-['Playfair_Display'] text-lg leading-relaxed text-[#F5ECE0]/90 lg:text-[20px]">
                                    <p>
                                        Di tengah kesibukan sehari-hari, kita selalu butuh tempat untuk
                                        berhenti sejenak, meluruskan niat, dan menambah bekal ilmu.
                                    </p>
                                    <p>
                                        GrowSpace Sakinah Jambi hadir sebagai ruang nyaman untuk kita
                                        belajar bareng, bertukar cerita, dan saling menguatkan dalam
                                        kebaikan.
                                    </p>
                                </div>

                                <p className="mt-6 inline-flex items-center gap-2 text-sm text-[#E5D3B3]/80">
                                    <svg
                                        className="h-4 w-4"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                        strokeWidth="1.6"
                                        aria-hidden="true"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M12 20.25v-7.5m0 0c0-4.14 3.36-7.5 7.5-7.5 0 4.14-3.36 7.5-7.5 7.5zm0 0c0-3.728-3.022-6.75-6.75-6.75 0 3.728 3.022 6.75 6.75 6.75z"
                                        />
                                    </svg>
                                    Komunitas Muslimah Sakinah Jambi · Jambi, Indonesia
                                </p>
                            </div>

                            {/* Kolom kanan — kartu form login */}
                            <div className="lg:col-span-5">
                                <div className="rounded-3xl border border-[#D5C2AA]/85 bg-[#F5EFE6] p-7 shadow-[0_24px_60px_rgba(18,10,6,0.35)] sm:p-9">
                                    <h2 className="font-serif text-3xl font-semibold text-[#38271F]">
                                        Masuk ke GrowSpace
                                    </h2>
                                    <p className="mt-2 text-sm leading-relaxed text-mocha">
                                        Sambung kembali perjalananmu bersama komunitas Muslimah Sakinah
                                        Jambi.
                                    </p>

                                    <form
                                        onSubmit={handleSubmit}
                                        noValidate
                                        className="mt-7 space-y-5"
                                    >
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
                                            onChange={(changeEvent) =>
                                                form.setData('email', changeEvent.target.value)
                                            }
                                            error={form.errors.email}
                                        />

                                        <div className="relative">
                                            <FormField
                                                id="login-password"
                                                name="password"
                                                label="Kata sandi"
                                                type={isPasswordVisible ? 'text' : 'password'}
                                                required
                                                autoComplete="current-password"
                                                placeholder="Minimal 8 karakter"
                                                inputClassName="pr-11"
                                                value={form.data.password}
                                                onChange={(changeEvent) =>
                                                    form.setData(
                                                        'password',
                                                        changeEvent.target.value,
                                                    )
                                                }
                                                error={form.errors.password}
                                            />
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setIsPasswordVisible((visible) => !visible)
                                                }
                                                aria-label={
                                                    isPasswordVisible
                                                        ? 'Sembunyikan kata sandi'
                                                        : 'Lihat kata sandi'
                                                }
                                                aria-pressed={isPasswordVisible}
                                                className="absolute right-3 top-[27px] flex h-8 w-8 items-center justify-center rounded-full text-taupe transition-colors hover:bg-sand/40 hover:text-espresso focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/70"
                                            >
                                                <Icon
                                                    name={isPasswordVisible ? 'x-circle' : 'eye'}
                                                    className="h-4 w-4"
                                                />
                                            </button>
                                        </div>

                                        <div className="flex items-center text-xs">
                                            <label className="flex cursor-pointer items-center gap-2 text-mocha">
                                                <input
                                                    type="checkbox"
                                                    checked={form.data.remember}
                                                    onChange={(changeEvent) =>
                                                        form.setData(
                                                            'remember',
                                                            changeEvent.target.checked,
                                                        )
                                                    }
                                                    className="h-4 w-4 cursor-pointer rounded border-sand accent-gold"
                                                />
                                                Ingat saya
                                            </label>
                                        </div>

                                        <Button
                                            type="submit"
                                            variant="primary"
                                            size="md"
                                            className="w-full bg-[#38271F] text-[#F7EFE5] hover:bg-[#2A1D17]!"
                                            disabled={form.processing}
                                        >
                                            {form.processing ? 'Memeriksa...' : 'Masuk'}
                                        </Button>

                                        <div className="flex items-center gap-3 text-xs text-[#38271F]/60">
                                            <span className="h-[1px] flex-1 bg-[#38271F]/15" />
                                            <span>atau</span>
                                            <span className="h-[1px] flex-1 bg-[#38271F]/15" />
                                        </div>

                                        <Link
                                            href="/"
                                            className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#38271F]/30 px-6 py-2.5 text-sm font-medium tracking-wide text-[#38271F] transition-colors duration-300 hover:bg-[#38271F]/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5EFE6]"
                                        >
                                            <Icon name="user" className="h-4 w-4" />
                                            Masuk sebagai Tamu
                                        </Link>
                                    </form>
                                </div>

                                <p className="mt-4 text-center text-xs leading-relaxed text-[#F5ECE0]/85">
                                    Dengan melanjutkan, kamu menyetujui penggunaan data sesuai
                                    kebijakan privasi GrowSpace.
                                </p>
                            </div>
                        </div>
                    </div>

                    <p className="px-6 pb-8 text-center text-xs tracking-widest text-[#E5D3B3]/70">
                        © 2026 GROWSPACE · SAKINAH JAMBI
                    </p>
                </div>
            </div>
        </>
    );
}
