<?php

namespace Database\Seeders;

use App\Models\Article;
use App\Models\Assessment;
use App\Models\AssessmentAnswer;
use App\Models\AssessmentDimension;
use App\Models\AssessmentQuestion;
use App\Models\Event;
use App\Models\EventRegistration;
use App\Models\Journal;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the initial data for Komunitas Muslimah Sakinah Jambi.
     */
    public function run(): void
    {
        $admin = $this->seedUsers();
        $events = $this->seedEvents();
        $this->seedRegistrations($events);
        $this->seedArticles($admin);
        $questionIds = $this->seedAssessmentStructure();
        $participants = User::where('role', 'peserta')->orderBy('id')->get();
        $this->seedAssessments($participants, $questionIds);
        $this->seedJournals();
        $this->seedSettings();
    }

    private function seedUsers(): User
    {
        $admin = User::create([
            'name' => 'Nadia Sakinah',
            'email' => 'admin@growspace.test',
            'password' => Hash::make('password'),
            'email_verified_at' => now(),
            'role' => 'admin',
            'phone' => '081280001111',
            'district' => 'Telanaipura',
            'growth_goal' => 'Menemani komunitas Muslimah Jambi bertumbuh bersama.',
            'is_active' => true,
        ]);

        $members = [
            [
                'name' => 'Sakinah Ramadhani',
                'email' => 'peserta@growspace.test',
                'phone' => '081233456789',
                'district' => 'Telanaipura',
                'growth_goal' => 'Ingin rumah yang lebih tenang dan konsisten dalam ibadah bersama keluarga.',
                'is_active' => true,
            ],
            [
                'name' => 'Aisyah Putri',
                'email' => 'aisyah.putri@email.com',
                'phone' => '081267891234',
                'district' => 'Jambi Timur',
                'growth_goal' => 'Belajar mengasuh anak dengan sabar dan tanpa tergesa.',
                'is_active' => true,
            ],
            [
                'name' => 'Nurul Hikmah',
                'email' => 'nurul.hikmah@email.com',
                'phone' => '082178456321',
                'district' => 'Danau Sipin',
                'growth_goal' => 'Menambah ilmu lewat kajian rutin dan amalan kecil sehari-hari.',
                'is_active' => true,
            ],
            [
                'name' => 'Fatimah Zahra',
                'email' => 'fatimah.zahra@email.com',
                'phone' => '081345678901',
                'district' => 'Paal Merah',
                'growth_goal' => 'Ingin lebih berani berbagi cerita dan menguatkan tetangga sekitar.',
                'is_active' => true,
            ],
            [
                'name' => 'Maryam Aulia',
                'email' => 'maryam.aulia@email.com',
                'phone' => '085267890123',
                'district' => 'Jambi Selatan',
                'growth_goal' => 'Memperbaiki bacaan Al-Quran dan menjaga ketenangan hati.',
                'is_active' => true,
            ],
            [
                'name' => 'Khadijah Sari',
                'email' => 'khadijah.sari@email.com',
                'phone' => '081278901234',
                'district' => 'Alam Barajo',
                'growth_goal' => 'Sedang memulihkan rutinitas keluarga setelah masa sibuk.',
                'is_active' => false,
            ],
            [
                'name' => 'Zainab Rahma',
                'email' => 'zainab.rahma@email.com',
                'phone' => '082345678912',
                'district' => 'Telanaipura',
                'growth_goal' => 'Belajar literasi dan membangun kebiasaan baca di rumah.',
                'is_active' => true,
            ],
            [
                'name' => 'Halimah Yusuf',
                'email' => 'halimah.yusuf@email.com',
                'phone' => '081356789012',
                'district' => 'Muara Bulian',
                'growth_goal' => 'Mengikuti ukhuwah antar keluarga di luar Kota Jambi.',
                'is_active' => true,
            ],
        ];

        foreach ($members as $member) {
            User::create([
                ...$member,
                'password' => Hash::make('password'),
                'email_verified_at' => now(),
                'role' => 'peserta',
            ]);
        }

        return $admin;
    }

    /**
     * @return array<string, Event>
     */
    private function seedEvents(): array
    {
        $eventData = [
            [
                'slug' => 'kajian-sakinah-akhir-pekan',
                'title' => 'Kajian Sakinah Akhir Pekan',
                'category' => 'Kajian',
                'event_date' => '2026-12-12',
                'start_time' => '15:30:00',
                'end_time' => '17:00:00',
                'location' => 'Aula GrowSpace, Jl. Jend. Sudirman No. 45, Jambi',
                'speaker' => 'Ustazah Hanniyah Rahma, S.Ag',
                'quota' => 60,
                'status' => 'upcoming',
                'summary' => 'Merawat sakinah dalam keluarga lewat diskusi hangat, refleksi bersama, dan praktik sederhana yang bisa dibawa pulang.',
                'description' => 'Kajian ini mengangkat tema sakinah sebagai sesuatu yang dirawat, bukan sekadar diharapkan. Peserta akan berdiskusi dalam kelompok kecil dan pulang dengan satu langkah konkret yang bisa diamalkan minggu ini.',
            ],
            [
                'slug' => 'workshop-kalligrafi-islami',
                'title' => 'Workshop Kalligrafi Islami',
                'category' => 'Workshop',
                'event_date' => '2026-12-20',
                'start_time' => '09:00:00',
                'end_time' => '12:00:00',
                'location' => 'Studio Seni Jambi, Jl. Dr. Sutomo No. 12, Jambi',
                'speaker' => 'Ustaz Farhan Al-Hafidz',
                'quota' => 30,
                'status' => 'upcoming',
                'summary' => 'Belajar dasar kalligrafi Arab sambil menikmati sesi teh dan obrolan inspiratif bersama sesama pecinta seni.',
                'description' => 'Workshop memperkenalkan dasar-dasar kalligrafi Arab mulai dari huruf, proporsi, lalu merangkai satu kalimat pendek. Semua peralatan disediakan.',
            ],
            [
                'slug' => 'gathering-keluarga-muslimah',
                'title' => 'Gathering Keluarga Muslimah',
                'category' => 'Komunitas',
                'event_date' => '2027-01-09',
                'start_time' => '08:30:00',
                'end_time' => '11:30:00',
                'location' => 'Taman Kampus, Jl. Jambi – Muara Bulian, Jambi',
                'speaker' => 'Tim Komunitas GrowSpace',
                'quota' => 100,
                'status' => 'upcoming',
                'summary' => 'Pertemuan hangat untuk saling mengenal, berbagi cerita, dan memperkuat ukhuwah antarkeluarga Muslimah Jambi.',
                'description' => 'Gathering awal tahun menjadi titik temu bagi keluarga yang selama ini saling mengikuti kabar dari jauh. Kita akan memulai pagi dengan sarapan bersama, lalu berpindah ke sesi perkenalan dan cerita keluarga.',
            ],
            [
                'slug' => 'kelas-parenting-sakinah',
                'title' => 'Kelas Parenting Sakinah',
                'category' => 'Parenting',
                'event_date' => '2027-01-23',
                'start_time' => '14:00:00',
                'end_time' => '16:30:00',
                'location' => 'Aula Rw 05, Jl. Telanaipura, Jambi',
                'speaker' => 'Ummu Aisyah Rahmania, M.Pd',
                'quota' => 40,
                'status' => 'upcoming',
                'summary' => 'Diskusi praktis tentang membesarkan anak dengan kasih, batas yang jelas, dan teladan yang konsisten di rumah.',
                'description' => 'Kelas ini fokus pada keseharian orang tua: merespons tantrum, membangun rutinitas ibadah kecil, dan menjaga komunikasi tetap hangat meski hari sedang sibuk.',
            ],
            [
                'slug' => 'kopdar-ukhuwah-jambi',
                'title' => 'Kopdar Ukhuwah Jambi',
                'category' => 'Komunitas',
                'event_date' => '2026-09-20',
                'start_time' => '09:00:00',
                'end_time' => '11:00:00',
                'location' => 'Kedai Kopi Sakinah, Jl. Telanaipura, Jambi',
                'speaker' => 'Tim Komunitas GrowSpace',
                'quota' => 40,
                'status' => 'completed',
                'summary' => 'Pertemuan pagi yang sederhana untuk berkenalan dan saling menguatkan antar Keluarga Muslimah Jambi.',
                'description' => 'Kopdar ini menjadi ruang berkenalan bagi keluarga yang baru bergabung. Obrolan berjalan santai dari perkiraan menu sarapan sampai cerita tentang rutinitas keluarga.',
            ],
            [
                'slug' => 'kajian-tarawih-keluarga',
                'title' => 'Kajian Tarawih Keluarga',
                'category' => 'Kajian',
                'event_date' => '2026-10-18',
                'start_time' => '19:30:00',
                'end_time' => '21:00:00',
                'location' => 'Musholla Al-Hikmah, Jl. Gatot Subroto, Jambi',
                'speaker' => 'Ustazah Maryam Aulia',
                'quota' => 60,
                'status' => 'completed',
                'summary' => 'Malam kajian keluarga tentang kebiasaan kecil yang membuat ibadah tarawih terasa lebih dekat.',
                'description' => 'Kajian malam ini membahas bagaimana melibatkan seluruh anggota keluarga dalam ibadah tanpa membuatnya terasa berat. Peserta berbagi pengalaman tentang rutinitas anak dan cara menjaga kekhusyukan.',
            ],
        ];

        $events = [];

        foreach ($eventData as $data) {
            $events[$data['slug']] = Event::create($data);
        }

        return $events;
    }

    /**
     * @param  array<string, Event>  $events
     */
    private function seedRegistrations(array $events): void
    {
        $registrations = [
            ['kajian-sakinah-akhir-pekan', 0, 'registered', '2026-11-20', 'GS-2612-018'],
            ['kajian-sakinah-akhir-pekan', 1, 'registered', '2026-11-21', 'GS-2612-019'],
            ['kajian-sakinah-akhir-pekan', 6, 'registered', '2026-11-22', 'GS-2612-020'],
            ['workshop-kalligrafi-islami', 2, 'registered', '2026-11-21', 'GS-2620-041'],
            ['workshop-kalligrafi-islami', 3, 'registered', '2026-11-23', 'GS-2620-042'],
            ['workshop-kalligrafi-islami', 4, 'cancelled', '2026-11-24', 'GS-2620-043'],
            ['gathering-keluarga-muslimah', 4, 'registered', '2026-11-24', 'GS-2701-060'],
            ['gathering-keluarga-muslimah', 7, 'registered', '2026-11-25', 'GS-2701-061'],
            ['kelas-parenting-sakinah', 1, 'registered', '2026-11-26', 'GS-2723-011'],
            ['kelas-parenting-sakinah', 5, 'registered', '2026-11-26', 'GS-2723-012'],
            ['kopdar-ukhuwah-jambi', 0, 'attended', '2026-09-12', 'GS-2620-033'],
            ['kopdar-ukhuwah-jambi', 3, 'attended', '2026-09-13', 'GS-2620-034'],
            ['kajian-tarawih-keluarga', 2, 'attended', '2026-10-10', 'GS-2618-112'],
            ['kajian-tarawih-keluarga', 7, 'attended', '2026-10-14', 'GS-2618-113'],
        ];

        $participants = User::where('role', 'peserta')->orderBy('id')->get();

        foreach ($registrations as [$slug, $memberIndex, $status, $registeredAt, $code]) {
            EventRegistration::create([
                'user_id' => $participants[$memberIndex]->id,
                'event_id' => $events[$slug]->id,
                'status' => $status,
                'notes' => "Kode pendaftaran {$code} · {$registeredAt}",
            ]);
        }
    }

    private function seedArticles(User $admin): void
    {
        $articles = [
            [
                'slug' => 'menanam-sakinah-di-rumah',
                'title' => 'Menanam Sakinah di Rumah',
                'category' => 'Keluarga',
                'read_time' => 6,
                'status' => 'published',
                'published_at' => '2026-11-12 08:00:00',
                'summary' => 'Ketenangan tidak selalu datang dari ruang yang sempurna, melainkan dari kebiasaan kecil yang dirawat bersama.',
                'content' => "Ada hari ketika rumah terasa bising meski semua orang sedang diam. Pikiran penuh pekerjaan, pesan masuk terus berdatangan, dan kita sampai lupa menyapa orang yang paling dekat.\n\nSakinah bukan berarti tidak pernah ada perselisihan. Ia adalah kemampuan untuk kembali lagi setelah lelah, untuk memilih suara yang lebih lembut, dan untuk menyadari bahwa orang di sebelah kita juga sedang berjuang.\n\nMulailah dengan satu kebiasaan. Bisa dengan menyapa lebih dulu saat pulang, menyiapkan teh untuk pasangan, atau membacakan satu ayat sebelum tidur.",
            ],
            [
                'slug' => 'adab-belajar-ilmu-untuk-keseharian',
                'title' => 'Adab Belajar Ilmu untuk Keseharian',
                'category' => 'Ilmu',
                'read_time' => 4,
                'status' => 'published',
                'published_at' => '2026-11-05 08:00:00',
                'summary' => 'Catatan sederhana tentang niat, konsistensi, dan cara menjaga ilmu tetap berguna di tengah kesibukan.',
                'content' => "Ilmu tidak selalu hadir dalam bentuk kajian panjang. Kadang ia datang dari obrolan singkat selepas shaf, dari pertanyaan anak yang tidak terduga, atau dari satu ayat yang dibaca berulang kali sampai menetap di hati.\n\nAdab pertama dalam belajar adalah jujur pada niat. Niat yang jujur membuat kita lebih sabar ketika proses terasa lambat.\n\nIlmu yang berguna adalah ilmu yang diamalkan. Ia turun dari catatan ke tindakan: dari hafalan ke sikap, dari teori ke cara memperlakukan orang di sekitar kita.",
            ],
            [
                'slug' => 'cerita-kecil-tentang-ukhuwah-di-jambi',
                'title' => 'Cerita Kecil tentang Ukhuwah di Jambi',
                'category' => 'Komunitas',
                'read_time' => 8,
                'status' => 'published',
                'published_at' => '2026-10-28 08:00:00',
                'summary' => 'Dari obrolan selepas kajian, sebuah lingkar kebersamaan tumbuh pelan-pelan dan saling menguatkan.',
                'content' => "Semua bermula dari lima kursi yang disusun di teras kecil. Kami tidak punya proposal, tidak punya panggung, dan tidak ada yang merasa paling tahu. Yang ada hanyalah teh hangat dan keinginan untuk tidak pulang terlalu cepat.\n\nMinggu demi minggu, kursi itu bertambah. Ada ibu yang datang membawa anak, ada remaja yang mulai bertanya, ada pula yang hanya duduk dulu sambil mendengarkan.\n\nKami belajar bahwa ukhuwah bukan soal banyaknya acara. Ia soal kebersediaan untuk bertemu lagi, untuk saling mengingat, dan untuk memberi tempat bagi orang yang sedang lelah.",
            ],
            [
                'slug' => 'menemani-anak-belajar-sabar',
                'title' => 'Menemani Anak Belajar Sabar',
                'category' => 'Parenting',
                'read_time' => 5,
                'status' => 'published',
                'published_at' => '2026-10-18 08:00:00',
                'summary' => 'Kesabaran anak tidak muncul dari larangan, melainkan dari contoh yang melihat dan mendengarkannya lebih dulu.',
                'content' => "Anak tidak belajar sabar dari kata “harus sabar”. Ia belajar dari cara kita menahan napas sebelum menjawab, dari cara kita menunggu dia selesai bercerita, dan dari cara kita mengakui bahwa kita sendiri sedang belajar.\n\nKetika tantrum datang, ruang yang paling dibutuhkan sering bukan penjelasan panjang, melainkan kehadiran yang tenang. Duduk sedikit lebih rendah, sebutkan perasaannya, lalu beri waktu.\n\nOrang tua tidak perlu menjadi teladan sabar setiap saat. Yang lebih penting adalah kembali setelah marah, meminta maaf bila perlu, dan menunjukkan bahwa hubungan tidak putus hanya karena satu hari yang berat.",
            ],
            [
                'slug' => 'merawat-niat-di-tengah-sibuk',
                'title' => 'Merawat Niat di Tengah Sibuk',
                'category' => 'Spiritualitas',
                'read_time' => 5,
                'status' => 'draft',
                'published_at' => null,
                'summary' => 'Catatan kecil tentang kembali meluruskan niat ketika hari terasa penuh.',
                'content' => "Sibuk tidak selalu membuat niat hilang, tetapi sering membuatnya terlupa. Kita bisa sibuk sekali sampai lupa mengapa awalnya memulai.\n\nBerhenti sejenak, tarik napas, dan ulangi niatnya dengan kalimat sederhana. Kegiatan tetap berjalan, tetapi hati punya tempat untuk kembali.",
            ],
            [
                'slug' => 'daftar-kecil-untuk-rumah-tenang',
                'title' => 'Daftar Kecil untuk Rumah Tenang',
                'category' => 'Keluarga',
                'read_time' => 4,
                'status' => 'draft',
                'published_at' => null,
                'summary' => 'Lima kebiasaan sederhana yang bisa dicoba keluarga tanpa harus mengubah semuanya.',
                'content' => "Rumah tenang tidak selalu dimulai dari perubahan besar. Ia bisa dimulai dari menyapa lebih dulu dan meletakkan ponsel saat makan bersama.\n\nPilih satu dari daftar kecil ini, jalani seminggu, lalu lihat mana yang paling berbekas di keluargamu.",
            ],
        ];

        foreach ($articles as $data) {
            $rentalSettings = [
                'menanam-sakinah-di-rumah' => [15000, '14 Hari'],
                'adab-belajar-ilmu-untuk-keseharian' => [10000, '7 Hari'],
                'cerita-kecil-tentang-ukhuwah-di-jambi' => [0, '7 Hari'],
                'menemani-anak-belajar-sabar' => [12000, '7 Hari'],
                'merawat-niat-di-tengah-sibuk' => [10000, '7 Hari'],
                'daftar-kecil-untuk-rumah-tenang' => [0, '7 Hari'],
            ];
            [$hargaSewa, $durasiSewa] = $rentalSettings[$data['slug']] ?? [10000, '7 Hari'];

            Article::create([
                ...$data,
                'author_id' => $admin->id,
                'harga_sewa' => $hargaSewa,
                'durasi_sewa' => $durasiSewa,
            ]);
        }
    }

    /**
     * @return array<string, array<int, int>>
     */
    private function seedAssessmentStructure(): array
    {
        $dimensions = [
            [
                'key' => 'ketenangan-ibadah',
                'name' => 'Ketenangan Ibadah',
                'description' => 'Menjaga kehadiran hati dalam ibadah di tengah kesibukan.',
                'icon' => 'sparkles',
                'questions' => [
                    'Saya merasa lebih tenang setelah menyelesaikan shalat.',
                    'Saya menyediakan waktu untuk dzikir atau tilawah meski hari sedang sibuk.',
                    'Saya bisa kembali menjaga ibadah setelah merasa lelah.',
                ],
            ],
            [
                'key' => 'harmoni-keluarga',
                'name' => 'Harmoni Keluarga',
                'description' => 'Merawat komunikasi dan kehangatan di rumah.',
                'icon' => 'heart',
                'questions' => [
                    'Saya menyapa pasangan atau anak dengan lembut ketika pulang.',
                    'Saya mendengarkan sebelum memberi nasihat saat ada perbedaan pendapat.',
                    'Saya sempat mengungkapkan rasa syukur kepada keluarga dalam seminggu ini.',
                ],
            ],
            [
                'key' => 'pengembangan-ilmu',
                'name' => 'Pengembangan Ilmu',
                'description' => 'Menjadikan belajar sebagai kebiasaan, bukan proyek sesaat.',
                'icon' => 'book-open',
                'questions' => [
                    'Saya meluangkan waktu membaca atau mengikuti kajian dalam seminggu ini.',
                    'Saya mencatat satu hal baru yang bisa saya amalkan dari ilmu yang didapat.',
                    'Saya berani bertanya ketika ada yang belum saya pahami.',
                ],
            ],
            [
                'key' => 'kepedulian-sosial',
                'name' => 'Kepedulian Sosial',
                'description' => 'Menyambung ukhuwah dan memberi perhatian ke sekitar.',
                'icon' => 'users',
                'questions' => [
                    'Saya menghubungi teman atau tetangga yang sedang membutuhkan.',
                    'Saya ikut berkontribusi dalam kegiatan komunitas di Jambi.',
                    'Saya berusaha membuat orang di sekitar merasa diterima.',
                ],
            ],
        ];

        $questionIds = [];
        $dimensionOrder = 0;

        foreach ($dimensions as $dimension) {
            $record = AssessmentDimension::create([
                'key' => $dimension['key'],
                'name' => $dimension['name'],
                'description' => $dimension['description'],
                'icon' => $dimension['icon'],
                'sort_order' => $dimensionOrder++,
            ]);

            foreach ($dimension['questions'] as $questionOrder => $question) {
                $questionIds[$dimension['key']][] = AssessmentQuestion::create([
                    'dimension_id' => $record->id,
                    'question' => $question,
                    'sort_order' => $questionOrder,
                ])->id;
            }
        }

        return $questionIds;
    }

    /**
     * @param  Collection<int, User>  $participants
     * @param  array<string, array<int, int>>  $questionIds
     */
    private function seedAssessments($participants, array $questionIds): void
    {
        $dimensions = array_keys($questionIds);
        $monthlyScores = [
            [10, 9, 8, 9],
            [11, 10, 9, 10],
            [12, 11, 10, 11],
        ];
        $submittedAt = [
            '2026-09-30 09:00:00',
            '2026-10-31 09:00:00',
            '2026-11-28 09:00:00',
        ];
        $reflectionNotes = [
            'Awal mula muhasabah, masih belajar konsisten.',
            'Rutinitas tilawah mulai terasa lebih mudah.',
            'Lebih banyak obrolan hangat dengan keluarga dan tetangga.',
        ];

        foreach ($participants as $participantIndex => $participant) {
            foreach ($monthlyScores as $monthIndex => $baseScores) {
                $dimensionScores = [];
                $answers = [];
                $totalScore = 0;

                foreach ($dimensions as $dimensionIndex => $dimensionKey) {
                    $offset = ($participantIndex + $monthIndex) % 3 - 1;
                    $target = max(3, min(15, $baseScores[$dimensionIndex] + $offset));
                    $first = intdiv($target, 3);
                    $second = intdiv($target, 3);
                    $third = $target - $first - $second;
                    $scores = $participantIndex % 2 === 0
                        ? [$first, $second, $third]
                        : [$third, $first, $second];

                    $dimensionScores[$dimensionKey] = $target;
                    $totalScore += $target;

                    foreach ($questionIds[$dimensionKey] as $questionIndex => $questionId) {
                        $answers[] = [
                            'question_id' => $questionId,
                            'score' => $scores[$questionIndex],
                        ];
                    }
                }

                $assessment = Assessment::create([
                    'user_id' => $participant->id,
                    'total_score' => $totalScore,
                    'dimension_scores' => $dimensionScores,
                    'reflection_note' => $participant->email === 'peserta@growspace.test'
                        ? $reflectionNotes[$monthIndex]
                        : null,
                    'submitted_at' => $submittedAt[$monthIndex],
                ]);

                foreach ($answers as $answer) {
                    AssessmentAnswer::create([
                        ...$answer,
                        'assessment_id' => $assessment->id,
                    ]);
                }
            }
        }
    }

    private function seedJournals(): void
    {
        $participant = User::where('email', 'peserta@growspace.test')->firstOrFail();

        $entries = [
            [
                'title' => 'Belajar sabar di dapur',
                'date' => '2026-11-24',
                'mood' => 'Teduh',
                'topic' => 'Harmoni Keluarga',
                'content' => 'Hari ini saya hampir terburu-buru saat anak menumpahkan air di meja. Saya berhenti sejenak, menarik napas, lalu memilih untuk tertawa bersama dia. Ternyata ketenangan tidak selalu datang setelah semuanya rapi.',
            ],
            [
                'title' => 'Satu ayat sebelum tidur',
                'date' => '2026-11-18',
                'mood' => 'Bersyukur',
                'topic' => 'Ketenangan Ibadah',
                'content' => 'Saya mulai lagi membaca satu ayat sebelum tidur setelah beberapa minggu terlewat. Tidak banyak, tapi malam terasa lebih pelan. Saya ingin menjaga ini bukan karena target.',
            ],
            [
                'title' => 'Obrolan dengan tetangga',
                'date' => '2026-11-09',
                'mood' => 'Terharu',
                'topic' => 'Kepedulian Sosial',
                'content' => 'Ibu sebelah rumah bercerita tentang anaknya yang baru masuk sekolah. Saya hanya duduk dan mendengarkan, tapi beliau bilang obrolan itu berarti baginya. Hari ini saya belajar bahwa kehadiran yang tidak tergesa sudah cukup menjadi amal.',
            ],
            [
                'title' => 'Kajian yang tidak saya sangka',
                'date' => '2026-11-02',
                'mood' => 'Terinspirasi',
                'topic' => 'Pengembangan Ilmu',
                'content' => 'Saya datang ke kajian dengan kepala penuh pekerjaan, pulang dengan catatan kecil tentang niat. Ternyata ilmu tidak harus datang dalam bentuk besar. Satu kalimat yang tepat bisa menemani saya seminggu penuh.',
            ],
        ];

        foreach ($entries as $entry) {
            Journal::create([
                'user_id' => $participant->id,
                'title' => $entry['title'],
                'mood' => $entry['mood'],
                'topic' => $entry['topic'],
                'content' => $entry['content'],
                'entry_date' => $entry['date'],
            ]);
        }
    }

    private function seedSettings(): void
    {
        foreach (Setting::DEFAULTS as $key => $value) {
            Setting::create([
                'key' => $key,
                'value' => $value,
            ]);
        }
    }
}
