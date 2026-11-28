@extends('layouts.public')

@section('title', 'Style Guide — GROWSPACE Design System')

@section('content')
    <section class="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-16 space-y-16">
        <div class="max-w-3xl space-y-4 border-b border-sand pb-8">
            <x-atoms.badge variant="gold">GS-UI-04 · Design System Preview</x-atoms.badge>
            <h1 class="font-serif text-4xl sm:text-5xl font-semibold text-espresso leading-tight">
                Warm Earthy <span class="italic font-normal text-mocha">Islamic Editorial</span>
            </h1>
            <p class="text-base text-mocha/90 leading-relaxed">
                Panduan visual internal GROWSPACE untuk memverifikasi palet warna, tipografi, kontras keterbacaan, serta komponen Atomic Design berbasis Laravel Blade dan Tailwind CSS v4.
            </p>
        </div>

        {{-- Color Palette --}}
        <div class="space-y-6">
            <h2 class="font-serif text-3xl font-semibold text-espresso">1. Palet Warna Final</h2>
            <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-5">
                @php
                    $colors = [
                        ['name' => 'Espresso Brown', 'hex' => '#38271F', 'class' => 'bg-espresso text-ivory', 'role' => 'Primary Text & Dark Surface'],
                        ['name' => 'Deep Mocha', 'hex' => '#604536', 'class' => 'bg-mocha text-ivory', 'role' => 'Secondary Text & Hover'],
                        ['name' => 'Warm Taupe', 'hex' => '#A18A79', 'class' => 'bg-taupe text-ivory-light', 'role' => 'Muted Meta & Border'],
                        ['name' => 'Sand Beige', 'hex' => '#D5C2AA', 'class' => 'bg-sand text-espresso', 'role' => 'Soft Surface & Divider'],
                        ['name' => 'Warm Ivory', 'hex' => '#F5F0E7', 'class' => 'bg-ivory text-espresso border border-sand', 'role' => 'Main Canvas Background'],
                        ['name' => 'Muted Gold', 'hex' => '#B69A60', 'class' => 'bg-gold text-ivory-light', 'role' => 'Accent & Highlight'],
                    ];
                @endphp
                @foreach ($colors as $c)
                    <div class="rounded-2xl overflow-hidden border border-sand bg-ivory-light shadow-[var(--shadow-card)]">
                        <div class="h-24 {{ $c['class'] }} flex items-end p-3">
                            <span class="text-xs font-mono">{{ $c['hex'] }}</span>
                        </div>
                        <div class="p-4">
                            <p class="font-serif text-lg font-semibold text-espresso">{{ $c['name'] }}</p>
                            <p class="text-xs text-taupe mt-0.5">{{ $c['role'] }}</p>
                        </div>
                    </div>
                @endforeach
            </div>
        </div>

        {{-- Typography --}}
        <div class="space-y-6">
            <h2 class="font-serif text-3xl font-semibold text-espresso">2. Tipografi Editorial</h2>
            <div class="rounded-2xl bg-ivory-light border border-sand p-8 space-y-6">
                <div>
                    <p class="text-xs uppercase tracking-[0.15em] text-taupe mb-2">Heading — Cormorant Garamond</p>
                    <p class="font-serif text-4xl sm:text-5xl font-semibold text-espresso">Menemukan Tenang dalam Ruang Bertumbuh</p>
                </div>
                <div>
                    <p class="text-xs uppercase tracking-[0.15em] text-taupe mb-2">Accent — Cormorant Garamond Italic</p>
                    <p class="font-serif italic text-2xl text-mocha">“Ilmu yang menenangkan hati, langkah kecil yang istiqamah setiap hari.”</p>
                </div>
                <div>
                    <p class="text-xs uppercase tracking-[0.15em] text-taupe mb-2">Body — Plus Jakarta Sans</p>
                    <p class="text-base text-mocha leading-relaxed max-w-2xl">
                        GROWSPACE hadir sebagai ruang aman dan terstruktur bagi Muslimah Sakinah Jambi untuk mengikuti kajian, menulis jurnal refleksi, serta memantau perjalanan pertumbuhan diri secara konsisten.
                    </p>
                </div>
            </div>
        </div>

        {{-- Atoms --}}
        <div class="space-y-6">
            <h2 class="font-serif text-3xl font-semibold text-espresso">3. Komponen Atoms</h2>
            <div class="rounded-2xl bg-ivory-light border border-sand p-8 space-y-8">
                <div class="flex flex-wrap items-center gap-3">
                    <x-atoms.button variant="primary">Primary Button</x-atoms.button>
                    <x-atoms.button variant="secondary">Secondary</x-atoms.button>
                    <x-atoms.button variant="outline">Outline</x-atoms.button>
                    <x-atoms.button variant="gold">Muted Gold</x-atoms.button>
                    <x-atoms.button variant="ghost">Ghost</x-atoms.button>
                </div>

                <div class="flex flex-wrap items-center gap-3">
                    <x-atoms.badge variant="sand">Sand Badge</x-atoms.badge>
                    <x-atoms.badge variant="ivory">Ivory Badge</x-atoms.badge>
                    <x-atoms.badge variant="gold">Gold Accent</x-atoms.badge>
                    <x-atoms.badge variant="mocha">Deep Mocha</x-atoms.badge>
                    <x-atoms.badge variant="espresso">Espresso</x-atoms.badge>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-2xl">
                    <div>
                        <x-atoms.label for="sg-name" :required="true">Nama Lengkap</x-atoms.label>
                        <x-atoms.input id="sg-name" placeholder="Contoh: Aisyah Rahmawati" />
                    </div>
                    <div>
                        <x-atoms.label for="sg-err">Email (Error State)</x-atoms.label>
                        <x-atoms.input id="sg-err" value="email-tidak-valid" :error="true" />
                    </div>
                </div>
            </div>
        </div>
    </section>
@endsection
