<?php

namespace Tests\Feature;

use App\Models\Setting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\TestWith;
use Tests\TestCase;

class AdminSettingsTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_sees_default_instagram_handle_in_shared_settings(): void
    {
        $this->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Welcome')
                ->where('settings.instagram', 'sakinah.jambi'));
    }

    public function test_settings_page_shows_default_instagram_handle(): void
    {
        $admin = User::factory()->admin()->create();

        $this->actingAs($admin)->get(route('admin.settings'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Settings')
                ->where('settings.instagram', 'sakinah.jambi'));
    }

    #[TestWith(['@sakinah.jambi'])]
    #[TestWith(['https://www.instagram.com/sakinah.jambi/'])]
    #[TestWith(['sakinah.jambi'])]
    public function test_admin_can_save_normalized_instagram_handle(string $instagram): void
    {
        $admin = User::factory()->admin()->create();

        $this->actingAs($admin)->put(route('admin.settings.update'), $this->validSettingsPayload([
            'instagram' => $instagram,
        ]))->assertRedirect();

        $this->assertDatabaseHas('settings', [
            'key' => 'instagram',
            'value' => 'sakinah.jambi',
        ]);

        $this->get(route('admin.settings'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->where('settings.instagram', 'sakinah.jambi'));
    }

    public function test_admin_cannot_save_invalid_instagram_handle(): void
    {
        $admin = User::factory()->admin()->create();

        $this->actingAs($admin)->put(route('admin.settings.update'), $this->validSettingsPayload([
            'instagram' => 'https://facebook.com/sakinah',
        ]))->assertSessionHasErrors([
            'instagram' => 'Gunakan nama pengguna Instagram yang valid, misalnya sakinah.jambi.',
        ]);

        $this->assertDatabaseMissing('settings', ['key' => 'instagram']);
    }

    public function test_guest_cannot_update_settings(): void
    {
        $this->put(route('admin.settings.update'), $this->validSettingsPayload())
            ->assertRedirect(route('login'));
    }

    public function test_participant_cannot_update_settings(): void
    {
        $participant = User::factory()->create(['role' => 'peserta']);

        $this->actingAs($participant)->put(route('admin.settings.update'), $this->validSettingsPayload())
            ->assertForbidden();

        $this->assertDatabaseMissing('settings', ['key' => 'instagram']);
    }

    public function test_guest_sees_default_hero_image_settings(): void
    {
        $this->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Welcome')
                ->where('settings.hero_image', '')
                ->where('settings.hero_image_caption', 'Majelis Ilmu & Kajian Muslimah · Sakinah Jambi'));
    }

    public function test_admin_can_upload_hero_image_and_caption(): void
    {
        Storage::fake('public');

        $admin = User::factory()->admin()->create();

        $this->actingAs($admin)->put(route('admin.settings.update'), $this->validSettingsPayload([
            'hero_image' => UploadedFile::fake()->image('hero.jpg', 1400, 1000),
            'hero_image_caption' => 'Kajian Ahad pagi',
        ]))->assertRedirect();

        $storedPath = Setting::query()->where('key', 'hero_image')->value('value');

        $this->assertNotNull($storedPath);
        Storage::disk('public')->assertExists($storedPath);

        $this->assertDatabaseHas('settings', [
            'key' => 'hero_image_caption',
            'value' => 'Kajian Ahad pagi',
        ]);
    }

    public function test_replacing_hero_image_deletes_the_previous_file(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('settings/old-hero.jpg', 'old-image');

        Setting::query()->create(['key' => 'hero_image', 'value' => 'settings/old-hero.jpg']);

        $admin = User::factory()->admin()->create();

        $this->actingAs($admin)->put(route('admin.settings.update'), $this->validSettingsPayload([
            'hero_image' => UploadedFile::fake()->image('new-hero.webp', 1200, 800),
        ]))->assertRedirect();

        Storage::disk('public')->assertMissing('settings/old-hero.jpg');

        $storedPath = Setting::query()->where('key', 'hero_image')->value('value');

        $this->assertNotNull($storedPath);
        Storage::disk('public')->assertExists($storedPath);
    }

    public function test_admin_cannot_upload_non_image_hero_file(): void
    {
        Storage::fake('public');

        $admin = User::factory()->admin()->create();

        $this->actingAs($admin)->put(route('admin.settings.update'), $this->validSettingsPayload([
            'hero_image' => UploadedFile::fake()->create('hero.pdf', 100, 'application/pdf'),
        ]))->assertSessionHasErrors('hero_image');

        $this->assertDatabaseMissing('settings', ['key' => 'hero_image']);
    }

    /**
     * @param  array<string, mixed>  $overrides
     * @return array<string, mixed>
     */
    private function validSettingsPayload(array $overrides = []): array
    {
        return array_merge([
            'community_name' => 'Muslimah Sakinah Jambi',
            'contact_email' => 'halo@growspace.test',
            'contact_whatsapp' => '081280001111',
            'activity_radius' => 'Kota Jambi dan sekitarnya',
            'address' => 'Jl. Jend. Sudirman No. 45, Jambi',
            'instagram' => 'sakinah.jambi',
            'reminder' => '1',
            'weekly_digest' => '1',
            'auto_publish' => '0',
        ], $overrides);
    }
}
