import type {
    CaseRubricRow,
    CourseGoalOption,
    CourseMentor,
    CourseScheduleSlot,
    GoalLevelProgress,
    Level2CaseSet,
    QuizQuestion,
} from "./interfaces";

export const COURSE_GOALS: CourseGoalOption[] = [
    { id: "problem-solving", title: "Problem Solving", category: "Soft skill" },
    { id: "komunikasi", title: "Communication", category: "Soft skill" },
    { id: "time-management", title: "Time Management", category: "Soft skill" },
    { id: "teamwork", title: "Teamwork", category: "Soft skill" },
    { id: "critical-thinking", title: "Critical Thinking", category: "Soft skill" },
    { id: "creative-thinking", title: "Creative Thinking", category: "Soft skill" },
];

export const INITIAL_GOAL_PROGRESS: Record<string, GoalLevelProgress> = {
    "problem-solving": { level1: "active", level2: "locked", level3: "locked" },
    komunikasi: { level1: "active", level2: "locked", level3: "locked" },
    "time-management": { level1: "active", level2: "locked", level3: "locked" },
    teamwork: { level1: "active", level2: "locked", level3: "locked" },
    "critical-thinking": { level1: "active", level2: "locked", level3: "locked" },
    "creative-thinking": { level1: "active", level2: "locked", level3: "locked" },
};

export const LEVEL_METADATA = [
    {
        level: 1 as const,
        key: "level1" as const,
        title: "Level 1",
        subtitle: "Konseptual",
        description: "Tes pemahaman konsep dan indikator perilaku.",
        href: "/team/course/level-1",
    },
    {
        level: 2 as const,
        key: "level2" as const,
        title: "Level 2",
        subtitle: "Studi kasus kompleks",
        description: "Menerapkan konsep pada kasus nyata dan evaluasi tertulis.",
        href: "/team/course/level-2",
    },
    {
        level: 3 as const,
        key: "level3" as const,
        title: "Level 3",
        subtitle: "Wawancara offline",
        description: "Wawancara oleh mentor di luar platform.",
        href: "/team/course/level-3",
    },
];

export const LEVEL1_QUIZ_BY_GOAL: Record<string, QuizQuestion[]> = {
    "problem-solving": [
        {
            id: "L1-PS-01",
            number: 1,
            question: "Dalam proses pemecahan masalah, langkah yang sebaiknya dilakukan sebelum memilih solusi adalah ...",
            options: [
                { id: "A", label: "Menerapkan solusi yang pernah berhasil pada masalah sebelumnya." },
                { id: "B", label: "Meminta seluruh anggota tim mengusulkan solusi masing-masing." },
                { id: "C", label: "Merumuskan masalah dan menelusuri penyebabnya." },
                { id: "D", label: "Menetapkan tenggat penyelesaian." },
            ],
            correctOptionId: "C",
        },
        {
            id: "L1-PS-02",
            number: 2,
            question: "Manakah pernyataan yang paling tepat tentang penyebab utama (akar penyebab) suatu masalah?",
            options: [
                { id: "A", label: "Faktor mendasar yang jika ditangani dapat mencegah masalah muncul kembali." },
                { id: "B", label: "Gejala pertama yang terlihat oleh pengguna." },
                { id: "C", label: "Pihak yang pertama kali melaporkan masalah." },
                { id: "D", label: "Dampak terbesar yang ditimbulkan masalah." },
            ],
            correctOptionId: "A",
        },
        {
            id: "L1-PS-03",
            number: 3,
            question: "Mengapa beberapa alternatif solusi perlu dievaluasi sebelum salah satunya dipilih?",
            options: [
                { id: "A", label: "Agar seluruh alternatif dapat dijalankan secara bersamaan." },
                { id: "B", label: "Agar keputusan dapat ditunda sampai semua pihak sepakat." },
                { id: "C", label: "Agar solusi tercepat selalu menjadi pilihan." },
                { id: "D", label: "Agar solusi yang dipilih sesuai dengan kondisi, sumber daya, dan konsekuensinya." },
            ],
            correctOptionId: "D",
        },
    ],
    komunikasi: [
        {
            id: "L1-COM-01",
            number: 1,
            question: "Meminta klarifikasi merupakan perilaku komunikasi yang tepat ketika ...",
            options: [
                { id: "A", label: "Informasi yang diterima belum jelas atau dapat ditafsirkan lebih dari satu cara." },
                { id: "B", label: "Pendapat penerima berbeda dari pemberi informasi." },
                { id: "C", label: "Pemberi informasi belum selesai berbicara." },
                { id: "D", label: "Tugas yang diberikan terlihat mudah." },
            ],
            correctOptionId: "A",
        },
        {
            id: "L1-COM-02",
            number: 2,
            question: "Ciri umpan balik yang konstruktif adalah ...",
            options: [
                { id: "A", label: "Disampaikan secara umum agar tidak menyinggung." },
                { id: "B", label: "Berfokus pada kepribadian penerima agar ia menyadari kekurangannya." },
                { id: "C", label: "Ditunda sampai penilaian akhir agar semua kekurangan disampaikan sekaligus." },
                { id: "D", label: "Spesifik, berfokus pada pekerjaan atau perilaku, dan disertai arah perbaikan." },
            ],
            correctOptionId: "D",
        },
        {
            id: "L1-COM-03",
            number: 3,
            question: "Menyesuaikan penyampaian informasi dengan penerima berarti ...",
            options: [
                { id: "A", label: "Menyampaikan seluruh informasi dengan rincian yang sama kepada semua orang." },
                { id: "B", label: "Memilih isi, bahasa, dan kedalaman informasi sesuai kebutuhan dan latar belakang penerima." },
                { id: "C", label: "Menyingkat informasi sebanyak mungkin agar cepat selesai." },
                { id: "D", label: "Memakai istilah teknis agar terkesan menguasai materi." },
            ],
            correctOptionId: "B",
        },
    ],
    "time-management": [
        {
            id: "L1-TM-01",
            number: 1,
            question: "Manakah yang paling tepat menggambarkan penentuan prioritas pekerjaan?",
            options: [
                { id: "A", label: "Mengerjakan tugas yang paling mudah terlebih dahulu." },
                { id: "B", label: "Mengerjakan tugas sesuai urutan diterimanya." },
                { id: "C", label: "Mengurutkan pekerjaan berdasarkan tingkat kepentingan, tenggat, dan dampak keterlambatannya." },
                { id: "D", label: "Mengerjakan tugas yang paling disukai." },
            ],
            correctOptionId: "C",
        },
        {
            id: "L1-TM-02",
            number: 2,
            question: "Jadwal kerja yang realistis disusun dengan ...",
            options: [
                { id: "A", label: "Memperkirakan durasi tiap tahap berdasarkan beban kerja dan komitmen lain yang sudah ada." },
                { id: "B", label: "Menetapkan seluruh tugas selesai tepat pada hari tenggat." },
                { id: "C", label: "Memakai durasi tercepat yang pernah dicapai untuk semua tugas." },
                { id: "D", label: "Mengikuti tenggat yang diberikan tanpa memperhitungkan beban lain." },
            ],
            correctOptionId: "A",
        },
        {
            id: "L1-TM-03",
            number: 3,
            question: "Pemantauan jadwal kerja bertujuan untuk ...",
            options: [
                { id: "A", label: "Memastikan jadwal awal tidak pernah diubah." },
                { id: "B", label: "Mencatat kesalahan anggota tim." },
                { id: "C", label: "Menambah jumlah tugas setiap kali ada waktu luang." },
                { id: "D", label: "Membandingkan kemajuan dengan rencana agar penyimpangan dapat disesuaikan lebih awal." },
            ],
            correctOptionId: "D",
        },
    ],
    teamwork: [
        {
            id: "L1-TW-01",
            number: 1,
            question: "Pembagian peran dan tanggung jawab dalam tim berguna terutama untuk ...",
            options: [
                { id: "A", label: "Memastikan semua anggota mengerjakan bagian yang sama." },
                { id: "B", label: "Memperjelas siapa mengerjakan apa sehingga pekerjaan tidak tumpang tindih atau terlewat." },
                { id: "C", label: "Mengurangi kebutuhan komunikasi antaranggota." },
                { id: "D", label: "Membuat satu anggota memegang keputusan atas seluruh pekerjaan." },
            ],
            correctOptionId: "B",
        },
        {
            id: "L1-TW-02",
            number: 2,
            question: "Perbedaan pendapat dalam tim sebaiknya dipandang sebagai ...",
            options: [
                { id: "A", label: "Tanda bahwa tim tidak kompak dan harus segera dihentikan." },
                { id: "B", label: "Hal yang diselesaikan dengan mengikuti pendapat anggota paling senior." },
                { id: "C", label: "Bahan pertimbangan yang dapat memperkaya keputusan bila alasan setiap pihak dibahas." },
                { id: "D", label: "Hal yang sebaiknya dihindari agar suasana tetap baik." },
            ],
            correctOptionId: "C",
        },
        {
            id: "L1-TW-03",
            number: 3,
            question: "Berbagi informasi yang baik dalam tim berarti menyampaikan informasi ...",
            options: [
                { id: "A", label: "Hanya kepada ketua tim." },
                { id: "B", label: "Hanya ketika diminta." },
                { id: "C", label: "Setelah seluruh pekerjaan selesai." },
                { id: "D", label: "Yang relevan kepada anggota yang membutuhkannya pada waktu yang tepat." },
            ],
            correctOptionId: "D",
        },
    ],
    "critical-thinking": [
        {
            id: "L1-CT-01",
            number: 1,
            question: "Dalam mengevaluasi informasi, relevansi berarti ...",
            options: [
                { id: "A", label: "Seberapa banyak sumber yang mendukung informasi tersebut." },
                { id: "B", label: "Seberapa baru informasi tersebut dipublikasikan." },
                { id: "C", label: "Seberapa terkait informasi tersebut dengan pertanyaan atau keputusan yang sedang dibahas." },
                { id: "D", label: "Seberapa mudah informasi tersebut diperoleh." },
            ],
            correctOptionId: "C",
        },
        {
            id: "L1-CT-02",
            number: 2,
            question: "Argumen yang lemah dapat dikenali, antara lain, dari ...",
            options: [
                { id: "A", label: "Kesimpulan yang melampaui bukti yang tersedia." },
                { id: "B", label: "Penggunaan data berupa angka." },
                { id: "C", label: "Penyampaian oleh orang yang belum berpengalaman." },
                { id: "D", label: "Uraian yang singkat." },
            ],
            correctOptionId: "A",
        },
        {
            id: "L1-CT-03",
            number: 3,
            question: "Kesimpulan yang baik ditarik berdasarkan ...",
            options: [
                { id: "A", label: "Keyakinan pribadi yang telah lama dipegang." },
                { id: "B", label: "Pendapat yang paling banyak disetujui anggota." },
                { id: "C", label: "Contoh yang paling mudah diingat." },
                { id: "D", label: "Bukti yang memadai dan relevan, dengan mempertimbangkan keterbatasannya." },
            ],
            correctOptionId: "D",
        },
    ],
    "creative-thinking": [
        {
            id: "L1-CR-01",
            number: 1,
            question: "Menghasilkan beberapa alternatif gagasan sebelum menentukan pilihan bertujuan untuk ...",
            options: [
                { id: "A", label: "Memperluas kemungkinan pendekatan sehingga pilihan akhir tidak terbatas pada gagasan pertama." },
                { id: "B", label: "Menunda keputusan selama mungkin." },
                { id: "C", label: "Memastikan setiap anggota mendapat giliran." },
                { id: "D", label: "Mencari gagasan yang paling mudah dilaksanakan saja." },
            ],
            correctOptionId: "A",
        },
        {
            id: "L1-CR-02",
            number: 2,
            question: "Mengombinasikan gagasan berarti ...",
            options: [
                { id: "A", label: "Memilih gagasan yang paling banyak didukung." },
                { id: "B", label: "Menggabungkan unsur dari beberapa gagasan menjadi pendekatan baru." },
                { id: "C", label: "Menjalankan seluruh gagasan secara bergantian." },
                { id: "D", label: "Menyederhanakan gagasan hingga hanya satu unsur yang tersisa." },
            ],
            correctOptionId: "B",
        },
        {
            id: "L1-CR-03",
            number: 3,
            question: "Kelayakan suatu gagasan kreatif dinilai antara lain dengan mempertimbangkan ...",
            options: [
                { id: "A", label: "Seberapa berbeda gagasan itu dari yang sudah ada." },
                { id: "B", label: "Seberapa banyak anggota yang menyukainya." },
                { id: "C", label: "Kesesuaian gagasan dengan tujuan, sumber daya, waktu, dan kondisi pengguna." },
                { id: "D", label: "Seberapa cepat gagasan itu dapat dijelaskan." },
            ],
            correctOptionId: "C",
        },
    ],
};

export const LEVEL2_CASE_BY_GOAL: Record<string, Level2CaseSet> = {
    "problem-solving": {
        id: "L2-PS",
        title: "Hasil pencarian kosong setelah rilis fitur",
        scope: "Technology",
        scenario:
            "Tim Aixel merilis fitur pencarian materi pada platform pembelajaran internal. Dua hari setelah rilis, beberapa anggota melaporkan hasil pencarian sering kosong padahal materinya ada. Tim pengembang menduga indeks data belum diperbarui, sedangkan tim konten menduga kata kunci yang dipakai anggota berbeda dari judul materi. Perbaikan pada indeks dapat dilakukan hari ini, tetapi mengubah cara pencarian membutuhkan sekitar satu minggu. Fitur ini akan didemonstrasikan kepada mitra lusa.",
        questions: [
            "Informasi apa yang masih perlu dikumpulkan untuk memastikan penyebab masalah, dan mengapa informasi itu penting?",
            "Susun dua alternatif penanganan dan bandingkan kelebihan serta risikonya.",
            "Pilih satu penanganan yang dilakukan sebelum demonstrasi, jelaskan alasannya, dan sebutkan langkah jika pilihan itu tidak menyelesaikan masalah.",
        ],
    },
    komunikasi: {
        id: "L2-COM",
        title: "Berkas desain dinilai tidak jelas oleh pengembang",
        scope: "Design",
        scenario:
            "Anda anggota tim desain. Seorang pengembang mengeluh bahwa berkas desain halaman profil yang Anda serahkan tidak jelas sehingga halaman telah dikerjakan ulang dua kali. Menurut Anda, spesifikasi sudah tertulis di berkas, tetapi sebagian penjelasan hanya disampaikan lewat pesan singkat yang tidak semua pengembang baca. Ketua tim meminta Anda dan pengembang menyelesaikan masalah ini sebelum iterasi berikutnya tanpa menunjuk siapa yang bersalah.",
        questions: [
            "Bagaimana Anda membuka percakapan dengan pengembang? Berikan contoh kalimat pembukanya.",
            "Pertanyaan apa yang Anda ajukan untuk memahami hambatan pengembang, dan mengapa?",
            "Bagaimana Anda menyesuaikan cara menyerahkan desain berikutnya agar masalah tidak terulang?",
        ],
    },
    "time-management": {
        id: "L2-TM",
        title: "Tiga pekerjaan dan perubahan jadwal narasumber",
        scope: "Management",
        scenario:
            "Anda koordinator pelatihan internal Aixel bulan ini. Dalam dua minggu ke depan Anda harus menyiapkan materi pelatihan, menyusun laporan bulanan untuk mitra yang jatuh tempo pada hari Jumat minggu pertama, dan memastikan jadwal narasumber yang baru dapat dikonfirmasi menjelang kegiatan. Anda juga memiliki kegiatan lain di luar Aixel yang tidak dapat dipindahkan. Pada hari kelima, narasumber menyampaikan bahwa ia hanya dapat hadir dua hari lebih awal dari rencana.",
        questions: [
            "Urutkan ketiga pekerjaan tersebut dan jelaskan dasar penentuan prioritasnya.",
            "Susun garis besar jadwal dua minggu yang realistis, termasuk waktu cadangan.",
            "Bagaimana Anda menyesuaikan jadwal setelah perubahan waktu narasumber, dan apa yang perlu dikomunikasikan kepada siapa?",
        ],
    },
    teamwork: {
        id: "L2-TW",
        title: "Perbedaan pendekatan menjelang prototipe",
        scope: "Technology dan Design",
        scenario:
            "Dua pengembang dan satu desainer menyiapkan prototipe untuk rapat mitra yang tinggal tiga hari lagi. Pengembang A ingin memakai pustaka antarmuka siap pakai agar cepat selesai. Desainer ingin tampilan khusus yang sesuai identitas Aixel dan khawatir hasil siap pakai terlihat generik. Pengembang B belum menyampaikan pendapat dan jarang bicara dalam diskusi. Ketua tim baru dapat dihubungi besok.",
        questions: [
            "Bagaimana Anda membantu tim menyamakan pemahaman tentang kebutuhan bersama sebelum memilih pendekatan?",
            "Bagaimana Anda melibatkan Pengembang B dalam pengambilan keputusan?",
            "Usulkan pembagian peran dan cara koordinasi tiga hari ke depan.",
        ],
    },
    "critical-thinking": {
        id: "L2-CT",
        title: "Dua laporan tentang panjang materi pembelajaran",
        scope: "Management",
        scenario:
            "Tim manajemen menerima dua laporan tentang materi pembelajaran. Laporan pertama berupa survei terhadap 12 anggota yang aktif bulan ini, dan 80 persen menyatakan ingin materi diperpendek. Laporan kedua berupa catatan sistem dari 60 anggota selama tiga bulan, yang menunjukkan bahwa anggota yang menyelesaikan materi panjang memiliki skor rata-rata lebih tinggi. Seorang anggota menyimpulkan bahwa materi harus diperpendek karena sebagian besar anggota menginginkannya. Keputusan perlu diambil sebelum rapat pekan depan.",
        questions: [
            "Identifikasi kelemahan pada kesimpulan anggota tersebut.",
            "Informasi tambahan apa yang diperlukan sebelum keputusan diambil?",
            "Kesimpulan sementara apa yang masih dapat ditarik dari kedua laporan, dan bagaimana Anda menyampaikannya beserta batasannya?",
        ],
    },
    "creative-thinking": {
        id: "L2-CR",
        title: "Panduan pengenalan sistem bagi anggota baru",
        scope: "Design",
        scenario:
            "Anda ditugaskan merancang cara agar anggota baru Aixel memahami atribut dan alur sistem pada minggu pertama. Anggota baru sering melewati halaman panduan. Tidak ada anggaran khusus, waktu pembuatan satu minggu, dan tim hanya memiliki satu desainer. Beberapa usulan telah masuk, yaitu video panjang, daftar periksa interaktif, dan sesi tanya jawab daring bersama mentor.",
        questions: [
            "Kembangkan setidaknya tiga pendekatan yang berbeda, baik dari usulan di atas maupun gagasan baru Anda.",
            "Gabungkan unsur dari dua pendekatan menjadi satu rancangan dan jelaskan alur penggunaannya.",
            "Nilai kelayakan rancangan Anda terhadap keterbatasan waktu dan sumber daya, serta jelaskan cara mengujinya sebelum diterapkan luas.",
        ],
    },
};

export const LEVEL2_FAILED_RUBRIC: CaseRubricRow[] = [
    {
        id: "pemahaman-konsep",
        kriteria: "Pemahaman konsep",
        skor: "3/4",
        tingkat: "Benchmark",
        deskripsi: "Menyajikan konsep secara akurat",
    },
    {
        id: "ketepatan-penerapan",
        kriteria: "Ketepatan penerapan",
        skor: "2/4",
        tingkat: "Benchmark",
        deskripsi: "Langkah tidak sesuai kasus",
    },
    {
        id: "kejelasan-alasan",
        kriteria: "Kejelasan alasan",
        skor: "2/4",
        tingkat: "Benchmark",
        deskripsi: "Tidak memberi alasan",
    },
    {
        id: "refleksi-tindak-lanjut",
        kriteria: "Refleksi dan tindak lanjut",
        skor: "1/4",
        tingkat: "Benchmark",
        deskripsi: "Tidak mengusulkan tindak lanjut",
    },
];

export const LEVEL2_PASSED_RUBRIC: CaseRubricRow[] = [
    {
        id: "pemahaman-konsep",
        kriteria: "Pemahaman konsep",
        skor: "4/4",
        tingkat: "Capstone",
        deskripsi: "Mengaitkan konsep lintas situasi",
    },
    {
        id: "ketepatan-penerapan",
        kriteria: "Ketepatan penerapan",
        skor: "4/4",
        tingkat: "Capstone",
        deskripsi: "Langkah disesuaikan dengan konteks",
    },
    {
        id: "kejelasan-alasan",
        kriteria: "Kejelasan alasan",
        skor: "4/4",
        tingkat: "Capstone",
        deskripsi: "Alasan dan pertimbangan alternatif",
    },
    {
        id: "refleksi-tindak-lanjut",
        kriteria: "Refleksi dan tindak lanjut",
        skor: "4/4",
        tingkat: "Capstone",
        deskripsi: "Tindak lanjut & pelajaran untuk kasus lain",
    },
];

export const LEVEL3_SCHEDULE_SLOTS: CourseScheduleSlot[] = [
    { id: "slot-01", label: "Senin, 7 Des 2026, 09.30" },
    { id: "slot-02", label: "Selasa, 8 Des 2026, 13.00" },
    { id: "slot-03", label: "Rabu, 9 Des 2026, 10.00" },
];

export const LEVEL3_MENTORS: CourseMentor[] = [
    {
        id: "dimas-prakoso",
        name: "Dimas Prakoso",
        roleLabel: "Mentor Komunikasi",
        quotaLabel: "Kuota aktif 2/3",
    },
    {
        id: "rina-aditya",
        name: "Rina Aditya",
        roleLabel: "Mentor Komunikasi",
        quotaLabel: "Kuota aktif 0/3",
    },
];