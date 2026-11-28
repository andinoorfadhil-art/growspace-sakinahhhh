<?php

namespace App\Http\Controllers;

use App\Models\Article;
use App\Models\Event;
use App\Models\EventRegistration;
use App\Models\User;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PublicController extends Controller
{
    public function home(Request $request): Response
    {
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
                    'label' => 'Artikel pembinaan',
                    'value' => (string) Article::published()->count(),
                    'icon' => 'book-open',
                    'accent' => 'mocha',
                    'note' => 'Tulisan yang sudah terbit',
                    'trend' => 'up',
                ],
            ],
            'events' => $this->publishedEvents(),
            'articles' => $this->publishedArticles(),
            'myRegistrations' => $this->myRegistrations($request),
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
            ->where('slug', $slug)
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

    public function articles(): Response
    {
        return Inertia::render('Public/Articles', [
            'articles' => $this->publishedArticles(),
        ]);
    }

    public function article(string $slug): Response
    {
        $article = Article::query()
            ->where('slug', $slug)
            ->where('status', 'published')
            ->with('author:id,name')
            ->firstOrFail();

        $relatedArticles = Article::query()
            ->where('status', 'published')
            ->where('category', $article->category)
            ->whereKeyNot($article->id)
            ->with('author:id,name')
            ->latest('published_at')
            ->limit(3)
            ->get();

        return Inertia::render('Public/ArticleDetail', [
            'article' => $article,
            'relatedArticles' => $relatedArticles,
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
            ->get(['id', 'event_id', 'status', 'notes', 'created_at']);
    }
}
