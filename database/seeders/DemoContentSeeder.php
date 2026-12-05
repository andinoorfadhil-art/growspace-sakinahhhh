<?php

namespace Database\Seeders;

use App\Models\Article;
use App\Models\BookRental;
use App\Models\Event;
use App\Models\EventRegistration;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use RuntimeException;

class DemoContentSeeder extends Seeder
{
    use WithoutModelEvents;

    private const TOTAL_EVENTS = 10;

    private const TOTAL_ARTICLES = 10;

    /**
     * Seeder khusus data contoh komunitas Sakinah Jambi.
     * Tidak menghapus data lama; hanya menambah sampai total 10.
     */
    public function run(): void
    {
        $admin = User::query()
            ->where('role', 'admin')
            ->orderBy('id')
            ->first();

        if ($admin === null) {
            throw new RuntimeException('Tidak ada akun admin (role = admin) di tabel users.');
        }

        $this->seedEvents();
        $this->seedArticles($admin->id);
        $this->seedSampleTransactions();
    }

    /**
     * Tambahkan kegiatan Sakinah Jambi sampai total events = 10.
     * firstOrCreate berdasarkan slug; data lama tidak diubah/dihapus.
     */
    private function seedEvents(): void
    {
        foreach ($this->eventCandidates() as $data) {
            if (Event::count() >= self::TOTAL_EVENTS) {
                break;
            }

            Event::firstOrCreate(['slug' => $data['slug']], $data);
        }
    }

    /**
     * Tambahkan koleksi buku islami & keluarga sampai total articles = 10.
     * firstOrCreate berdasarkan slug; data lama tidak diubah/dihapus.
     */
    private function seedArticles(int $adminId): void
    {
        foreach ($this->articleCandidates($adminId) as $data) {
            if (Article::count() >= self::TOTAL_ARTICLES) {
                break;
            }

            $data['content'] = str_replace('{durasi}', $data['durasi_sewa'], $data['content']);

            Article::firstOrCreate(['slug' => $data['slug']], $data);
        }
    }

    /**
     * Contoh transaksi pendaftaran kegiatan & penyewaan buku
     * untuk peserta yang sudah ada. Minimal 1 Lunas + 1 Menunggu Verifikasi.
     */
    private function seedSampleTransactions(): void
    {
        $participants = User::query()
            ->where('role', 'peserta')
            ->orderBy('id')
            ->get();

        if ($participants->isEmpty()) {
            return;
        }

        $event = Event::query()->where('slug', 'kajian-sakinah-muslimah-jambi')->first();
        $event ??= Event::query()->where('biaya_pendaftaran', '>', 0)->orderBy('id')->first();

        if ($event !== null) {
            $this->seedEventRegistrations($event, $participants);
        }

        $this->seedBookRentals($participants);
    }

    /**
     * @param  Collection<int, User>  $participants
     */
    private function seedEventRegistrations(Event $event, Collection $participants): void
    {
        $nominal = (int) $event->biaya_pendaftaran;
        $now = Carbon::now();

        $samples = [
            [
                'participant' => $participants->get(0),
                'status_pembayaran' => EventRegistration::PAYMENT_LUNAS,
                'nominal_bayar' => $nominal,
                'metode_pembayaran' => EventRegistration::METODE_TRANSFER,
                'bukti_pembayaran' => null,
                'tanggal_bayar' => $now->copy()->subDay(),
                'notes' => 'Contoh pendaftaran lunas. Bukti transfer sudah diperiksa admin.',
            ],
            [
                'participant' => $participants->get(1) ?? $participants->get(0),
                'status_pembayaran' => EventRegistration::PAYMENT_MENUNGGU_VERIFIKASI,
                'nominal_bayar' => $nominal,
                'metode_pembayaran' => EventRegistration::METODE_TRANSFER,
                'bukti_pembayaran' => null,
                'tanggal_bayar' => null,
                'notes' => 'Contoh pendaftaran menunggu verifikasi admin. Bukti pembayaran akan diperiksa.',
            ],
            [
                'participant' => $participants->get(2) ?? $participants->get(0),
                'status_pembayaran' => EventRegistration::PAYMENT_BELUM_BAYAR,
                'nominal_bayar' => 0,
                'metode_pembayaran' => EventRegistration::METODE_TUNAI,
                'bukti_pembayaran' => null,
                'tanggal_bayar' => null,
                'notes' => 'Contoh pendaftaran belum membayar. Akan membayar tunai saat kegiatan.',
            ],
        ];

        foreach ($samples as $sample) {
            $participant = $sample['participant'];

            if ($participant === null) {
                continue;
            }

            EventRegistration::firstOrCreate(
                ['user_id' => $participant->id, 'event_id' => $event->id],
                [
                    'user_id' => $participant->id,
                    'event_id' => $event->id,
                    'status' => 'registered',
                    'status_pembayaran' => $sample['status_pembayaran'],
                    'nominal_bayar' => $sample['nominal_bayar'],
                    'metode_pembayaran' => $sample['metode_pembayaran'],
                    'bukti_pembayaran' => $sample['bukti_pembayaran'],
                    'tanggal_bayar' => $sample['tanggal_bayar'],
                    'notes' => $sample['notes'],
                ],
            );
        }
    }

    /**
     * @param  Collection<int, User>  $participants
     */
    private function seedBookRentals(Collection $participants): void
    {
        $today = Carbon::today();

        $paidArticle = Article::query()->where('harga_sewa', '>', 0)->orderBy('id')->first();
        $freeArticle = Article::query()->where('harga_sewa', 0)->orderBy('id')->first();

        $samples = [];

        if ($paidArticle !== null) {
            $durasi = $paidArticle->durasi_sewa ?: '7 Hari';
            $days = str_contains($durasi, '14') ? 14 : 7;

            $samples[] = [
                'article' => $paidArticle,
                'participant' => $participants->get(0),
                'status' => BookRental::STATUS_SEDANG_DISEWA,
                'status_pembayaran' => BookRental::PAYMENT_LUNAS,
                'harga_sewa' => (int) $paidArticle->harga_sewa,
                'durasi_sewa' => $durasi,
                'tanggal_sewa' => $today->copy(),
                'tanggal_kembali' => $today->copy()->addDays($days),
                'tanggal_bayar' => $today->copy(),
                'metode_pembayaran' => 'Transfer Bank / QRIS',
                'catatan' => 'Contoh penyewaan lunas. Buku diserahkan kepada peserta.',
            ];

            $samples[] = [
                'article' => $paidArticle,
                'participant' => $participants->get(1) ?? $participants->get(0),
                'status' => BookRental::STATUS_MENUNGGU,
                'status_pembayaran' => BookRental::PAYMENT_MENUNGGU_VERIFIKASI,
                'harga_sewa' => (int) $paidArticle->harga_sewa,
                'durasi_sewa' => $durasi,
                'tanggal_sewa' => $today->copy(),
                'tanggal_kembali' => $today->copy()->addDays($days),
                'tanggal_bayar' => null,
                'metode_pembayaran' => 'Transfer Bank / QRIS',
                'catatan' => 'Contoh penyewaan menunggu verifikasi admin. Bukti pembayaran akan diperiksa.',
            ];
        }

        if ($freeArticle !== null) {
            $samples[] = [
                'article' => $freeArticle,
                'participant' => $participants->get(2) ?? $participants->get(0),
                'status' => BookRental::STATUS_SEDANG_DISEWA,
                'status_pembayaran' => BookRental::PAYMENT_LUNAS,
                'harga_sewa' => 0,
                'durasi_sewa' => $freeArticle->durasi_sewa ?: '7 Hari',
                'tanggal_sewa' => $today->copy(),
                'tanggal_kembali' => $today->copy()->addDays(7),
                'tanggal_bayar' => $today->copy(),
                'metode_pembayaran' => 'Gratis',
                'catatan' => 'Contoh penyewaan koleksi gratis.',
            ];
        }

        foreach ($samples as $sample) {
            $article = $sample['article'];
            $participant = $sample['participant'];

            if ($article === null || $participant === null) {
                continue;
            }

            BookRental::firstOrCreate(
                [
                    'user_id' => $participant->id,
                    'article_id' => $article->id,
                    'tanggal_sewa' => $sample['tanggal_sewa']->toDateString(),
                ],
                [
                    'user_id' => $participant->id,
                    'article_id' => $article->id,
                    'harga_sewa' => $sample['harga_sewa'],
                    'durasi_sewa' => $sample['durasi_sewa'],
                    'tanggal_sewa' => $sample['tanggal_sewa']->toDateString(),
                    'tanggal_kembali' => $sample['tanggal_kembali']->toDateString(),
                    'catatan' => $sample['catatan'],
                    'status' => $sample['status'],
                    'metode_pembayaran' => $sample['metode_pembayaran'],
                    'bukti_pembayaran' => null,
                    'status_pembayaran' => $sample['status_pembayaran'],
                    'tanggal_bayar' => $sample['tanggal_bayar']?->toDateString(),
                ],
            );
        }
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function eventCandidates(): array
    {
        return [
            [
                'slug' => 'kajian-sakinah-muslimah-jambi',
                'title' => 'Kajian Sakinah Muslimah Jambi',
                'category' => 'Kajian',
                'event_date' => '2026-12-12',
                'start_time' => '15:30:00',
                'end_time' => '17:00:00',
                'location' => 'Masjid Agung Al-Falah Jambi, Jl. Jenderal Sudirman, Jambi',
                'speaker' => 'Ustazah Hanniyah Rahma, S.Ag',
                'quota' => 40,
                'biaya_pendaftaran' => 25000,
                'summary' => 'Kajian sakinah untuk muslimah Jambi: merawat ketenangan rumah lewat ibadah, komunikasi, dan amalan kecil.',
                'description' => 'Kajian Sakinah Muslimah Jambi mengajak peserta berbagi tantangan keseharian dan memilih langkah kecil yang bisa diamalkan minggu ini. Sesi berlangsung santai dengan ruang diskusi kecil. Peserta dihimbau datang lebih awal, membawa mushaf, dan menjaga adab di masjid.',
                'status' => 'upcoming',
            ],
            [
                'slug' => 'kelas-fiqih-wanita-sakinah-jambi',
                'title' => 'Kelas Fiqih Wanita Sakinah Jambi',
                'category' => 'Kajian',
                'event_date' => '2026-12-19',
                'start_time' => '14:00:00',
                'end_time' => '16:00:00',
                'location' => 'Aula Sakinah Telanaipura, Jambi',
                'speaker' => 'Ustazah Farida Nurhaliza, S.Pd.I',
                'quota' => 30,
                'biaya_pendaftaran' => 15000,
                'summary' => 'Diskusi fiqih sehari-hari untuk wanita dengan gaya bahasa sederhana dan contoh nyata.',
                'description' => 'Kelas Fiqih Wanita Sakinah Jambi membahas masalah ibadah, haid, shalat, dan adab keluarga yang sering ditanyakan. Peserta diajak memahami dalil dengan lembut dan menanyakan kondisi nyata dengan sopan.',
                'status' => 'upcoming',
            ],
            [
                'slug' => 'workshop-hadrah-dan-dhikir-sakinah',
                'title' => 'Workshop Hadrah & Dhikir Sakinah',
                'category' => 'Workshop',
                'event_date' => '2026-12-20',
                'start_time' => '09:00:00',
                'end_time' => '12:00:00',
                'location' => 'Masjid Nurdin Hamzah Jambi',
                'speaker' => 'Tim Komunitas Sakinah Jambi',
                'quota' => 35,
                'biaya_pendaftaran' => 0,
                'summary' => 'Belajar irama hadrah sederhana dan dzikir pagi-petang untuk menguatkan hati keluarga.',
                'description' => 'Workshop praktis memperkenalkan dasar hadrah, syair, dan dzikir yang bisa dilakukan di rumah. Tidak perlu pengalaman musik. Peserta akan pulang dengan rekaman panduan sederhana.',
                'status' => 'upcoming',
            ],
            [
                'slug' => 'kopdar-muslimah-rimba-jambi',
                'title' => 'Kopdar Muslimah Rimba Jambi',
                'category' => 'Komunitas',
                'event_date' => '2026-12-27',
                'start_time' => '08:30:00',
                'end_time' => '11:00:00',
                'location' => 'Taman Rimba Jambi, Jambi',
                'speaker' => 'Tim Komunitas Sakinah Jambi',
                'quota' => 50,
                'biaya_pendaftaran' => 0,
                'summary' => 'Pertemuan santai antar muslimah Jambi: berkenalan, berbagi cerita, dan memperkuat ukhuwah.',
                'description' => 'Kopdar Muslimah Rimba Jambi dimulai dengan sarapan sederhana, lalu sesi perkenalan dan sharing singkat. Cocok untuk keluarga baru di Jambi ingin mengenal komunitas Sakinah.',
                'status' => 'upcoming',
            ],
            [
                'slug' => 'kajian-keluarga-sakinah-akhir-tahun',
                'title' => 'Kajian Keluarga Sakinah Akhir Tahun',
                'category' => 'Kajian',
                'event_date' => '2026-12-26',
                'start_time' => '19:00:00',
                'end_time' => '21:00:00',
                'location' => 'Rumah Kajian Sipin, Jambi',
                'speaker' => 'Ustazah Maryam Aulia',
                'quota' => 25,
                'biaya_pendaftaran' => 35000,
                'summary' => 'Menyongsong tahun baru dengan kajian keluarga tentang silaturahmi, keuangan, dan niat baru.',
                'description' => 'Kajian Keluarga Sakinah Akhir Tahun mengajak suami istri dan anak-anak merenungkan tahun yang berlalu dan membuat niat kecil untuk tahun depan. Tersedia sesi tanya jawab.',
                'status' => 'upcoming',
            ],
            [
                'slug' => 'workshop-parenting-sakinah-jambi',
                'title' => 'Workshop Parenting Sakinah Jambi',
                'category' => 'Workshop',
                'event_date' => '2027-01-09',
                'start_time' => '13:00:00',
                'end_time' => '15:30:00',
                'location' => 'Aula Sakinah Telanaipura, Jambi',
                'speaker' => 'Ummu Aisyah Rahmania, M.Pd',
                'quota' => 30,
                'biaya_pendaftaran' => 20000,
                'summary' => 'Belajar mendidik anak di era digital dengan kasih, batas jelas, dan teladan yang konsisten.',
                'description' => 'Workshop Parenting Sakinah Jambi membahas rutinitas ibadah anak, mengelola layar, merespons tantrum, dan komunikasi hangat. Peserta diberi lembar kerja sederhana.',
                'status' => 'upcoming',
            ],
            [
                'slug' => 'bakti-sosial-peduli-sesama-jambi',
                'title' => 'Bakti Sosial Peduli Sesama Jambi',
                'category' => 'Sosial',
                'event_date' => '2027-01-16',
                'start_time' => '08:00:00',
                'end_time' => '12:00:00',
                'location' => 'Masjid Nurdin Hamzah Jambi',
                'speaker' => 'Tim Relawan Sakinah Jambi',
                'quota' => 45,
                'biaya_pendaftaran' => 0,
                'summary' => 'Kegiatan sosial: kemasan sembako dan pembagian takjil untuk warga sekitar.',
                'description' => 'Bakti Sosial Peduli Sesama Jambi mengajak peserta mengemas dan membagikan sembako & takjil untuk keluarga yang membutuhkan. Hadir sebagai wujud silaturahmi dan kepedulian.',
                'status' => 'upcoming',
            ],
            [
                'slug' => 'kelas-mengaji-khatam-juz-amma',
                'title' => 'Kelas Mengaji & Khatam Juz Amma',
                'category' => 'Komunitas',
                'event_date' => '2027-01-23',
                'start_time' => '15:00:00',
                'end_time' => '17:00:00',
                'location' => 'Masjid Agung Al-Falah Jambi, Jambi',
                'speaker' => 'Ustaz Farhan Al-Hafidz',
                'quota' => 20,
                'biaya_pendaftaran' => 0,
                'summary' => 'Kelas memperbaiki bacaan Al-Quran dan menyelesaikan hafalan Juz Amma dalam suasana suportif.',
                'description' => 'Kelas Mengaji & Khatam Juz Amma membantu peserta membaca tartil dan memperkuat hafalan Juz Amma. Peserta diajak berlatih bertahap tanpa tekanan.',
                'status' => 'upcoming',
            ],
            [
                'slug' => 'gathering-keluarga-muslimah-sakinah-jambi',
                'title' => 'Gathering Keluarga Muslimah Sakinah Jambi',
                'category' => 'Komunitas',
                'event_date' => '2027-01-30',
                'start_time' => '08:30:00',
                'end_time' => '11:30:00',
                'location' => 'Taman Rimba Jambi, Jambi',
                'speaker' => 'Tim Komunitas Sakinah Jambi',
                'quota' => 50,
                'biaya_pendaftaran' => 50000,
                'summary' => 'Gathering keluarga untuk saling mengenal, berbagi cerita, dan memperkuat ukhuwah antar keluarga Jambi.',
                'description' => 'Gathering Keluarga Muslimah Sakinah Jambi menjadi titik temu keluarga se-Kota Jambi. Pagi dimulai dengan sarapan bersama, sesi perkenalan, dan sharing singkat antar keluarga.',
                'status' => 'upcoming',
            ],
            [
                'slug' => 'malam-ceramah-pengajian-awal-tahun',
                'title' => 'Malam Ceramah & Pengajian Awal Tahun',
                'category' => 'Kajian',
                'event_date' => '2027-01-02',
                'start_time' => '19:30:00',
                'end_time' => '21:00:00',
                'location' => 'Masjid Nurdin Hamzah Jambi',
                'speaker' => 'Ustazah Khadijah Nur, M.Ag',
                'quota' => 50,
                'biaya_pendaftaran' => 0,
                'summary' => 'Ceramah dan pengajian awal tahun untuk memperkuat niat, ibadah, dan kebersamaan keluarga.',
                'description' => 'Malam Ceramah & Pengajian Awal Tahun menghadirkan ceramah inspiratif dan shalat berjamaah. Terbuka untuk umum, ramah keluarga, dan tanpa biaya.',
                'status' => 'upcoming',
            ],
        ];
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function articleCandidates(int $adminId): array
    {
        return [
            [
                'slug' => 'fiqih-sunnah-wanita',
                'title' => 'Fiqih Sunnah Wanita',
                'category' => 'Ilmu',
                'read_time' => 8,
                'summary' => 'Panduan fiqih sunnah khusus wanita dengan bahasa sederhana dan contoh praktis sehari-hari. Penulis: Ustazah Dr. Asma Layth.',
                'content' => "Fiqih Sunnah Wanita merangkum amalan sunnah dalam ibadah, haid, shalat, dan adab keluarga. Ditulis dengan gaya santai namun berdasarkan dalil.\n\nPenulis: Ustazah Dr. Asma Layth.\n\nKetentuan sewa: koleksi dapat disewa {durasi}. Biaya sewa tercantum pada halaman detail; sebagian koleksi gratis. Jaga kondisi buku dan kembalikan tepat waktu.",
                'author_id' => $adminId,
                'harga_sewa' => 10000,
                'durasi_sewa' => '7 Hari',
                'status' => 'published',
                'published_at' => '2026-11-25 08:00:00',
            ],
            [
                'slug' => 'mendidik-anak-di-era-digital',
                'title' => 'Mendidik Anak di Era Digital',
                'category' => 'Parenting',
                'read_time' => 7,
                'summary' => 'Panduan orang tua mendampingi anak menggunakan layar, internet, dan gadget dengan bijak. Penulis: Dr. Imam Fauzi.',
                'content' => "Mendidik Anak di Era Digital membahas komunikasi, batasan layar, keamanan online, dan kebiasaan keluarga digital yang sehat.\n\nPenulis: Dr. Imam Fauzi.\n\nKetentuan sewa: durasi sewa {durasi}. Peserta wajib menjaga kondisi buku dan tidak memperbanyak isi tanpa izin.",
                'author_id' => $adminId,
                'harga_sewa' => 15000,
                'durasi_sewa' => '14 Hari',
                'status' => 'published',
                'published_at' => '2026-11-20 08:00:00',
            ],
            [
                'slug' => 'tafsir-al-azhar-juz-amma',
                'title' => 'Tafsir Al-Azhar Juz Amma',
                'category' => 'Ilmu',
                'read_time' => 10,
                'summary' => 'Tafsir ringkas surat-surat pendek Juz Amma dengan bahasa mudah dipahami. Penulis: Tim Tafsir Al-Azhar.',
                'content' => "Tafsir Al-Azhar Juz Amma menjelaskan makna surat-surat pendek Al-Quran dengan pendekatan Al-Azhar. Cocok untuk belajar mandiri dan kajian keluarga.\n\nPenulis: Tim Tafsir Al-Azhar.\n\nKetentuan sewa: koleksi dapat disewa {durasi}. Kembalikan buku dalam kondisi baik.",
                'author_id' => $adminId,
                'harga_sewa' => 10000,
                'durasi_sewa' => '7 Hari',
                'status' => 'published',
                'published_at' => '2026-11-18 08:00:00',
            ],
            [
                'slug' => 'riyadhus-shalihin',
                'title' => 'Riyadhus Shalihin',
                'category' => 'Ilmu',
                'read_time' => 12,
                'summary' => 'Kumpulan hadis pilihan tentang akhlak, ibadah, dan muamalah. Penulis: Imam An-Nawawi.',
                'content' => "Riyadhus Shalihin (Taman Orang-Orang Shaleh) memuat hadis pilihan untuk merawat amalan harian dan akhlak.\n\nPenulis: Imam An-Nawawi.\n\nKetentuan sewa: durasi sewa {durasi}. Tidak diperkenankan mencoret atau memperbanyak buku.",
                'author_id' => $adminId,
                'harga_sewa' => 15000,
                'durasi_sewa' => '14 Hari',
                'status' => 'published',
                'published_at' => '2026-11-15 08:00:00',
            ],
            [
                'slug' => 'psikologi-keluarga-sakinah',
                'title' => 'Psikologi Keluarga Sakinah',
                'category' => 'Keluarga',
                'read_time' => 8,
                'summary' => 'Memahami dinamika emosi, komunikasi, dan membangun rumah tangga yang tenang. Penulis: Dr. Nadia Rahma.',
                'content' => "Psikologi Keluarga Sakinah membahas komunikasi, konflik, keintiman, dan cara membangun rumah tangga yang hangat dan stabil.\n\nPenulis: Dr. Nadia Rahma.\n\nKetentuan sewa: koleksi dapat disewa {durasi}. Simpan buku baik-baik dan kembalikan tepat waktu.",
                'author_id' => $adminId,
                'harga_sewa' => 12000,
                'durasi_sewa' => '7 Hari',
                'status' => 'published',
                'published_at' => '2026-11-10 08:00:00',
            ],
            [
                'slug' => 'sirah-nabawiyah',
                'title' => 'Sirah Nabawiyah',
                'category' => 'Ilmu',
                'read_time' => 12,
                'summary' => 'Kisah hidup Nabi Muhammad saw dari kelahiran hingga wafat dengan gaya kronologis. Penulis: Safiyyurrahman Al-Mubarakfuri.',
                'content' => "Sirah Nabawiyah menceritakan perjalanan hidup Nabi Muhammad saw, keluarga beliau, dan pelajaran akhlak serta kepemimpinan.\n\nPenulis: Safiyyurrahman Al-Mubarakfuri.\n\nKetentuan sewa: durasi sewa {durasi}. Kembalikan buku dalam kondisi lengkap.",
                'author_id' => $adminId,
                'harga_sewa' => 20000,
                'durasi_sewa' => '14 Hari',
                'status' => 'published',
                'published_at' => '2026-11-08 08:00:00',
            ],
            [
                'slug' => 'adab-penuntut-ilmu',
                'title' => 'Adab Penuntut Ilmu',
                'category' => 'Komunitas',
                'read_time' => 5,
                'summary' => 'Etika belajar, adab guru, dan konsistensi menuntut ilmu. Penulis: Dr. Abdurrahman As-Sudais.',
                'content' => "Adab Penuntut Ilmu memaparkan niat, adab mendengarkan, adab bertanya, dan adab mengamalkan ilmu.\n\nPenulis: Dr. Abdurrahman As-Sudais.\n\nKetentuan sewa: koleksi gratis/dapat disewa {durasi}. Jaga kondisi buku.",
                'author_id' => $adminId,
                'harga_sewa' => 0,
                'durasi_sewa' => '7 Hari',
                'status' => 'published',
                'published_at' => '2026-11-05 08:00:00',
            ],
            [
                'slug' => 'mengelola-keuangan-rumah-tangga-islami',
                'title' => 'Mengelola Keuangan Rumah Tangga Islami',
                'category' => 'Keluarga',
                'read_time' => 7,
                'summary' => 'Panduan mencatat pemasukan, mengatur pengeluaran, dan berinfaq secara islami. Penulis: Umar Farouq Sulaiman.',
                'content' => "Mengelola Keuangan Rumah Tangga Islami membantu keluarga menyusun anggaran, tabungan, dan infaq dengan prinsip syariah.\n\nPenulis: Umar Farouq Sulaiman.\n\nKetentuan sewa: durasi sewa {durasi}. Tidak diperkenankan memperbanyak isi.",
                'author_id' => $adminId,
                'harga_sewa' => 10000,
                'durasi_sewa' => '7 Hari',
                'status' => 'published',
                'published_at' => '2026-11-03 08:00:00',
            ],
            [
                'slug' => 'kumpulan-doa-harian-keluarga',
                'title' => 'Kumpulan Doa Harian Keluarga',
                'category' => 'Keluarga',
                'read_time' => 4,
                'summary' => 'Doa-doa harian untuk keluarga, dilengkapi terjemah dan tuntunan singkat. Penulis: Tim Penyusun Doa.',
                'content' => "Kumpulan Doa Harian Keluarga memuat doa pagi, petang, sebelum tidur, makan, dan momen keluarga dengan tulisan Arab & terjemah.\n\nPenulis: Tim Penyusun Doa.\n\nKetentuan sewa: koleksi gratis/dapat disewa {durasi}. Jaga kondisi buku.",
                'author_id' => $adminId,
                'harga_sewa' => 0,
                'durasi_sewa' => '7 Hari',
                'status' => 'published',
                'published_at' => '2026-11-01 08:00:00',
            ],
            [
                'slug' => 'sedekah-dan-amal-jariyah-keluarga',
                'title' => 'Sedekah & Amal Jariyah Keluarga',
                'category' => 'Komunitas',
                'read_time' => 6,
                'summary' => 'Ide sedekah, infaq, dan amal jariyah keluarga yang berkelanjutan. Penulis: Ustaz Yusuf Hamzah.',
                'content' => "Sedekah & Amal Jariyah Keluarga memberi ide praktis berbagi dan membangun kebaikan berkelanjutan di lingkungan.\n\nPenulis: Ustaz Yusuf Hamzah.\n\nKetentuan sewa: koleksi dapat disewa {durasi}. Kembalikan tepat waktu.",
                'author_id' => $adminId,
                'harga_sewa' => 5000,
                'durasi_sewa' => '7 Hari',
                'status' => 'published',
                'published_at' => '2026-10-28 08:00:00',
            ],
        ];
    }
}
