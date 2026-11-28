<?php

namespace App\Http\Controllers;

use App\Http\Requests\SaveJournalRequest;
use App\Http\Requests\StoreAssessmentRequest;
use App\Http\Requests\UpdatePasswordRequest;
use App\Http\Requests\UpdateProfileRequest;
use App\Models\Assessment;
use App\Models\AssessmentAnswer;
use App\Models\AssessmentDimension;
use App\Models\AssessmentQuestion;
use App\Models\Event;
use App\Models\EventRegistration;
use App\Models\Journal;
use App\Models\User;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class PesertaController extends Controller
{
    public function dashboard(): Response
    {
        $user = $this->currentUser();

        $registrations = $user->eventRegistrations()
            ->with('event')
            ->where('status', '!=', 'cancelled')
            ->latest('created_at')
            ->get();

        $latestAssessment = $user->assessments()->latest('submitted_at')->first();

        $dimensions = AssessmentDimension::query()
            ->orderBy('sort_order')
            ->get(['id', 'key', 'name', 'icon', 'description']);

        $journalCount = $user->journals()->count();

        $upcomingRegistration = $registrations->first(
            fn (EventRegistration $registration): bool => $registration->event?->status === 'upcoming'
                && $registration->event->event_date->greaterThanOrEqualTo(today()),
        );

        return Inertia::render('Peserta/Dashboard', [
            'registrations' => $registrations,
            'latestAssessment' => $latestAssessment,
            'dimensions' => $dimensions,
            'journalCount' => $journalCount,
            'upcomingEvent' => $upcomingRegistration?->event,
            'stats' => [
                [
                    'label' => 'Kajian diikuti',
                    'value' => (string) $registrations->count(),
                    'icon' => 'calendar',
                    'accent' => 'gold',
                    'note' => 'Pendaftaran aktif milikmu',
                    'trend' => 'up',
                ],
                [
                    'label' => 'Indeks muhasabah',
                    'value' => $this->assessmentIndex($latestAssessment).'%',
                    'icon' => 'sparkles',
                    'accent' => 'espresso',
                    'note' => $latestAssessment ? 'Dari asesmen terakhir' : 'Belum ada asesmen',
                    'trend' => 'up',
                ],
                [
                    'label' => 'Catatan jurnal',
                    'value' => (string) $journalCount,
                    'icon' => 'file-text',
                    'accent' => 'mocha',
                    'note' => 'Refleksi yang tersimpan',
                    'trend' => 'neutral',
                ],
            ],
        ]);
    }

    public function events(): Response
    {
        $user = $this->currentUser();

        $registrations = $user->eventRegistrations()
            ->with('event')
            ->latest('created_at')
            ->get();

        $registeredEventIds = $registrations
            ->where('status', '!=', 'cancelled')
            ->pluck('event_id')
            ->all();

        $availableEvents = Event::query()
            ->upcoming()
            ->whereNotIn('id', $registeredEventIds)
            ->with('registrations:id,event_id,status')
            ->orderBy('event_date')
            ->get();

        return Inertia::render('Peserta/Events', [
            'registrations' => $registrations,
            'availableEvents' => $availableEvents,
        ]);
    }

    public function register(Event $event, Request $request): RedirectResponse
    {
        $user = $this->currentUser();

        if ($event->status !== 'upcoming') {
            throw ValidationException::withMessages([
                'event' => 'Pendaftaran untuk kajian ini sudah ditutup.',
            ]);
        }

        DB::transaction(function () use ($event, $user): void {
            $lockedEvent = Event::query()->whereKey($event->id)->lockForUpdate()->firstOrFail();

            $existing = EventRegistration::query()
                ->where('user_id', $user->id)
                ->where('event_id', $lockedEvent->id)
                ->lockForUpdate()
                ->first();

            if ($existing && $existing->status !== 'cancelled') {
                throw ValidationException::withMessages([
                    'event' => 'Anda sudah terdaftar pada kajian ini.',
                ]);
            }

            $registeredCount = EventRegistration::query()
                ->where('event_id', $lockedEvent->id)
                ->where('status', '!=', 'cancelled')
                ->count();

            if ($registeredCount >= $lockedEvent->quota) {
                throw ValidationException::withMessages([
                    'event' => 'Maaf, kuota kajian ini sudah penuh.',
                ]);
            }

            if ($existing) {
                $existing->update(['status' => 'registered']);
            } else {
                EventRegistration::create([
                    'user_id' => $user->id,
                    'event_id' => $lockedEvent->id,
                    'status' => 'registered',
                ]);
            }
        });

        return back()->with('status', "Pendaftaran {$event->title} berhasil. Sampai bertemu di kajian!");
    }

    public function cancelRegistration(Event $event): RedirectResponse
    {
        $registration = EventRegistration::query()
            ->where('user_id', $this->currentUser()->id)
            ->where('event_id', $event->id)
            ->firstOrFail();

        if ($registration->status === 'cancelled') {
            throw ValidationException::withMessages([
                'event' => 'Pendaftaran ini memang sudah dibatalkan.',
            ]);
        }

        $registration->update(['status' => 'cancelled']);

        return back()->with('status', "Pendaftaran {$event->title} dibatalkan. Kuota dikembalikan.");
    }

    public function assessment(): Response
    {
        $dimensions = AssessmentDimension::query()
            ->with(['questions' => fn ($query) => $query->orderBy('sort_order')])
            ->orderBy('sort_order')
            ->get();

        return Inertia::render('Peserta/Assessment', [
            'dimensions' => $dimensions,
            'history' => $this->currentUser()->assessments()->latest('submitted_at')->get(),
        ]);
    }

    public function storeAssessment(StoreAssessmentRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $user = $this->currentUser();

        /** @var Collection<int, AssessmentQuestion> $questions */
        $questions = AssessmentQuestion::query()
            ->with('dimension:id,key')
            ->whereIn('id', collect($validated['answers'])->pluck('question_id'))
            ->get()
            ->keyBy('id');

        $dimensionScores = [];

        foreach ($validated['answers'] as $answer) {
            $question = $questions->get($answer['question_id']);
            $key = $question->dimension->key;
            $dimensionScores[$key] = ($dimensionScores[$key] ?? 0) + (int) $answer['score'];
        }

        DB::transaction(function () use ($user, $validated, $dimensionScores): void {
            $assessment = Assessment::create([
                'user_id' => $user->id,
                'total_score' => array_sum($dimensionScores),
                'dimension_scores' => $dimensionScores,
                'reflection_note' => $validated['reflection_note'] ?? null,
                'submitted_at' => now(),
            ]);

            foreach ($validated['answers'] as $answer) {
                AssessmentAnswer::create([
                    'assessment_id' => $assessment->id,
                    'question_id' => $answer['question_id'],
                    'score' => $answer['score'],
                ]);
            }
        });

        return back()->with('status', 'Muhasabah berhasil disimpan. Terima kasih sudah meluangkan waktu untuk refleksi.');
    }

    public function journal(): Response
    {
        return Inertia::render('Peserta/Journal', [
            'entries' => $this->currentUser()->journals()->latest('entry_date')->get(),
        ]);
    }

    public function storeJournal(SaveJournalRequest $request): RedirectResponse
    {
        $this->currentUser()->journals()->create($request->validated());

        return back()->with('status', 'Catatan berhasil disimpan di jurnal refleksimu.');
    }

    public function updateJournal(SaveJournalRequest $request, Journal $journal): RedirectResponse
    {
        $this->authorizeJournal($journal);

        $journal->update($request->validated());

        return back()->with('status', 'Perubahan jurnal berhasil disimpan.');
    }

    public function destroyJournal(Journal $journal): RedirectResponse
    {
        $this->authorizeJournal($journal);

        $journal->delete();

        return back()->with('status', 'Catatan jurnal berhasil dihapus.');
    }

    public function profile(): Response
    {
        $user = $this->currentUser();

        return Inertia::render('Peserta/Profile', [
            'activity_summary' => [
                'registered_events' => $user->eventRegistrations()
                    ->where('status', '!=', 'cancelled')
                    ->count(),
                'saved_articles' => $user->articles()->count(),
                'journals' => $user->journals()->count(),
            ],
        ]);
    }

    public function updateProfile(UpdateProfileRequest $request): RedirectResponse
    {
        $this->currentUser()->update($request->validated());

        return back()->with('status', 'Data pribadi berhasil disimpan.');
    }

    public function updatePassword(UpdatePasswordRequest $request): RedirectResponse
    {
        $user = $this->currentUser();
        $validated = $request->validated();

        $user->update(['password' => $validated['password']]);

        $guard = Auth::guard('web');
        Auth::login($user, $request->hasCookie($guard->getRecallerName()));

        return back()->with('status', 'Kata sandi berhasil diperbarui.');
    }

    private function currentUser(): User
    {
        /** @var User $user */
        $user = auth()->user();

        return $user;
    }

    private function authorizeJournal(Journal $journal): void
    {
        if ($journal->user_id !== $this->currentUser()->id) {
            abort(403, 'Catatan jurnal ini bukan milikmu.');
        }
    }

    private function assessmentIndex(?Assessment $assessment): int
    {
        if (! $assessment) {
            return 0;
        }

        return (int) round($assessment->total_score / 60 * 100);
    }
}
