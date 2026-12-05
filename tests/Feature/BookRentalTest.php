<?php

namespace Tests\Feature;

use App\Models\Article;
use App\Models\BookRental;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class BookRentalTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_sees_book_prices_in_public_catalog(): void
    {
        $book = Article::factory()->create([
            'harga_sewa' => 15000,
            'durasi_sewa' => '14 Hari',
        ]);

        $this->get(route('articles'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Public/Articles')
                ->has('articles', 1)
                ->where('articles.0.id', $book->id)
                ->where('articles.0.harga_sewa', 15000)
                ->where('articles.0.durasi_sewa', '14 Hari')
                ->has('myRentals', 0));
    }

    public function test_guest_sees_rental_guide_on_book_detail(): void
    {
        $book = Article::factory()->create();

        $this->get(route('articles.show', $book->slug))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Public/ArticleDetail')
                ->where('article.id', $book->id)
                ->where('myRental', null)
                ->has('myRentals', 0));
    }

    public function test_participant_can_rent_book_with_cash_payment(): void
    {
        $participant = User::factory()->create();
        $book = Article::factory()->create([
            'harga_sewa' => 10000,
            'durasi_sewa' => '7 Hari',
        ]);

        $this->actingAs($participant)
            ->post(route('peserta.articles.rent', $book), [
                'catatan' => 'Ambil saat kajian Sabtu.',
                'metode_pembayaran' => 'Tunai saat Kajian',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('book_rentals', [
            'user_id' => $participant->id,
            'article_id' => $book->id,
            'harga_sewa' => 10000,
            'durasi_sewa' => '7 Hari',
            'status' => BookRental::STATUS_MENUNGGU,
            'metode_pembayaran' => 'Tunai saat Kajian',
            'status_pembayaran' => BookRental::PAYMENT_BELUM_BAYAR,
        ]);

        $rental = BookRental::query()->firstOrFail();

        $this->assertSame(today()->toDateString(), $rental->tanggal_sewa->toDateString());
        $this->assertSame(today()->addDays(7)->toDateString(), $rental->tanggal_kembali->toDateString());
    }

    public function test_participant_cannot_create_duplicate_active_rental(): void
    {
        $participant = User::factory()->create();
        $book = Article::factory()->create();
        BookRental::factory()->create([
            'user_id' => $participant->id,
            'article_id' => $book->id,
            'status' => BookRental::STATUS_SEDANG_DISEWA,
        ]);

        $this->actingAs($participant)
            ->post(route('peserta.articles.rent', $book), [
                'metode_pembayaran' => 'Tunai saat Kajian',
            ])
            ->assertSessionHasErrors('rental');

        $this->assertSame(1, BookRental::query()->count());
    }

    public function test_free_book_is_marked_paid_immediately(): void
    {
        $participant = User::factory()->create();
        $book = Article::factory()->create(['harga_sewa' => 0]);

        $this->actingAs($participant)
            ->post(route('peserta.articles.rent', $book), [
                'metode_pembayaran' => 'Tunai saat Kajian',
            ])
            ->assertRedirect();

        $rental = BookRental::query()->firstOrFail();

        $this->assertSame(BookRental::PAYMENT_LUNAS, $rental->status_pembayaran);
        $this->assertNotNull($rental->tanggal_bayar);
    }

    public function test_transfer_payment_requires_proof_upload(): void
    {
        $participant = User::factory()->create();
        $book = Article::factory()->create(['harga_sewa' => 10000]);

        $this->actingAs($participant)
            ->post(route('peserta.articles.rent', $book), [
                'metode_pembayaran' => 'Transfer Bank / QRIS',
            ])
            ->assertSessionHasErrors('bukti_pembayaran');

        $this->assertDatabaseCount('book_rentals', 0);
    }

    public function test_transfer_payment_waits_for_verification(): void
    {
        Storage::fake('public');

        $participant = User::factory()->create();
        $book = Article::factory()->create(['harga_sewa' => 10000]);

        $this->actingAs($participant)
            ->post(route('peserta.articles.rent', $book), [
                'metode_pembayaran' => 'Transfer Bank / QRIS',
                'bukti_pembayaran' => UploadedFile::fake()->image('bukti.jpg'),
            ])
            ->assertRedirect();

        $rental = BookRental::query()->firstOrFail();

        $this->assertSame(BookRental::PAYMENT_MENUNGGU_VERIFIKASI, $rental->status_pembayaran);
        $this->assertNotNull($rental->bukti_pembayaran);
        Storage::disk('public')->assertExists($rental->bukti_pembayaran);
    }

    public function test_participant_cannot_rent_unpublished_book(): void
    {
        $participant = User::factory()->create();
        $book = Article::factory()->create(['status' => 'draft']);

        $this->actingAs($participant)
            ->post(route('peserta.articles.rent', $book), [
                'metode_pembayaran' => 'Tunai saat Kajian',
            ])
            ->assertNotFound();

        $this->assertDatabaseCount('book_rentals', 0);
    }

    public function test_participant_sees_their_rental_history_in_catalog(): void
    {
        $participant = User::factory()->create();
        $rental = BookRental::factory()->create(['user_id' => $participant->id]);

        $this->actingAs($participant)
            ->get(route('articles'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('myRentals', 1)
                ->where('myRentals.0.id', $rental->id));
    }

    public function test_admin_can_update_book_rental_price_and_duration(): void
    {
        $admin = User::factory()->admin()->create();
        $book = Article::factory()->create([
            'harga_sewa' => 10000,
            'durasi_sewa' => '7 Hari',
        ]);

        $this->actingAs($admin)
            ->patch(route('admin.articles.rental', $book), [
                'harga_sewa' => 20000,
                'durasi_sewa' => '14 Hari',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('articles', [
            'id' => $book->id,
            'harga_sewa' => 20000,
            'durasi_sewa' => '14 Hari',
        ]);
    }

    public function test_admin_can_update_rental_status_and_payment(): void
    {
        $admin = User::factory()->admin()->create();
        $rental = BookRental::factory()->create([
            'status' => BookRental::STATUS_MENUNGGU,
            'status_pembayaran' => BookRental::PAYMENT_MENUNGGU_VERIFIKASI,
        ]);

        $this->actingAs($admin)
            ->patch(route('admin.rentals.status', $rental), [
                'status' => BookRental::STATUS_SEDANG_DISEWA,
            ])
            ->assertRedirect();

        $this->actingAs($admin)
            ->patch(route('admin.rentals.payment', $rental), [
                'status_pembayaran' => BookRental::PAYMENT_LUNAS,
            ])
            ->assertRedirect();

        $rental->refresh();

        $this->assertSame(BookRental::STATUS_SEDANG_DISEWA, $rental->status);
        $this->assertSame(BookRental::PAYMENT_LUNAS, $rental->status_pembayaran);
        $this->assertSame(today()->toDateString(), $rental->tanggal_bayar->toDateString());
    }
}
