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
use App\Models\BookRental;
use App\Models\Event;
use App\Models\EventRegistration;
use App\Models\Gallery;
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
        $latestEvents = Event::query()
            ->orderByDesc('event_date')
            ->limit(12)
            ->get(['id', 'title', 'slug', 'category', 'event_date', 'location', 'status', 'biaya_pendaftaran']);

        $latestArticles = Article::query()
            ->latest()
            ->limit(12)
            ->get(['id', 'title', 'slug', 'category', 'summary', 'cover_image', 'harga_sewa', 'durasi_sewa', 'status', 'published_at', 'created_at']);

        $latestGalleries = Gallery::query()
            ->latest()
            ->limit(12)
            ->get(['id', 'title', 'category', 'image_path', 'event_date', 'location', 'is_published']);

        return Inertia::render('Admin/Dashboard', [
            'latestEvents' => $latestEvents,
            'latestArticles' => $latestArticles,
            'latestGalleries' => $latestGalleries,
            'communitySettings' => $this->currentSettings(),
        ]);
    }

    public function showEvent(Event $event): Response
    {
        $event->load(['registrations' => fn ($query) => $query->with('user:id,name')->latest('created_at')]);
        $coverImageUrl = $event->cover_image_url;

        return Inertia::render('Admin/Events/Show', [
            'event' => [
                ...$event->toArray(),
                'cover_image_url' => $coverImageUrl,
                'image_url' => $coverImageUrl,
                'thumbnail_url' => $coverImageUrl,
            ],
        ]);
    }

    public function showArticle(Article $article): Response
    {
        $article->load('author:id,name');
        $coverImageUrl = $article->cover_image_url;

        return Inertia::render('Admin/Articles/Show', [
            'article' => [
                ...$article->toArray(),
                'cover_image_url' => $coverImageUrl,
                'image_url' => $coverImageUrl,
                'thumbnail_url' => $coverImageUrl,
            ],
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
            'eventIncome' => $this->eventIncomeSummary(),
        ]);
    }

    public function storeEvent(StoreEventRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $coverPath = $this->storeCoverImage($request->file('cover_image'), 'events');

        Event::create([
            ...Arr::except($validated, ['cover_image', 'biaya_pendaftaran']),
            'slug' => $this->uniqueSlug($validated['title'], Event::query()),
            'speaker' => $validated['speaker'] ?: 'Tim Komunitas GrowSpace',
            'biaya_pendaftaran' => (int) ($validated['biaya_pendaftaran'] ?? 0),
            'cover_image' => $coverPath,
        ]);

        return back()->with('status', 'Kegiatan baru berhasil ditambahkan.');
    }

    public function updateEvent(UpdateEventRequest $request, Event $event): RedirectResponse
    {
        $validated = $request->validated();
        $data = Arr::except($validated, ['cover_image', 'biaya_pendaftaran']);
        $data['speaker'] = $validated['speaker'] ?: 'Tim Komunitas GrowSpace';

        if (array_key_exists('biaya_pendaftaran', $validated)) {
            $data['biaya_pendaftaran'] = (int) ($validated['biaya_pendaftaran'] ?? 0);
        }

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

    public function updateEventFee(Request $request, Event $event): RedirectResponse
    {
        $validated = $request->validate([
            'biaya_pendaftaran' => ['required', 'integer', 'min:0', 'max:100000000'],
        ]);

        $event->update(['biaya_pendaftaran' => $validated['biaya_pendaftaran']]);

        return back()->with('status', 'Biaya pendaftaran kegiatan berhasil diperbarui.');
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

    public function updateRegistrationPayment(Request $request, Event $event, EventRegistration $registration): RedirectResponse
    {
        if ($registration->event_id !== $event->id) {
            abort(404, 'Pendaftaran tidak ditemukan pada kegiatan ini.');
        }

        $validated = $request->validate([
            'status_pembayaran' => ['required', Rule::in([
                EventRegistration::PAYMENT_BELUM_BAYAR,
                EventRegistration::PAYMENT_MENUNGGU_VERIFIKASI,
                EventRegistration::PAYMENT_LUNAS,
            ])],
        ]);

        $status = $validated['status_pembayaran'];

        $registration->update([
            'status_pembayaran' => $status,
            'tanggal_bayar' => $status === EventRegistration::PAYMENT_LUNAS
                ? ($registration->tanggal_bayar ?? now())
                : null,
        ]);

        return back()->with('status', 'Status pembayaran pendaftaran berhasil diperbarui.');
    }

    public function articles(): Response
    {
        $rentals = BookRental::query()
            ->with(['user:id,name,phone', 'article:id,title,slug'])
            ->latest('created_at')
            ->get();

        $paidRentals = $rentals->where('status_pembayaran', BookRental::PAYMENT_LUNAS);
        $pendingRentals = $rentals->whereIn('status_pembayaran', [
            BookRental::PAYMENT_BELUM_BAYAR,
            BookRental::PAYMENT_MENUNGGU_VERIFIKASI,
        ]);

        return Inertia::render('Admin/Articles', [
            'articles' => Article::query()
                ->with('author:id,name')
                ->latest('published_at')
                ->get(),
            'rentals' => $rentals,
            'finance' => [
                'total_paid' => (int) $paidRentals->sum('harga_sewa'),
                'total_pending' => (int) $pendingRentals->sum('harga_sewa'),
                'total_transactions' => $rentals->count(),
                'paid_count' => $paidRentals->count(),
                'pending_count' => $pendingRentals->count(),
                'active_count' => $rentals->whereIn('status', [
                    BookRental::STATUS_MENUNGGU,
                    BookRental::STATUS_SEDANG_DISEWA,
                ])->count(),
            ],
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

        return back()->with('status', 'Buku baru berhasil disimpan.');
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

        return back()->with('status', 'Perubahan buku berhasil disimpan.');
    }

    public function destroyArticle(Article $article): RedirectResponse
    {
        $this->deleteCoverImage($article->cover_image);
        $article->delete();

        return back()->with('status', 'Buku berhasil dihapus.');
    }

    public function updateArticleRental(Request $request, Article $article): RedirectResponse
    {
        $validated = $request->validate([
            'harga_sewa' => ['required', 'integer', 'min:0', 'max:100000000'],
            'durasi_sewa' => ['required', 'string', 'max:50'],
        ]);

        $article->update($validated);

        return back()->with('status', 'Harga dan lama sewa buku berhasil diperbarui.');
    }

    public function updateRentalStatus(Request $request, BookRental $rental): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in([
                BookRental::STATUS_MENUNGGU,
                BookRental::STATUS_SEDANG_DISEWA,
                BookRental::STATUS_DIKEMBALIKAN,
                BookRental::STATUS_DIBATALKAN,
            ])],
        ]);

        $rental->update(['status' => $validated['status']]);

        return back()->with('status', 'Status sewa buku berhasil diperbarui.');
    }

    public function updateRentalPayment(Request $request, BookRental $rental): RedirectResponse
    {
        $validated = $request->validate([
            'status_pembayaran' => ['required', Rule::in([
                BookRental::PAYMENT_BELUM_BAYAR,
                BookRental::PAYMENT_MENUNGGU_VERIFIKASI,
                BookRental::PAYMENT_LUNAS,
            ])],
        ]);

        $status = $validated['status_pembayaran'];

        $rental->update([
            'status_pembayaran' => $status,
            'tanggal_bayar' => $status === BookRental::PAYMENT_LUNAS
                ? ($rental->tanggal_bayar?->toDateString() ?? today()->toDateString())
                : null,
        ]);

        return back()->with('status', 'Status pembayaran sewa berhasil diperbarui.');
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

        $rentalIncome = $this->rentalIncomeSummary();
        $eventIncome = $this->eventIncomeSummary();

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
            'rentalIncome' => $rentalIncome,
            'eventIncome' => $eventIncome,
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
        $validated = $request->validated();
        $heroImage = $request->file('hero_image');

        unset($validated['hero_image']);

        foreach ($validated as $key => $value) {
            Setting::updateOrCreate(['key' => $key], ['value' => (string) $value]);
        }

        if ($heroImage !== null) {
            $previousHeroImage = Setting::query()->where('key', 'hero_image')->value('value');

            $this->deleteCoverImage($previousHeroImage);

            Setting::updateOrCreate(
                ['key' => 'hero_image'],
                ['value' => $this->storeCoverImage($heroImage, 'settings')],
            );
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
    private function eventIncomeSummary(): array
    {
        $registrations = EventRegistration::query()
            ->with(['user:id,name', 'event:id,title'])
            ->where('nominal_bayar', '>', 0)
            ->latest('created_at')
            ->latest('id')
            ->get();

        $paidRegistrations = $registrations->where('status_pembayaran', EventRegistration::PAYMENT_LUNAS);
        $pendingRegistrations = $registrations->whereIn('status_pembayaran', [
            EventRegistration::PAYMENT_BELUM_BAYAR,
            EventRegistration::PAYMENT_MENUNGGU_VERIFIKASI,
        ]);

        return [
            'total_paid' => (int) $paidRegistrations->sum('nominal_bayar'),
            'total_pending' => (int) $pendingRegistrations->sum('nominal_bayar'),
            'paid_count' => $paidRegistrations->count(),
            'pending_count' => $pendingRegistrations->count(),
            'total_transactions' => $registrations->count(),
            'payments' => $registrations
                ->map(fn (EventRegistration $registration): array => [
                    'id' => $registration->id,
                    'event_id' => $registration->event_id,
                    'event_title' => $registration->event?->title ?? 'Kegiatan GrowSpace',
                    'member_name' => $registration->user?->name ?? 'Anggota',
                    'nominal_bayar' => (int) $registration->nominal_bayar,
                    'metode_pembayaran' => $registration->metode_pembayaran,
                    'status_pembayaran' => $registration->status_pembayaran,
                    'tanggal_bayar' => $registration->tanggal_bayar?->toDateTimeString(),
                    'bukti_pembayaran_url' => $registration->bukti_pembayaran_url,
                    'created_at' => $registration->created_at?->toDateTimeString(),
                ])
                ->values()
                ->all(),
        ];
    }

    /**
     * @return array<string, int>
     */
    private function rentalIncomeSummary(): array
    {
        $rentals = BookRental::query()->get(['harga_sewa', 'status_pembayaran', 'status']);

        $paidRentals = $rentals->where('status_pembayaran', BookRental::PAYMENT_LUNAS);
        $pendingRentals = $rentals->whereIn('status_pembayaran', [
            BookRental::PAYMENT_BELUM_BAYAR,
            BookRental::PAYMENT_MENUNGGU_VERIFIKASI,
        ]);

        return [
            'total_paid' => (int) $paidRentals->sum('harga_sewa'),
            'total_pending' => (int) $pendingRentals->sum('harga_sewa'),
            'paid_count' => $paidRentals->count(),
            'pending_count' => $pendingRentals->count(),
            'total_transactions' => $rentals->count(),
            'active_count' => $rentals->whereIn('status', [
                BookRental::STATUS_MENUNGGU,
                BookRental::STATUS_SEDANG_DISEWA,
            ])->count(),
        ];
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
        return Setting::current();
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
