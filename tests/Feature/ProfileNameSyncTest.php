<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ProfileNameSyncTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_name_change_is_persisted_and_shared_on_dashboard(): void
    {
        $admin = User::factory()->admin()->create(['name' => 'Nama Lama']);

        $this->actingAs($admin)->put(route('admin.profile.update'), [
            'name' => 'tifanie aulia putri',
            'email' => $admin->email,
            'phone' => $admin->phone,
        ])->assertRedirect();

        $this->assertDatabaseHas('users', [
            'id' => $admin->id,
            'name' => 'tifanie aulia putri',
        ]);

        $this->get(route('admin.dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Dashboard')
                ->where('auth.user.name', 'tifanie aulia putri'));
    }

    public function test_participant_name_change_is_persisted_and_shared_on_dashboard(): void
    {
        $participant = User::factory()->create([
            'name' => 'Nama Lama',
            'district' => 'Telanaipura',
        ]);

        $this->actingAs($participant)->put(route('peserta.profile.update'), [
            'name' => 'tifanie aulia putri',
            'email' => $participant->email,
            'phone' => $participant->phone,
            'district' => $participant->district,
            'growth_goal' => $participant->growth_goal,
        ])->assertRedirect();

        $this->assertDatabaseHas('users', [
            'id' => $participant->id,
            'name' => 'tifanie aulia putri',
        ]);

        $this->get(route('peserta.dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Peserta/Dashboard')
                ->where('auth.user.name', 'tifanie aulia putri'));
    }

    public function test_participant_still_requires_district_when_saving_profile(): void
    {
        $participant = User::factory()->create([
            'name' => 'Nama Lama',
            'district' => 'Telanaipura',
        ]);

        $this->actingAs($participant)->put(route('peserta.profile.update'), [
            'name' => 'tifanie aulia putri',
            'email' => $participant->email,
            'phone' => $participant->phone,
        ])->assertSessionHasErrors(['district' => 'Domisili kecamatan wajib dipilih.']);

        $this->assertDatabaseHas('users', [
            'id' => $participant->id,
            'name' => 'Nama Lama',
        ]);
    }
}
