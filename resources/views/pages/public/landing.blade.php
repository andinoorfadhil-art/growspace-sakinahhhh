@php
    // DUMMY DATA FOR UI-FIRST DEVELOPMENT (Belum terhubung ke database)
    $upcomingEvents = [
        [
            'title' => 'Quran Journaling: Merawat Hati dengan Tadabbur Juz 30',
            'category' => 'Quran Journaling',
            'date' => 'Ahad, 6 Desember 2026',
            'time' => '09.00 – 11.30 WIB',
            'location' => 'Ruang Belajar Sakinah, Jambi',
            'speaker' => 'Ustadzah Rahmah Al-Hafizhah',
            'quota' => 'Tersisa 14 Kuota',
            'excerpt' => 'Sesi menulis refleksi ayat pilihan dengan pendekatan jurnal visual yang tenang, dipandu langkah demi langkah untuk pemula.',
        ],
        [
            'title' => 'Halaqah Adab & Ketahanan Diri Muslimah Masa Kini',
            'category' => 'Kajian Tematik',
            'date' => 'Sabtu, 12 Desember 2026',
            'time' => '15.30 – 17.30 WIB',
            'location' => 'Aula Muslimah Sakinah Jambi',
            'speaker' => 'Ustadzah Nurul Hidayah, Lc.',
            'quota' => 'Tersisa 22 Kuota',
            'excerpt' => 'Ruang dialog hangat membahas keseimbangan peran, kesehatan emosi, dan menjaga ritme ibadah di tengah aktivitas.',
        ],
        [
            'title' => 'Workshop Menulis Jurnal Syukur & Evaluasi Akhir Tahun',
            'category' => 'Ruang Refleksi',
            'date' => 'Ahad, 20 Desember 2026',
            'time' => '08.30 – 11.00 WIB',
            'location' => 'Taman Baca Sakinah, Telanaipura',
            'speaker' => 'Tim Fasilitator GrowSpace',
            'quota' => 'Tersisa 9 Kuota',
            'excerpt' => 'Mengulas perjalanan satu tahun ke belakang bersama buku catatan, teh hangat, dan panduan refleksi terstruktur.',
        ],
    ];

    $featuredArticles = [
        [
            'title' => 'Mengapa Ruang Bertumbuh Membutuhkan Ritme yang Tidak Terburu-buru',
            'category' => 'Refleksi',
            'date' => '24 November 2026',
            'readTime' => '5 menit baca',
            'author' => 'Redaksi Sakinah Jambi',
            'excerpt' => 'Pertumbuhan ruhiyah dan intelektual Muslimah tidak diukur dari seberapa padat jadwal kita, melainkan dari keheningan yang menjaga makna.',
        ],
        [
            'title' => 'Panduan Memulai Quran Journaling di Tengah Kesibukan Harian',
            'category' => 'Tadabbur',
            'date' => '18 November 2026',
            'readTime' => '6 menit baca',
            'author' => 'Amina Azzahra',
            'excerpt' => 'Cukup lima belas menit setiap pagi dengan satu ayat, pena, dan hati yang hadir untuk merekam pesan langit.',
        ],
        [
            'title' => 'Merawat Ukhuwah: Seni Mendengar Tanpa Menghakimi di Majelis Ilmu',
            'category' => 'Komunitas',
            'date' => '11 November 2026',
            'readTime' => '4 menit baca',
            'author' => 'Tim Pendamping Sakinah',
            'excerpt' => 'Bagaimana komunitas Muslimah Sakinah Jambi membangun ruang aman bagi setiap saudari yang sedang belajar pulang kepada Allah.',
        ],
    ];
@endphp

@extends('layouts.public')

@section('title', 'GROWSPACE — Media Ruang Bertumbuh Muslimah Sakinah Jambi')

@section('content')
    {{-- 1. HERO SECTION --}}
    <section class="relative overflow-hidden border-b border-sand/70">
        <div class="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-16 sm:py-24 lg:py-28">
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
                <div class="lg:col-span-7 space-y-7">
                    <div class="inline-flex items-center gap-2.5">
                        <x-atoms.badge variant="gold">Komunitas Muslimah Sakinah Jambi</x-atoms.badge>
                        <span class="text-xs font-serif italic text-mocha">Ruang Bertumbuh · Tenang · Bermakna</span>
                    </div>

                    <h1 class="font-serif text-4xl sm:text-5xl lg:text-[3.75rem] font-semibold text-espresso leading-[1.08] tracking-tight">
                        Ruang Bertumbuh yang <span class="italic font-normal text-mocha">Tenang</span> bagi Muslimah untuk Berilmu &amp; Berefleksi.
                    </h1>

                    <p class="text-base sm:text-lg text-mocha/90 leading-relaxed max-w-2xl">
                        <strong class="font-semibold text-espresso">GROWSPACE</strong> adalah rumah digital bagi Muslimah Sakinah Jambi—menghubungkan kajian tatap muka, asesmen pertumbuhan diri, jurnal refleksi, serta ukhuwah yang saling menguatkan.
                    </p>

                    <div class="flex flex-wrap items-center gap-4 pt-2">
                        <x-atoms.button href="#agenda" variant="primary" size="lg">
                            Jelajahi Agenda Kegiatan
                            <x-atoms.icon name="arrow-right" class="w-4 h-4" />
                        </x-atoms.button>
                        <x-atoms.button href="#tentang" variant="outline" size="lg">
                            Kenali GrowSpace
                        </x-atoms.button>
                    </div>

                    <div class="pt-6 grid grid-cols-3 gap-6 border-t border-sand/80 max-w-lg">
                        <div>
                            <p class="font-serif text-2xl sm:text-3xl font-semibold text-espresso">320+</p>
                            <p class="text-xs text-taupe mt-0.5">Muslimah Bergabung</p>
                        </div>
                        <div>
                            <p class="font-serif text-2xl sm:text-3xl font-semibold text-espresso">48</p>
                            <p class="text-xs text-taupe mt-0.5">Kajian &amp; Workshop</p>
                        </div>
                        <div>
                            <p class="font-serif text-2xl sm:text-3xl font-semibold text-espresso">1.2k</p>
                            <p class="text-xs text-taupe mt-0.5">Catatan Refleksi</p>
                        </div>
                    </div>
                </div>

                {{-- Editorial Framed Arch Visual --}}
                <div class="lg:col-span-5">
                    <div class="relative mx-auto max-w-md">
                        <div class="rounded-t-[10rem] rounded-b-3xl bg-ivory-light border border-sand p-7 sm:p-9 shadow-[var(--shadow-editorial)]">
                            <div class="rounded-t-[8.5rem] rounded-b-2xl bg-sand/35 border border-sand/70 px-7 py-12 text-center space-y-6">
                                <div class="w-12 h-12 mx-auto rounded-full bg-ivory-light border border-sand flex items-center justify-center text-gold">
                                    <x-atoms.icon name="book-open" class="w-6 h-6" />
                                </div>
                                <p class="font-serif italic text-2xl sm:text-[1.65rem] text-espresso leading-snug">
                                    “Tumbuh bukan tentang berlari paling cepat, melainkan menjaga arah hati agar tetap dekat dengan-Nya.”
                                </p>
                                <div class="pt-2 space-y-1">
                                    <div class="w-10 h-[1px] bg-gold mx-auto"></div>
                                    <p class="text-[11px] uppercase tracking-[0.18em] text-mocha pt-2">
                                        Catatan Jurnal Sakinah
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </section>

    {{-- 2. TENTANG GROWSPACE (4 PILAR) --}}
    <section id="tentang" class="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-20 sm:py-24">
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div class="max-w-2xl space-y-3">
                <p class="text-xs font-semibold uppercase tracking-[0.18em] text-gold">Filosofi Ruang Bertumbuh</p>
                <h2 class="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-espresso leading-tight">
                    Empat Pilar Perjalanan <span class="italic font-normal text-mocha">di GROWSPACE</span>
                </h2>
            </div>
            <p class="text-sm text-mocha/85 max-w-md leading-relaxed">
                Dirancang khusus agar setiap peserta dapat mengikuti kegiatan komunitas sekaligus merekam progres pertumbuhan dirinya secara pribadi dan tenang.
            </p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            @php
                $pillars = [
                    ['icon' => 'calendar', 'title' => 'Kajian & Ruang Belajar', 'desc' => 'Katalog agenda kajian, halaqah, dan Quran journaling yang terdata rapi dengan pendaftaran terverifikasi.'],
                    ['icon' => 'sparkles', 'title' => 'Self-Assessment', 'desc' => 'Pemetaan kondisi ruhiyah, adab, dan kesiapan bertumbuh peserta untuk rekomendasi pendampingan yang tepat.'],
                    ['icon' => 'book-open', 'title' => 'Jurnal Refleksi', 'desc' => 'Lembar refleksi bernuansa kertas tenang dengan panduan pertanyaan tematik dari pengurus komunitas.'],
                    ['icon' => 'heart', 'title' => 'Ukhuwah & Forum', 'desc' => 'Ruang diskusi terarah dan umpan balik hangat antara peserta dan pengurus Muslimah Sakinah Jambi.'],
                ];
            @endphp

            @foreach ($pillars as $index => $pillar)
                <div class="rounded-2xl bg-ivory-light border border-sand/80 p-7 shadow-[var(--shadow-card)] flex flex-col justify-between space-y-6">
                    <div class="space-y-4">
                        <div class="flex items-center justify-between">
                            <span class="w-10 h-10 rounded-full bg-sand/45 text-espresso flex items-center justify-center">
                                <x-atoms.icon name="{{ $pillar['icon'] }}" class="w-5 h-5" />
                            </span>
                            <span class="font-serif italic text-lg text-taupe">0{{ $index + 1 }}</span>
                        </div>
                        <h3 class="font-serif text-2xl font-semibold text-espresso">{{ $pillar['title'] }}</h3>
                        <p class="text-sm text-mocha/85 leading-relaxed">{{ $pillar['desc'] }}</p>
                    </div>
                </div>
            @endforeach
        </div>
    </section>

    {{-- 3. PROFIL SINGKAT SAKINAH JAMBI --}}
    <section id="sakinah" class="bg-sand/30 border-y border-sand/70 py-20 sm:py-24">
        <div class="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
                <div class="lg:col-span-5 space-y-5">
                    <x-atoms.badge variant="ivory">Tentang Komunitas</x-atoms.badge>
                    <h2 class="font-serif text-3xl sm:text-4xl font-semibold text-espresso leading-tight">
                        Komunitas Muslimah <span class="italic font-normal text-mocha">Sakinah Jambi</span>
                    </h2>
                    <p class="text-sm sm:text-base text-mocha/90 leading-relaxed">
                        Berdiri sebagai wadah silaturahmi dan pembelajaran Muslimah di Kota Jambi, Sakinah Jambi menghadirkan lingkungan yang hangat, inklusif, dan membumi dalam mengamalkan nilai-nilai Islam di keseharian.
                    </p>
                    <p class="text-sm text-mocha/80 leading-relaxed">
                        Melalui sistem informasi GROWSPACE, seluruh dokumentasi kegiatan, pembinaan anggota, serta catatan refleksi dikelola lebih terstruktur tanpa menghilangkan kehangatan interaksi langsung.
                    </p>
                </div>

                <div class="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <x-molecules.stat-card label="Fokus Utama" value="Tadabbur & Adab" note="Quran journaling dan kajian tematik rutin" />
                    <x-molecules.stat-card label="Wilayah Gerak" value="Kota Jambi" note="Pertemuan luring & ruang belajar komunitas" />
                    <x-molecules.stat-card label="Pendekatan" value="Personal & Hangat" note="Didampingi pengurus dan fasilitator" />
                    <x-molecules.stat-card label="Akses Digital" value="Terintegrasi" note="Agenda, assessment, dan riwayat refleksi" />
                </div>
            </div>
        </div>
    </section>

    {{-- 4. KATALOG EVENT TERDEKAT (DUMMY DATA) --}}
    <section id="agenda" class="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-20 sm:py-24">
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
            <div class="space-y-3">
                <p class="text-xs font-semibold uppercase tracking-[0.18em] text-gold">Agenda Mendatang</p>
                <h2 class="font-serif text-3xl sm:text-4xl font-semibold text-espresso">
                    Kajian &amp; Ruang Belajar <span class="italic font-normal text-mocha">Terdekat</span>
                </h2>
            </div>
            <x-atoms.button href="#agenda" variant="outline" size="sm">
                Semua Agenda (Segera)
                <x-atoms.icon name="arrow-right" class="w-3.5 h-3.5" />
            </x-atoms.button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            @foreach ($upcomingEvents as $event)
                <x-molecules.event-card
                    :title="$event['title']"
                    :category="$event['category']"
                    :date="$event['date']"
                    :time="$event['time']"
                    :location="$event['location']"
                    :speaker="$event['speaker']"
                    :quota="$event['quota']"
                    :excerpt="$event['excerpt']"
                />
            @endforeach
        </div>
    </section>

    {{-- 5. ARTIKEL & MATERI PUBLIK (DUMMY DATA) --}}
    <section id="artikel" class="bg-ivory-light/70 border-t border-sand/70 py-20 sm:py-24">
        <div class="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
            <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
                <div class="space-y-3">
                    <p class="text-xs font-semibold uppercase tracking-[0.18em] text-gold">Bacaan Editorial</p>
                    <h2 class="font-serif text-3xl sm:text-4xl font-semibold text-espresso">
                        Artikel &amp; <span class="italic font-normal text-mocha">Catatan Refleksi</span>
                    </h2>
                </div>
                <x-atoms.button href="#artikel" variant="outline" size="sm">
                    Arsip Artikel (Segera)
                    <x-atoms.icon name="arrow-right" class="w-3.5 h-3.5" />
                </x-atoms.button>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                @foreach ($featuredArticles as $article)
                    <x-molecules.article-card
                        :title="$article['title']"
                        :category="$article['category']"
                        :date="$article['date']"
                        :readTime="$article['readTime']"
                        :author="$article['author']"
                        :excerpt="$article['excerpt']"
                    />
                @endforeach
            </div>
        </div>
    </section>

    {{-- 6. CTA SECTION --}}
    <section id="gabung" class="max-w-5xl mx-auto px-5 sm:px-8 lg:px-10 pt-20">
        <div class="rounded-3xl bg-sand/40 border border-sand p-8 sm:p-14 text-center space-y-6">
            <x-atoms.badge variant="ivory">Mulai Langkah Bertumbuh</x-atoms.badge>
            <h2 class="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-espresso leading-tight">
                Siap Menjadi Bagian dari <span class="italic font-normal text-mocha">Ruang Bertumbuh</span> Ini?
            </h2>
            <p class="text-sm sm:text-base text-mocha/90 max-w-xl mx-auto leading-relaxed">
                Ikuti agenda kajian terdekat di Jambi, kenali potensi diri melalui assessment, dan mulai menulis jurnal refleksi Anda bersama Komunitas Muslimah Sakinah.
            </p>
            <div class="flex flex-wrap items-center justify-center gap-4 pt-2">
                <x-atoms.button href="#agenda" variant="primary" size="lg">
                    Lihat Jadwal Kajian
                </x-atoms.button>
                <x-atoms.button href="{{ url('/style-guide') }}" variant="secondary" size="lg">
                    Tinjau Design System
                </x-atoms.button>
            </div>
        </div>
    </section>
@endsection
