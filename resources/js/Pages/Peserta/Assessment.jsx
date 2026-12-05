import { useMemo, useState } from 'react';
import { useForm } from '@inertiajs/react';
import Badge from '../../Components/Atoms/Badge';
import Button from '../../Components/Atoms/Button';
import Icon from '../../Components/Atoms/Icon';
import FormField from '../../Components/Molecules/FormField';
import {
    interpretScore,
    presentAssessment,
    presentDimension,
} from '../../Data/presenters';
import PesertaLayout from '../../Layouts/PesertaLayout';

const ASSESSMENT_SCALE = [
    { value: 1, label: 'Sangat kurang' },
    { value: 2, label: 'Kurang' },
    { value: 3, label: 'Cukup' },
    { value: 4, label: 'Baik' },
    { value: 5, label: 'Sangat baik' },
];

export default function Assessment({ dimensions = [], history = [] }) {
    const form = useForm({ answers: {}, reflection_note: '' });
    const [result, setResult] = useState(null);
    const [error, setError] = useState('');

    const presentedDimensions = useMemo(
        () => dimensions.map((dimension) => presentDimension(dimension)).filter(Boolean),
        [dimensions],
    );
    const presentedHistory = useMemo(
        () => history.map((assessment) => presentAssessment(assessment)).filter(Boolean),
        [history],
    );

    const questionCount = presentedDimensions.reduce(
        (count, dimension) => count + dimension.questions.length,
        0,
    );
    const MAX_TOTAL = questionCount * 5;

    const handleAnswer = (questionId, value) => {
        form.setData('answers', { ...form.data.answers, [questionId]: Number(value) });
    };

    const handleSubmit = (submitEvent) => {
        submitEvent.preventDefault();

        const isComplete = presentedDimensions.every((dimension) =>
            dimension.questions.every(
                (_, index) => Boolean(form.data.answers[dimension.questionIds[index]]),
            ),
        );

        if (!isComplete) {
            setError('Lengkapi seluruh pertanyaan sebelum menyimpan muhasabah.');
            return;
        }

        setError('');

        const dimensionResults = presentedDimensions.map((dimension) => {
            const score = dimension.questions.reduce(
                (total, _, index) =>
                    total + Number(form.data.answers[dimension.questionIds[index]] ?? 0),
                0,
            );

            return {
                ...dimension,
                score,
                interpretation: interpretScore(score),
            };
        });

        const total = dimensionResults.reduce((sum, item) => sum + item.score, 0);

        setResult({
            dimensionResults,
            total,
            index: Math.round((total / Math.max(1, MAX_TOTAL)) * 100),
        });

        form.transform((data) => ({
            answers: Object.entries(data.answers).map(([questionId, score]) => ({
                question_id: Number(questionId),
                score: Number(score),
            })),
            reflection_note: data.reflection_note,
        }));
        form.post('/peserta/assessment', {
            preserveScroll: true,
            onSuccess: () => setError(''),
        });
    };

    const focusAreas = result
        ? result.dimensionResults.filter((item) => item.score < 12)
        : [];
    const validationError = error || form.errors.answers;

    return (
        <PesertaLayout
            title="Self-Assessment"
            activePath="/peserta/assessment"
        >
            <div className="space-y-8">
                <header className="space-y-3">
                    <Badge variant="gold" className="text-xs! lg:text-sm!">Ruang Bertumbuh</Badge>
                    <h1 className="font-serif text-3xl font-semibold text-[#FAF0D7] drop-shadow-[0_2px_6px_rgba(18,10,6,0.85)] md:text-4xl lg:text-5xl">
                        Muhasabah Diri
                    </h1>
                    <p className="max-w-3xl text-base leading-relaxed text-[#F3E2BE] drop-shadow-[0_1px_4px_rgba(18,10,6,0.8)] md:text-lg">
                        Luangkan waktu sejenak untuk melihat kembali keseharianmu. Pilih skor yang
                        paling menggambarkan keadaanmu saat ini; tidak ada jawaban yang benar atau
                        salah.
                    </p>
                </header>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border border-sand/60 bg-ivory-light growspace-glass-card px-5 py-4 text-[11px] text-mocha">
                    <span className="text-xs font-semibold uppercase tracking-[0.12em] text-taupe md:text-sm">
                        Skala penilaian
                    </span>
                    {ASSESSMENT_SCALE.map((item) => (
                        <span key={item.value} className="inline-flex items-center gap-1.5 text-sm md:text-base">
                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gold/15 font-semibold text-espresso">
                                {item.value}
                            </span>
                            {item.label}
                        </span>
                    ))}
                </div>

                <form onSubmit={handleSubmit} noValidate className="space-y-6">
                    {presentedDimensions.map((dimension) => (
                        <section
                            key={dimension.key}
                            className="rounded-3xl border border-sand/60 bg-ivory-light growspace-glass-card p-6 shadow-card sm:p-8"
                        >
                            <div className="flex items-start gap-3 border-b border-sand/70 pb-5">
                                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold/15 text-mocha">
                                    <Icon name={dimension.icon} className="h-5 w-5" />
                                </span>
                                <div>
                                    <h2 className="font-serif text-xl font-semibold text-espresso md:text-2xl">
                                        {dimension.name}
                                    </h2>
                                    <p className="mt-1 text-sm text-mocha/80 md:text-base">
                                        {dimension.description}
                                    </p>
                                </div>
                            </div>

                            <div className="mt-5 space-y-6">
                                {dimension.questions.map((question, index) => {
                                    const questionId = dimension.questionIds[index];
                                    const key = questionId ?? `${dimension.key}-${index}`;

                                    return (
                                        <div key={key} className="space-y-3">
                                            <p className="text-base leading-relaxed text-espresso md:text-lg">
                                                <span className="mr-2 text-mocha">
                                                    {index + 1}.
                                                </span>
                                                {question}
                                            </p>

                                            <div
                                                role="group"
                                                aria-label={`Skor untuk pertanyaan ${index + 1} ${dimension.name}`}
                                                className="flex flex-wrap gap-2"
                                            >
                                                {ASSESSMENT_SCALE.map((option) => {
                                                    const active =
                                                        form.data.answers[questionId] === option.value;

                                                    return (
                                                        <button
                                                            key={option.value}
                                                            type="button"
                                                            title={option.label}
                                                            aria-pressed={active}
                                                            onClick={() =>
                                                                handleAnswer(questionId, option.value)
                                                            }
                                                            className={[
                                                                'h-9 w-9 cursor-pointer rounded-full border text-base font-medium transition-colors md:text-lg',
                                                                'focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/70 focus-visible:ring-offset-2 focus-visible:ring-offset-ivory-light',
                                                                active
                                                                    ? 'border-gold bg-gold text-espresso'
                                                                    : 'border-sand/60 text-mocha hover:border-gold hover:bg-gold/10',
                                                            ].join(' ')}
                                                        >
                                                            {option.value}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </section>
                    ))}

                    <FormField
                        id="assessment-note"
                        name="reflection_note"
                        label="Catatan refleksi (opsional)"
                        as="textarea"
                        rows={3}
                        placeholder="Apa yang ingin kamu rawat dari refleksi ini?"
                        value={form.data.reflection_note}
                        onChange={(changeEvent) =>
                            form.setData('reflection_note', changeEvent.target.value)
                        }
                        error={form.errors.reflection_note}
                    />

                    {validationError && (
                        <div
                            role="alert"
                            className="flex items-start gap-2 rounded-xl border border-sand/60 bg-ivory-light growspace-glass-card p-3 text-xs text-mocha"
                        >
                            <Icon name="alert-circle" className="mt-px h-4 w-4 shrink-0" />
                            <span>{validationError}</span>
                        </div>
                    )}

                    <div className="flex flex-wrap items-center gap-3">
                        <Button
                            type="submit"
                            variant="gold"
                            size="md"
                            disabled={form.processing}
                        >
                            Lihat hasil muhasabah
                            <Icon name="arrow-right" className="h-4 w-4" />
                        </Button>
                        <span className="text-[11px] text-taupe">
                            Hasil muhasabah berhasil disimpan.
                        </span>
                    </div>
                </form>

                {result && (
                    <section className="space-y-6 rounded-3xl border border-gold/40 bg-linear-to-br from-gold/10 via-ivory-light to-sand/20 p-6 shadow-card sm:p-8">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="space-y-1">
                                <Badge variant="gold">Hasil muhasabah</Badge>
                                <h2 className="font-serif text-3xl font-semibold text-espresso">
                                    Indeks pertumbuhan {result.index}%
                                </h2>
                                <p className="text-sm text-mocha/80">
                                    Total skor {result.total} dari {MAX_TOTAL}. Angka ini hanya
                                    gambaran, bukan penilaian.
                                </p>
                            </div>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => setResult(null)}
                            >
                                Ulangi muhasabah
                            </Button>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                            {result.dimensionResults.map((item, index) => {
                                const maxScore = item.questions.length * 5;

                                return (
                                    <div
                                        key={item.key ?? index}
                                        className="rounded-2xl border border-sand/40 bg-ivory-light growspace-glass-card p-5"
                                    >
                                        <div className="flex items-center justify-between gap-3">
                                            <h3 className="font-serif text-lg font-semibold text-espresso">
                                                {item.name}
                                            </h3>
                                            <span className="text-xs font-medium text-mocha">
                                                {item.score}/{maxScore}
                                            </span>
                                        </div>

                                        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-sand/50">
                                            <div
                                                className="h-full rounded-full bg-gold transition-all duration-500"
                                                style={{
                                                    width: `${(item.score / Math.max(1, maxScore)) * 100}%`,
                                                }}
                                            />
                                        </div>

                                        <p className="mt-3 text-xs font-semibold uppercase tracking-[0.1em] text-mocha">
                                            {item.interpretation.label}
                                        </p>
                                        <p className="mt-1.5 text-xs leading-relaxed text-mocha/85">
                                            {item.interpretation.description}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="rounded-2xl border border-gold/30 bg-ivory-light growspace-glass-card p-5">
                            <h3 className="font-serif text-xl text-espresso">
                                Rekomendasi refleksi
                            </h3>
                            {focusAreas.length > 0 ? (
                                <ul className="mt-3 space-y-2 text-sm text-mocha/90">
                                    {focusAreas.map((item, index) => (
                                        <li key={item.key ?? index} className="flex items-start gap-2">
                                            <Icon
                                                name="sparkles"
                                                className="mt-0.5 h-4 w-4 shrink-0 text-mocha"
                                            />
                                            <span>
                                                <strong className="font-medium text-espresso">
                                                    {item.name}
                                                </strong>{' '}
                                                — {item.interpretation.description}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="mt-3 text-sm text-mocha/90">
                                    Semua dimensi sudah menunjukkan keadaan yang mengakar. Jaga
                                    keseimbangan dan berbagi ruang tumbuh dengan orang di sekitar.
                                </p>
                            )}
                            <Button
                                href="/peserta/journal"
                                variant="ghost"
                                size="sm"
                                className="mt-4"
                            >
                                Tulis jurnal refleksi
                            </Button>
                        </div>
                    </section>
                )}

                <section className="space-y-5">
                    <div>
                        <h2 className="font-serif text-2xl font-semibold text-espresso sm:text-3xl">
                            Riwayat muhasabah
                        </h2>
                        <p className="mt-1 text-sm text-mocha/80">
                            Perkembangan skor muhasabah yang sudah kamu simpan.
                        </p>
                    </div>

                    <div className="overflow-hidden rounded-2xl border border-sand/60 bg-ivory-light growspace-glass-card shadow-card">
                        <div className="hidden grid-cols-[1.3fr_0.7fr_0.7fr_1.5fr] gap-4 border-b border-sand/60 bg-sand/30 px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-mocha sm:grid">
                            <span>Periode</span>
                            <span>Total skor</span>
                            <span>Indeks</span>
                            <span>Catatan</span>
                        </div>

                        {presentedHistory.map((item) => (
                            <div
                                key={item.id}
                                className="grid gap-2 border-b border-sand/60 px-5 py-4 text-xs last:border-b-0 sm:grid-cols-[1.3fr_0.7fr_0.7fr_1.5fr] sm:items-center sm:gap-4"
                            >
                                <div>
                                    <p className="font-medium text-espresso">{item.month}</p>
                                    <p className="mt-0.5 text-taupe">{item.date}</p>
                                </div>
                                <p className="font-serif text-sm text-mocha">
                                    {item.total}/{MAX_TOTAL}
                                </p>
                                <div>
                                    <Badge variant="gold">
                                        <span className="font-serif">{item.index}%</span>
                                    </Badge>
                                </div>
                                <p className="leading-relaxed text-mocha/85">
                                    {item.note || '—'}
                                </p>
                            </div>
                        ))}

                        {presentedHistory.length === 0 && (
                            <p className="px-5 py-10 text-center text-sm text-mocha">
                                Belum ada riwayat muhasabah.
                            </p>
                        )}
                    </div>
                </section>
            </div>
        </PesertaLayout>
    );
}

