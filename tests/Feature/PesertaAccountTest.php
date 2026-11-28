<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class PesertaAccountTest extends TestCase
{
    use RefreshDatabase;

    public function test_participant_login_replaces_previous_admin_session(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $participant = User::factory()->create(['role' => 'peserta']);

        $this->actingAs($admin)->get('/admin/dashboard')->assertOk();

        $this->post('/login', [
            'email' => $participant->email,
            'password' => 'password',
            'remember' => true,
        ])->assertRedirect(route('peserta.dashboard'));

        $this->assertAuthenticatedAs($participant);
        $this->get('/peserta/dashboard')->assertOk();
        $this->get('/admin/dashboard')->assertForbidden();

        $this->assertDatabaseHas('users', ['id' => $admin->id, 'role' => 'admin']);
        $this->assertDatabaseHas('users', ['id' => $participant->id, 'role' => 'peserta']);
    }

    public function test_login_ignores_stale_intended_url_from_other_role(): void
    {
        $participant = User::factory()->create(['role' => 'peserta']);

        $this->get('/admin/dashboard')->assertRedirect(route('login'));

        $this->post('/login', [
            'email' => $participant->email,
            'password' => 'password',
        ])->assertRedirect(route('peserta.dashboard'));

        $this->assertAuthenticatedAs($participant);
    }

    public function test_participant_can_update_profile_without_changing_role(): void
    {
        $participant = User::factory()->create([
            'role' => 'peserta',
            'name' => 'Nama Awal',
            'district' => 'Telanaipura',
        ]);
        $otherParticipant = User::factory()->create(['role' => 'peserta']);

        $this->actingAs($participant)->put('/peserta/profile', [
            'name' => 'Nama Baru',
            'email' => 'profil.baru@email.com',
            'phone' => '081234567890',
            'district' => 'Jambi Timur',
            'growth_goal' => 'Ingin lebih konsisten dalam ibadah.',
        ])->assertRedirect();

        $this->assertDatabaseHas('users', [
            'id' => $participant->id,
            'name' => 'Nama Baru',
            'email' => 'profil.baru@email.com',
            'phone' => '081234567890',
            'district' => 'Jambi Timur',
            'growth_goal' => 'Ingin lebih konsisten dalam ibadah.',
            'role' => 'peserta',
        ]);
        $this->assertAuthenticatedAs($participant);

        $this->actingAs($participant)->put('/peserta/profile', [
            'name' => 'Nama Baru',
            'email' => $otherParticipant->email,
            'phone' => '081234567890',
            'district' => 'Jambi Timur',
            'growth_goal' => null,
        ])->assertSessionHasErrors('email');
    }

    public function test_participant_can_change_password_with_single_hashing(): void
    {
        $participant = User::factory()->create(['role' => 'peserta']);

        $this->actingAs($participant)->put('/peserta/profile/password', [
            'current_password' => 'salah',
            'password' => 'kata-sandi-baru',
            'password_confirmation' => 'kata-sandi-baru',
        ])->assertSessionHasErrors('current_password');

        $this->actingAs($participant)->put('/peserta/profile/password', [
            'current_password' => 'password',
            'password' => 'kata-sandi-baru',
            'password_confirmation' => 'kata-sandi-baru',
        ])->assertRedirect();

        $participant->refresh();

        $this->assertTrue(Hash::check('kata-sandi-baru', $participant->password));
        $this->assertFalse(Hash::check('password', $participant->password));
        $this->assertAuthenticatedAs($participant);

        $this->post('/logout');
        $this->post('/login', [
            'email' => $participant->email,
            'password' => 'kata-sandi-baru',
        ])->assertRedirect(route('peserta.dashboard'));

        $this->assertAuthenticatedAs($participant);
    }
}
