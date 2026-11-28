<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreArticleRequest;
use App\Http\Requests\StoreEventRequest;
use App\Http\Requests\UpdateArticleRequest;
use App\Http\Requests\UpdateEventRequest;
use App\Http\Requests\UpdateProfileRequest;
use App\Http\Requests\UpdateSettingsRequest;
use App\Models\Article;
use App\Models\Assessment;
use App\Models\AssessmentDimension;
use App\Models\Event;
use App\Models\EventRegistration;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class AdminController extends Controller
{
    public function dashboard(): Response
    {
        $totalMembers = User::where('role', 'peserta')->count();
        $activeMembers = User::where('role', 'peserta')->where('is_active', true)->count();
        $publishedArticles = Article::published()->count();
        $draftArticles = Article::where('status', 'draft')->count();

        $recentRegistrations = EventRegistration::query()
            ->with(['user:id,name,district', 'event:id,title,slug'])
            ->latest('created_at')
            ->limit(5)
            ->get();

        $communitySummary = $this->communityAssessmentSummary();

        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                [
                    'label' => 'Anggota aktif',
                    'value' => (string) $activeMembers,
                    'icon' => 'users',
                    'accent' => 'gold',
                    'note' => "dari {$totalMembers} anggota terdaftar",
                    'trend' => 'up',
                ],
                [
                    'label' => 'Kegiatan terjadwal',
                    'value' => (string) Event::upcoming()->count(),
                    'icon' => 'calendar',
                    'accent' => 'espresso',
                    'note' => 'Kajian dengan status mendatang',
                    'trend' => 'neutral',
                ],
                [
                    'label' => 'Indeks muhasabah',
                    'value' => $communitySummary['averageIndex'].'%',
                    'icon' => 'sparkles',
                    'accent' => 'mocha',
                    'note' => $communitySummary['totalRespondents'].' responden terakhir',
                    'trend' => 'up',
                ],
                [
                    'label' => 'Artikel terbit',
                    'value' => (string) $publishedArticles,
                    'icon' => 'file-text',
                    'accent' => 'sand',
                    'note' => "{$draftArticles} draf menunggu",
                    'trend' => 'up',
                ],
            ],
            'recentRegistrations' => $recentRegistrations,
            'communitySummary' => $communitySummary,
        ]);
    }

    public function events(): Response
    {
        return Inertia::render('Admin/Events', [
            'events' => Event::query()
                ->with(['registrations' => fn ($query) => $query->with('user:id,name,district,phone')->latest('created_at')])
                ->orderByDesc('event_date')
                ->get(),
            'categories' => ['Kajian', 'Workshop', 'Komunitas', 'Parenting', 'Tahsin', 'Literasi'],
        ]);
    }

    public function storeEvent(StoreEventRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $coverPath = $this->storeCoverImage($request->file('cover_image'), 'events');

        Event::create([
            ...Arr::except($validated, ['cover_image']),
            'slug' => $this->uniqueSlug($validated['title'], Event::query()),
            'speaker' => $validated['speaker'] ?: 'Tim Komunitas GrowSpace',
            'cover_image' => $coverPath,
        ]);

        return back()->with('status', 'Kegiatan baru berhasil ditambahkan.');
    }

    public function updateEvent(UpdateEventRequest $request, Event $event): RedirectResponse
    {
        $validated = $request->validated();
        $data = Arr::except($validated, ['cover_image']);
        $data['speaker'] = $validated['speaker'] ?: 'Tim Komunitas GrowSpace';

        if ($request->hasFile('cover_image')) {
            $this->deleteCoverImage($event->cover_image);
            $data['cover_image'] = $this->storeCoverImage($request->file('cover_image'), 'events');
        }

        $event->update($data);

        return back()->with('status', 'Perubahan kegiatan berhasil disimpan.');
    }

    public function destroyEvent(Event $event): RedirectResponse
    {
        $this->deleteCoverImage($event->cover_image);
        $event->delete();

        return back()->with('status', 'Kegiatan berhasil dihapus.');
    }

    public function updateAttendance(Request $request, Event $event, EventRegistration $registration): RedirectResponse
    {
        if ($registration->event_id !== $event->id) {
            abort(404, 'Pendaftaran tidak ditemukan pada kegiatan ini.');
        }

        $validated = $request->validate([
            'status' => ['required', Rule::in(['registered', 'attended', 'cancelled'])],
        ]);

        $registration->update(['status' => $validated['status']]);

        return back()->with('status', 'Status kehadiran peserta berhasil diperbarui.');
    }

    public function articles(): Response
    {
        return Inertia::render('Admin/Articles', [
            'articles' => Article::query()
                ->with('author:id,name')
                ->latest('published_at')
                ->get(),
        ]);
    }

    public function storeArticle(StoreArticleRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $coverPath = $this->storeCoverImage($request->file('cover_image'), 'articles');

        Article::create([
            ...Arr::except($validated, ['cover_image']),
            'author_id' => $this->currentUser()->id,
            'slug' => $this->uniqueSlug($validated['title'], Article::query()),
            'published_at' => $validated['status'] === 'published' ? now() : null,
            'cover_image' => $coverPath,
        ]);

        return back()->with('status', 'Artikel baru berhasil disimpan.');
    }

    public function updateArticle(UpdateArticleRequest $request, Article $article): RedirectResponse
    {
        $validated = $request->validated();
        $data = Arr::except($validated, ['cover_image']);

        if ($validated['status'] === 'published' && ! $article->published_at) {
            $data['published_at'] = now();
        } elseif ($validated['status'] === 'draft') {
            $data['published_at'] = null;
        }

        if ($request->hasFile('cover_image')) {
            $this->deleteCoverImage($article->cover_image);
            $data['cover_image'] = $this->storeCoverImage($request->file('cover_image'), 'articles');
        }

        $article->update($data);

        return back()->with('status', 'Perubahan artikel berhasil disimpan.');
    }

    public function destroyArticle(Article $article): RedirectResponse
    {
        $this->deleteCoverImage($article->cover_image);
        $article->delete();

        return back()->with('status', 'Artikel berhasil dihapus.');
    }

    public function members(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));
        $district = (string) $request->query('district', '');
        $status = (string) $request->query('status', '');

        $query = User::query()
            ->where('role', 'peserta')
            ->withCount(['eventRegistrations as events_attended_count' => fn ($builder) => $builder->where('status', 'attended')]);

        if ($search !== '') {
            $query->where(function (Builder $builder) use ($search): void {
                $builder->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%")
                    ->orWhere('district', 'like', "%{$search}%");
            });
        }

        if ($district !== '') {
            $query->where('district', $district);
        }

        if ($status !== '') {
            $query->where('is_active', $status === 'aktif');
        }

        return Inertia::render('Admin/Members', [
            'members' => $query->orderBy('name')->get(),
            'districts' => User::query()
                ->where('role', 'peserta')
                ->whereNotNull('district')
                ->distinct()
                ->orderBy('district')
                ->pluck('district')
                ->all(),
            'filters' => [
                'search' => $search,
                'district' => $district,
                'status' => $status,
            ],
        ]);
    }

    public function toggleStatus(User $user): RedirectResponse
    {
        if (! $user->isParticipant()) {
            abort(403, 'Status administrator tidak dapat diubah dari direktori anggota.');
        }

        $user->update(['is_active' => ! $user->is_active]);

        return back()->with('status', "Status {$user->name} berhasil diperbarui.");
    }

    public function assessments(): Response
    {
        return Inertia::render('Admin/Assessments', [
            'summary' => $this->communityAssessmentSummary(),
            'dimensions' => AssessmentDimension::query()->orderBy('sort_order')->get(),
            'recentAssessments' => Assessment::query()
                ->with('user:id,name,district')
                ->latest('submitted_at')
                ->limit(12)
                ->get(),
        ]);
    }

    public function reports(Request $request): Response
    {
        $period = (string) $request->query('period', '');

        $registrations = EventRegistration::query()
            ->with(['user:id,name,district', 'event:id,title,slug'])
            ->when($period !== '', fn (Builder $query) => $query->whereRaw("DATE_FORMAT(created_at, '%Y-%m') = ?", [$period]))
            ->latest('created_at')
            ->get();

        $statusCounts = [
            'Terdaftar' => $registrations->where('status', 'registered')->count(),
            'Dibatalkan' => $registrations->where('status', 'cancelled')->count(),
            'Hadir' => $registrations->where('status', 'attended')->count(),
        ];

        $districtCounts = User::query()
            ->where('role', 'peserta')
            ->whereNotNull('district')
            ->selectRaw('district, COUNT(*) as total')
            ->groupBy('district')
            ->pluck('total', 'district')
            ->all();

        $eventCounts = $registrations->groupBy('event_id')->map(fn (Collection $items) => $items->count())->all();

        return Inertia::render('Admin/Reports', [
            'registrations' => $registrations,
            'periods' => EventRegistration::query()
                ->selectRaw("DISTINCT DATE_FORMAT(created_at, '%Y-%m') as period")
                ->orderByDesc('period')
                ->pluck('period')
                ->all(),
            'period' => $period,
            'statusCounts' => $statusCounts,
            'districtCounts' => $districtCounts,
            'eventCounts' => $eventCounts,
            'summary' => $this->communityAssessmentSummary(),
        ]);
    }

    public function settings(): Response
    {
        return Inertia::render('Admin/Settings', [
            'settings' => $this->currentSettings(),
        ]);
    }

    public function updateSettings(UpdateSettingsRequest $request): RedirectResponse
    {
        foreach ($request->validated() as $key => $value) {
            Setting::updateOrCreate(['key' => $key], ['value' => (string) $value]);
        }

        return back()->with('status', 'Pengaturan komunitas berhasil disimpan.');
    }

    public function profile(): Response
    {
        return Inertia::render('Admin/Profile');
    }

    public function updateProfile(UpdateProfileRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $user = $this->currentUser();

        $profileData = Arr::except($validated, ['current_password', 'password', 'password_confirmation']);

        if (! empty($validated['password'])) {
            $profileData['password'] = Hash::make($validated['password']);
        }

        $user->update($profileData);

        return back()->with('status', 'Profil admin berhasil disimpan.');
    }

    /**
     * @return array<string, mixed>
     */
    private function communityAssessmentSummary(): array
    {
        $assessments = Assessment::query()
            ->latest('submitted_at')
            ->get(['id', 'user_id', 'total_score', 'dimension_scores', 'submitted_at']);

        $latestByUser = $assessments->unique('user_id')->values();
        $previousByUser = $assessments->groupBy('user_id')->map(
            fn (Collection $items): ?Assessment => $items->values()->get(1),
        )->filter();

        $dimensions = AssessmentDimension::query()->orderBy('sort_order')->get();

        $dimensionData = $dimensions->map(function (AssessmentDimension $dimension) use ($latestByUser, $previousByUser): array {
            $current = $latestByUser->pluck("dimension_scores.{$dimension->key}")
                ->filter(fn ($score): bool => is_numeric($score));
            $previous = $previousByUser->pluck("dimension_scores.{$dimension->key}")
                ->filter(fn ($score): bool => is_numeric($score));

            $average = (float) ($current->avg() ?? 0);

            return [
                'key' => $dimension->key,
                'name' => $dimension->name,
                'icon' => $dimension->icon,
                'description' => $dimension->description,
                'average' => round($average, 1),
                'previousAverage' => round((float) ($previous->avg() ?? 0), 1),
                'respondents' => $current->count(),
                'insight' => $average >= 12
                    ? 'Sudah mengakar, pertahankan ritme yang ada.'
                    : ($average >= 7 ? 'Sedang bertumbuh, terus ditemani.' : 'Perlu ditemani lewat pendampingan kecil.'),
            ];
        })->all();

        $distribution = [
            ['label' => 'Perlu ditemani', 'count' => 0, 'percentage' => 0],
            ['label' => 'Sedang bertumbuh', 'count' => 0, 'percentage' => 0],
            ['label' => 'Sudah mengakar', 'count' => 0, 'percentage' => 0],
        ];

        $scoreCount = 0;

        foreach ($latestByUser as $assessment) {
            foreach ($assessment->dimension_scores ?? [] as $score) {
                if (! is_numeric($score)) {
                    continue;
                }

                $scoreCount++;
                $bucket = $score <= 6 ? 0 : ($score <= 11 ? 1 : 2);
                $distribution[$bucket]['count']++;
            }
        }

        foreach ($distribution as $index => $bucket) {
            $distribution[$index]['percentage'] = $scoreCount > 0
                ? (int) round($bucket['count'] / $scoreCount * 100)
                : 0;
        }

        $averageIndex = $latestByUser->isNotEmpty()
            ? (int) round($latestByUser->avg('total_score') / 60 * 100)
            : 0;
        $previousIndex = $previousByUser->isNotEmpty()
            ? (int) round($previousByUser->avg('total_score') / 60 * 100)
            : 0;

        return [
            'period' => now()->translatedFormat('F Y'),
            'totalRespondents' => $latestByUser->count(),
            'averageIndex' => $averageIndex,
            'previousIndex' => $previousIndex,
            'note' => 'Agregat asesmen terakhir setiap anggota. Jurnal pribadi tidak pernah disertakan.',
            'dimensions' => $dimensionData,
            'distribution' => $distribution,
        ];
    }

    /**
     * @return array<string, string>
     */
    private function currentSettings(): array
    {
        $defaults = [
            'community_name' => 'Muslimah Sakinah Jambi',
            'contact_email' => 'halo@growspace.test',
            'contact_whatsapp' => '081280001111',
            'activity_radius' => 'Kota Jambi dan sekitarnya',
            'address' => 'Jl. Jend. Sudirman No. 45, Jambi',
            'reminder' => '1',
            'weekly_digest' => '1',
            'auto_publish' => '0',
        ];

        $saved = Setting::values();

        return collect($defaults)->map(
            fn (string $default, string $key): string => (string) ($saved[$key] ?? $default),
        )->all();
    }

    private function storeCoverImage(?UploadedFile $file, string $directory): ?string
    {
        return $file?->store($directory, 'public');
    }

    private function deleteCoverImage(?string $path): void
    {
        if ($path && Storage::disk('public')->exists($path)) {
            Storage::disk('public')->delete($path);
        }
    }

    /**
     * @param  Builder<Event|Article>  $query
     */
    private function uniqueSlug(string $title, Builder $query): string
    {
        $base = Str::slug($title) ?: 'growspace';
        $slug = $base;
        $counter = 2;

        while ((clone $query)->where('slug', $slug)->exists()) {
            $slug = "{$base}-{$counter}";
            $counter++;
        }

        return $slug;
    }

    private function currentUser(): User
    {
        /** @var User $user */
        $user = auth()->user();

        return $user;
    }
}
