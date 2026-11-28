<?php

use App\Http\Controllers\AdminController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\PesertaController;
use App\Http\Controllers\PublicController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', [PublicController::class, 'home'])->name('home');

Route::get('/events', [PublicController::class, 'events'])->name('events');
Route::get('/events/{slug}', [PublicController::class, 'event'])->name('events.show');

Route::get('/articles', [PublicController::class, 'articles'])->name('articles');
Route::get('/articles/{slug}', [PublicController::class, 'article'])->name('articles.show');

Route::middleware('guest')->group(function (): void {
    Route::get('/login', function () {
        return Inertia::render('Auth/Login');
    })->name('login');

    Route::get('/register', function () {
        return Inertia::render('Auth/Register');
    })->name('register');
});

Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:5,1');
Route::post('/register', [AuthController::class, 'register']);
Route::post('/logout', [AuthController::class, 'logout'])->name('logout')->middleware('auth');

Route::middleware(['auth', 'role:peserta'])->group(function (): void {
    Route::post('/events/{event}/register', [PesertaController::class, 'register'])->name('events.register');
    Route::delete('/events/{event}/register', [PesertaController::class, 'cancelRegistration'])->name('events.unregister');
});

Route::middleware(['auth', 'role:peserta'])->prefix('peserta')->group(function (): void {
    Route::redirect('/', '/peserta/dashboard');

    Route::get('/dashboard', [PesertaController::class, 'dashboard'])->name('peserta.dashboard');
    Route::get('/events', [PesertaController::class, 'events'])->name('peserta.events');
    Route::get('/assessment', [PesertaController::class, 'assessment'])->name('peserta.assessment');
    Route::post('/assessment', [PesertaController::class, 'storeAssessment'])->name('peserta.assessment.store');
    Route::get('/journal', [PesertaController::class, 'journal'])->name('peserta.journal');
    Route::post('/journal', [PesertaController::class, 'storeJournal'])->name('peserta.journal.store');
    Route::put('/journal/{journal}', [PesertaController::class, 'updateJournal'])->name('peserta.journal.update');
    Route::delete('/journal/{journal}', [PesertaController::class, 'destroyJournal'])->name('peserta.journal.destroy');
    Route::get('/profile', [PesertaController::class, 'profile'])->name('peserta.profile');
    Route::put('/profile', [PesertaController::class, 'updateProfile'])->name('peserta.profile.update');
    Route::put('/profile/password', [PesertaController::class, 'updatePassword'])->name('peserta.profile.password');
});

Route::middleware(['auth', 'role:admin'])->prefix('admin')->group(function (): void {
    Route::redirect('/', '/admin/dashboard');

    Route::get('/dashboard', [AdminController::class, 'dashboard'])->name('admin.dashboard');

    Route::get('/events', [AdminController::class, 'events'])->name('admin.events');
    Route::post('/events', [AdminController::class, 'storeEvent'])->name('admin.events.store');
    Route::put('/events/{event}', [AdminController::class, 'updateEvent'])->name('admin.events.update');
    Route::delete('/events/{event}', [AdminController::class, 'destroyEvent'])->name('admin.events.destroy');
    Route::patch('/events/{event}/registrations/{registration}', [AdminController::class, 'updateAttendance'])
        ->name('admin.events.attendance');

    Route::get('/articles', [AdminController::class, 'articles'])->name('admin.articles');
    Route::post('/articles', [AdminController::class, 'storeArticle'])->name('admin.articles.store');
    Route::put('/articles/{article}', [AdminController::class, 'updateArticle'])->name('admin.articles.update');
    Route::delete('/articles/{article}', [AdminController::class, 'destroyArticle'])->name('admin.articles.destroy');

    Route::get('/members', [AdminController::class, 'members'])->name('admin.members');
    Route::patch('/members/{user}/toggle-status', [AdminController::class, 'toggleStatus'])->name('admin.members.toggle-status');

    Route::get('/assessments', [AdminController::class, 'assessments'])->name('admin.assessments');
    Route::get('/reports', [AdminController::class, 'reports'])->name('admin.reports');

    Route::get('/settings', [AdminController::class, 'settings'])->name('admin.settings');
    Route::put('/settings', [AdminController::class, 'updateSettings'])->name('admin.settings.update');

    Route::get('/profile', [AdminController::class, 'profile'])->name('admin.profile');
    Route::put('/profile', [AdminController::class, 'updateProfile'])->name('admin.profile.update');
});
