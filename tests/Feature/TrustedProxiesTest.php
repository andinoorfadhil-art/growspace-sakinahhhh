<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\Route;
use Tests\TestCase;

class TrustedProxiesTest extends TestCase
{
    public function test_generates_https_urls_from_headers_forwarded_by_a_local_tunnel(): void
    {
        Route::get('/__proxy-url', fn (): string => url('target'))->middleware('web');

        $response = $this->withServerVariables([
            'REMOTE_ADDR' => '127.0.0.1',
            'HTTP_X_FORWARDED_PROTO' => 'https',
            'HTTP_X_FORWARDED_HOST' => 'growspace.trycloudflare.com',
        ])->get('/__proxy-url');

        $response->assertOk();

        $this->assertSame('https://growspace.trycloudflare.com/target', $response->getContent());
    }
}
