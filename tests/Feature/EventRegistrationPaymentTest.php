<?php

namespace Tests\Feature;

use App\Models\Event;
use App\Models\EventRegistration;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class EventRegistrationPaymentTest extends TestCase
{
    use RefreshDatabase;

    public function test_paid_event_registration_with_transfer_proof_waits_for_verification(): void
    {
        Storage::fake('public');

        $participant = User::factory()->create();
        $event = Event::factory()->create([
            'status' => 'upcoming',
            'event_date' => today()->addWeek()->toDateString(),
            'biaya_pendaftaran' => 25000,
            'quota' => 30,
        ]);

        $this->actingAs($participant)
            ->post(route('events.register', $event), [
                'metode_pembayaran' => EventRegistration::METODE_TRANSFER,
                'bukti_pembayaran' => UploadedFile::fake()->image('bukti.jpg'),
            ])
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $registration = EventRegistration::query()->firstOrFail();

        $this->assertSame(25000, $registration->nominal_bayar);
        $this->assertSame(EventRegistration::METODE_TRANSFER, $registration->metode_pembayaran);
        $this->assertSame(EventRegistration::PAYMENT_MENUNGGU_VERIFIKASI, $registration->status_pembayaran);
        $this->assertNotNull($registration->bukti_pembayaran);
        $this->assertNull($registration->tanggal_bayar);

        Storage::disk('public')->assertExists($registration->bukti_pembayaran);
    }

    public function test_paid_event_without_proof_remains_unpaid(): void
    {
        $participant = User::factory()->create();
        $event = Event::factory()->create([
            'status' => 'upcoming',
            'event_date' => today()->addWeek()->toDateString(),
            'biaya_pendaftaran' => 15000,
        ]);

        $this->actingAs($participant)
            ->post(route('events.register', $event), [
                'metode_pembayaran' => EventRegistration::METODE_TUNAI,
            ])
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $this->assertDatabaseHas('event_registrations', [
            'event_id' => $event->id,
            'nominal_bayar' => 15000,
            'metode_pembayaran' => EventRegistration::METODE_TUNAI,
            'status_pembayaran' => EventRegistration::PAYMENT_BELUM_BAYAR,
            'tanggal_bayar' => null,
        ]);
    }

    public function test_free_event_registration_is_marked_paid_immediately(): void
    {
        $participant = User::factory()->create();
        $event = Event::factory()->create([
            'status' => 'upcoming',
            'event_date' => today()->addWeek()->toDateString(),
            'biaya_pendaftaran' => 0,
        ]);

        $this->actingAs($participant)
            ->post(route('events.register', $event))
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $registration = EventRegistration::query()->firstOrFail();

        $this->assertSame(0, $registration->nominal_bayar);
        $this->assertSame(EventRegistration::PAYMENT_LUNAS, $registration->status_pembayaran);
        $this->assertNotNull($registration->tanggal_bayar);
    }

    public function test_participant_can_reupload_proof_when_payment_is_unpaid(): void
    {
        Storage::fake('public');

        $participant = User::factory()->create();
        $event = Event::factory()->create([
            'status' => 'upcoming',
            'event_date' => today()->addWeek()->toDateString(),
            'biaya_pendaftaran' => 20000,
        ]);
        $registration = EventRegistration::factory()->create([
            'user_id' => $participant->id,
            'event_id' => $event->id,
            'status' => 'registered',
            'nominal_bayar' => 20000,
            'status_pembayaran' => EventRegistration::PAYMENT_BELUM_BAYAR,
        ]);

        $this->actingAs($participant)
            ->post(route('events.payment', $event), [
                'metode_pembayaran' => EventRegistration::METODE_TRANSFER,
                'bukti_pembayaran' => UploadedFile::fake()->image('transfer.jpg'),
            ])
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $registration->refresh();

        $this->assertSame(EventRegistration::PAYMENT_MENUNGGU_VERIFIKASI, $registration->status_pembayaran);
        $this->assertSame(EventRegistration::METODE_TRANSFER, $registration->metode_pembayaran);
        $this->assertNotNull($registration->bukti_pembayaran);

        Storage::disk('public')->assertExists($registration->bukti_pembayaran);
    }

    public function test_admin_can_update_event_fee_and_verify_payment(): void
    {
        $admin = User::factory()->admin()->create();
        $event = Event::factory()->create([
            'status' => 'upcoming',
            'event_date' => today()->addWeek()->toDateString(),
            'biaya_pendaftaran' => 0,
        ]);

        $this->actingAs($admin)
            ->patch(route('admin.events.biaya', $event), ['biaya_pendaftaran' => 30000])
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $this->assertDatabaseHas('events', [
            'id' => $event->id,
            'biaya_pendaftaran' => 30000,
        ]);

        $registration = EventRegistration::factory()->create([
            'event_id' => $event->id,
            'nominal_bayar' => 30000,
            'status_pembayaran' => EventRegistration::PAYMENT_MENUNGGU_VERIFIKASI,
        ]);

        $this->actingAs($admin)
            ->patch(route('admin.events.registration.payment', [$event, $registration]), [
                'status_pembayaran' => EventRegistration::PAYMENT_LUNAS,
            ])
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $registration->refresh();

        $this->assertSame(EventRegistration::PAYMENT_LUNAS, $registration->status_pembayaran);
        $this->assertNotNull($registration->tanggal_bayar);
    }

    public function test_admin_events_includes_event_income_summary(): void
    {
        $admin = User::factory()->admin()->create();
        $event = Event::factory()->create([
            'status' => 'upcoming',
            'event_date' => today()->addWeek()->toDateString(),
            'biaya_pendaftaran' => 25000,
        ]);
        EventRegistration::factory()->create([
            'event_id' => $event->id,
            'nominal_bayar' => 25000,
            'status_pembayaran' => EventRegistration::PAYMENT_LUNAS,
        ]);
        EventRegistration::factory()->create([
            'event_id' => $event->id,
            'nominal_bayar' => 25000,
            'status_pembayaran' => EventRegistration::PAYMENT_BELUM_BAYAR,
        ]);

        $this->actingAs($admin)
            ->get(route('admin.events'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Events')
                ->where('eventIncome.total_paid', 25000)
                ->where('eventIncome.total_pending', 25000)
                ->where('eventIncome.total_transactions', 2)
                ->has('eventIncome.payments', 2));
    }
}
