<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class HomeRouteTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_sees_public_home_page(): void
    {
        $this->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Welcome'));
    }

    public function test_participant_is_redirected_to_participant_dashboard(): void
    {
        $participant = User::factory()->create(['role' => 'peserta']);

        $this->actingAs($participant)->get('/')
            ->assertRedirect(route('peserta.dashboard'));
    }

    public function test_admin_is_redirected_to_admin_dashboard(): void
    {
        $admin = User::factory()->admin()->create();

        $this->actingAs($admin)->get('/')
            ->assertRedirect(route('admin.dashboard'));
    }
}
