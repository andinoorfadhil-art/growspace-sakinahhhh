<?php

namespace App\Http\Controllers;

use App\Models\Article;
use App\Models\BookRental;
use App\Models\Event;
use App\Models\EventRegistration;
use App\Models\Gallery;
use App\Models\User;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class PublicController extends Controller
{
    public function home(Request $request): Response|RedirectResponse
    {
        if (auth()->check()) {
            /** @var User $user */
            $user = auth()->user();

            return redirect()->route(
                $user->isAdmin() ? 'admin.dashboard' : 'peserta.dashboard',
            );
        }

        return Inertia::render('Welcome', [
            'stats' => [
                [
                    'label' => 'Anggota komunitas',
                    'value' => (string) User::where('role', 'peserta')->count(),
                    'icon' => 'users',
                    'accent' => 'gold',
                    'note' => 'Terdaftar di GrowSpace',
                    'trend' => 'up',
                ],
                [
                    'label' => 'Kajian mendatang',
                    'value' => (string) Event::upcoming()->count(),
                    'icon' => 'calendar',
                    'accent' => 'espresso',
                    'note' => 'Jadwal yang masih terbuka',
                    'trend' => 'neutral',
                ],
                [
                    'label' => 'Buku pustaka',
                    'value' => (string) Article::published()->count(),
                    'icon' => 'book-open',
                    'accent' => 'mocha',
                    'note' => 'Katalog siap dipinjam',
                    'trend' => 'up',
                ],
            ],
            'events' => $this->publishedEvents(),
            'articles' => $this->publishedArticles(),
            'myRegistrations' => $this->myRegistrations($request),
            'galleries' => Gallery::query()
                ->where('is_published', true)
                ->latest()
                ->limit(6)
                ->get(['id', 'title', 'category', 'image_path', 'description', 'event_date', 'location', 'is_published']),
        ]);
    }

    public function events(Request $request): Response
    {
        return Inertia::render('Public/Events', [
            'events' => $this->publishedEvents(),
            'myRegistrations' => $this->myRegistrations($request),
        ]);
    }

    public function event(string $slug, Request $request): Response
    {
        $event = Event::query()
            ->where(fn ($query) => $query->where('slug', $slug)->orWhere('id', $slug))
            ->whereIn('status', ['upcoming', 'completed'])
            ->with('registrations:id,event_id,status')
            ->firstOrFail();

        $registration = $request->user()
            ? EventRegistration::query()
                ->where('user_id', $request->user()->id)
                ->where('event_id', $event->id)
                ->first()
            : null;

        return Inertia::render('Public/EventDetail', [
            'event' => $event,
            'myRegistration' => $registration,
        ]);
    }

    public function articles(Request $request): Response
    {
        $user = $request->user();

        $myRentals = $user?->isParticipant()
            ? BookRental::query()
                ->where('user_id', $user->id)
                ->with('article:id,title,slug')
                ->latest('created_at')
                ->get()
            : new Collection;

        return Inertia::render('Public/Articles', [
            'articles' => $this->publishedArticles(),
            'myRentals' => $myRentals,
        ]);
    }

    public function article(string $slug, Request $request): Response
    {
        $articleQuery = Article::query()
            ->where(
                fn ($query) => $query->where('slug', $slug)->orWhere('id', $slug),
            )
            ->with('author:id,name');

        if (! Auth::user()?->isAdmin()) {
            $articleQuery->where('status', 'published');
        }

        $article = $articleQuery->firstOrFail();

        $relatedArticles = Article::query()
            ->where('status', 'published')
            ->where('category', $article->category)
            ->whereKeyNot($article->id)
            ->with('author:id,name')
            ->latest('published_at')
            ->limit(3)
            ->get();

        $user = $request->user();
        $myRentals = $user?->isParticipant()
            ? BookRental::query()
                ->where('user_id', $user->id)
                ->where('article_id', $article->id)
                ->latest('created_at')
                ->get()
            : new Collection;

        $activeRental = $myRentals->first(
            fn (BookRental $rental): bool => in_array($rental->status, [
                BookRental::STATUS_MENUNGGU,
                BookRental::STATUS_SEDANG_DISEWA,
            ], true),
        );

        return Inertia::render('Public/ArticleDetail', [
            'article' => $article,
            'relatedArticles' => $relatedArticles,
            'myRentals' => $myRentals,
            'myRental' => $activeRental,
        ]);
    }

    public function gallery(): Response
    {
        $galleryItems = Gallery::where('is_published', true)
            ->latest()
            ->get()
            ->map(fn (Gallery $gallery): array => [
                'id' => $gallery->id,
                'title' => $gallery->title,
                'category' => $gallery->category,
                'date' => $gallery->event_date?->toDateString(),
                'location' => $gallery->location ?: 'Jambi',
                'story' => $gallery->description ?: 'Dokumentasi kegiatan komunitas GrowSpace Sakinah Jambi.',
                'image' => $gallery->image_url,
            ])
            ->all();

        return Inertia::render('Public/Gallery', [
            'galleryItems' => $galleryItems,
        ]);
    }

    /**
     * @return Collection<int, Event>
     */
    private function publishedEvents(): Collection
    {
        return Event::query()
            ->whereIn('status', ['upcoming', 'completed'])
            ->with('registrations:id,event_id,status')
            ->orderBy('event_date')
            ->orderBy('id')
            ->get();
    }

    /**
     * @return Collection<int, Article>
     */
    private function publishedArticles(): Collection
    {
        return Article::query()
            ->where('status', 'published')
            ->with('author:id,name')
            ->latest('published_at')
            ->get();
    }

    /**
     * @return Collection<int, EventRegistration>
     */
    private function myRegistrations(Request $request): Collection
    {
        $user = $request->user();

        if (! $user) {
            return new Collection;
        }

        return EventRegistration::query()
            ->where('user_id', $user->id)
            ->get([
                'id',
                'event_id',
                'status',
                'notes',
                'created_at',
                'nominal_bayar',
                'metode_pembayaran',
                'bukti_pembayaran',
                'status_pembayaran',
                'tanggal_bayar',
            ]);
    }
}
