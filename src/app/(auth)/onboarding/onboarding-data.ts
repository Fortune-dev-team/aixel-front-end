export type CompetencyKey =
    | "problemSolving"
    | "communication"
    | "timeManagement"
    | "teamwork"
    | "criticalThinking"
    | "creativeThinking";

export interface OnboardingProfile {
    fullName: string;
    role: string;
    bio: string;
}

export interface SelfRatings {
    problemSolving: number;
    communication: number;
    timeManagement: number;
    teamwork: number;
    criticalThinking: number;
    creativeThinking: number;
}

export interface AssessmentQuestion {
    id: string;
    aspect: CompetencyKey;
    question: string;
    options: {
        id: string;
        text: string;
        score: number; // Skala 1 - 100
    }[];
}

export const ROLE_OPTIONS = [
    "Frontend Developer",
    "Backend Developer",
    "Fullstack Developer",
    "UI/UX Designer",
    "Product Manager",
    "QA Engineer",
];

export const COMPETENCY_KEYS: CompetencyKey[] = [
    "problemSolving",
    "communication",
    "timeManagement",
    "teamwork",
    "criticalThinking",
    "creativeThinking",
];

export const COMPETENCY_LABELS: Record<CompetencyKey, string> = {
    problemSolving: "Problem Solving",
    communication: "Communication",
    timeManagement: "Time Management",
    teamwork: "Teamwork",
    criticalThinking: "Critical Thinking",
    creativeThinking: "Creative Thinking",
};

export const ASSESSMENT_QUESTIONS: AssessmentQuestion[] = [
    // ================= PROBLEM SOLVING =================
    {
        id: "ps-01",
        aspect: "problemSolving",
        question:
            "Tim lintas divisi sedang menyelesaikan proyek. Menjelang tenggat, beberapa pekerjaan belum selesai. Sebagian anggota menyatakan bahwa mereka masih menunggu hasil pekerjaan anggota lain. Tim perlu menentukan bagian mana yang perlu ditangani lebih dahulu agar keterlambatan tidak semakin meluas.\n\nApa tindakan yang paling tepat dilakukan?",
        options: [
            {
                id: "ps-01-a",
                text: "Meminta setiap anggota memperkirakan waktu yang dibutuhkan untuk menyelesaikan pekerjaannya.",
                score: 55,
            },
            {
                id: "ps-01-b",
                text: "Meninjau pekerjaan yang belum selesai dan mengidentifikasi hubungan ketergantungan antarpekerjaan.",
                score: 100,
            },
            {
                id: "ps-01-c",
                text: "Memusatkan perhatian pada pekerjaan dengan tenggat paling dekat.",
                score: 65,
            },
            {
                id: "ps-01-d",
                text: "Membagi ulang pekerjaan yang belum selesai kepada anggota yang masih memiliki waktu luang.",
                score: 35,
            },
        ],
    },
    {
        id: "ps-02",
        aspect: "problemSolving",
        question:
            "Jumlah data dalam laporan akhir berbeda dari jumlah pada dokumen sumber. Beberapa anggota mengolah data menggunakan dokumen yang diperbarui pada waktu berbeda. Tim belum mengetahui apakah perbedaan tersebut berasal dari pencatatan ganda, perubahan data, atau penggunaan versi dokumen yang berbeda.\n\nApa tindakan yang paling tepat untuk menelusuri penyebabnya?",
        options: [
            {
                id: "ps-02-a",
                text: "Meminta setiap anggota mengirimkan kembali hasil pengolahan datanya.",
                score: 50,
            },
            {
                id: "ps-02-b",
                text: "Menggunakan dokumen dengan tanggal pembaruan paling baru sebagai satu-satunya acuan.",
                score: 40,
            },
            {
                id: "ps-02-c",
                text: "Memeriksa bagian laporan yang memiliki selisih jumlah paling besar.",
                score: 70,
            },
            {
                id: "ps-02-d",
                text: "Menelusuri perubahan dan sumber data pada bagian yang berbeda untuk membandingkan bagaimana selisih tersebut muncul.",
                score: 100,
            },
        ],
    },
    {
        id: "ps-03",
        aspect: "problemSolving",
        question:
            "Tim harus mengumpulkan hasil proyek melalui platform bersama. Beberapa anggota tidak dapat mengakses dokumen karena pengaturan izin belum sesuai. Pengelola platform baru dapat memperbaikinya setelah tenggat. Aturan proyek memperbolehkan pengumpulan sementara melalui koordinator, dengan syarat dokumen akhir diperiksa dan riwayat perubahannya dapat ditelusuri.\n\nApa tindakan yang paling tepat dilakukan?",
        options: [
            {
                id: "ps-03-a",
                text: "Menggunakan prosedur pengumpulan sementara melalui koordinator, lalu memastikan satu dokumen akhir diperiksa sebelum dikirim.",
                score: 100,
            },
            {
                id: "ps-03-b",
                text: "Meminta setiap anggota mengirimkan salinan dokumen masing-masing agar tidak ada pekerjaan yang tertinggal.",
                score: 65,
            },
            {
                id: "ps-03-c",
                text: "Menunggu sampai akses platform diperbaiki agar seluruh anggota dapat mengumpulkan dokumen dengan cara yang sama.",
                score: 25,
            },
            {
                id: "ps-03-d",
                text: "Menggunakan platform lain yang dapat diakses seluruh anggota tanpa mengubah prosedur pengumpulan yang telah ditetapkan.",
                score: 45,
            },
        ],
    },

    // ================= COMMUNICATION =================
    {
        id: "com-01",
        aspect: "communication",
        question:
            "Dalam rapat, ketua proyek menjelaskan perubahan kebutuhan hasil akhir. Setelah rapat, beberapa anggota memahami bahwa perubahan hanya berlaku pada tampilan, sedangkan anggota lain menganggap isi laporan juga harus diubah. Pembagian tugas akan segera dilakukan.\n\nApa tindakan yang paling tepat untuk menghindari kesalahpahaman?",
        options: [
            {
                id: "com-01-a",
                text: "Mengirimkan ringkasan pemahaman pribadi kepada seluruh anggota agar mereka dapat memberikan tanggapan.",
                score: 55,
            },
            {
                id: "com-01-b",
                text: "Meminta anggota yang berbeda pemahaman untuk menyepakati salah satu penafsiran terlebih dahulu.",
                score: 45,
            },
            {
                id: "com-01-c",
                text: "Mengonfirmasi bagian arahan yang belum jelas kepada ketua proyek sebelum pembagian tugas dilakukan.",
                score: 100,
            },
            {
                id: "com-01-d",
                text: "Memulai pekerjaan berdasarkan pemahaman masing-masing, kemudian membandingkan hasilnya.",
                score: 25,
            },
        ],
    },
    {
        id: "com-02",
        aspect: "communication",
        question:
            "Anda meninjau hasil kerja rekan satu tim dan menemukan beberapa bagian yang belum sesuai dengan kesepakatan. Tenggat masih memungkinkan perbaikan. Rekan tersebut telah mengerjakan tugas cukup lama dan merasa hasilnya hampir siap digunakan.\n\nApa tindakan yang paling tepat untuk menyampaikan temuan tersebut?",
        options: [
            {
                id: "com-02-a",
                text: "Menyampaikan bahwa hasilnya belum sesuai, kemudian meminta rekan tersebut memeriksa kembali seluruh pekerjaannya.",
                score: 50,
            },
            {
                id: "com-02-b",
                text: "Menunjukkan bagian yang perlu diperbaiki, menjelaskan contoh ketidaksesuaiannya, dan menyampaikan dampaknya terhadap hasil kerja.",
                score: 100,
            },
            {
                id: "com-02-c",
                text: "Memperbaiki bagian yang bermasalah secara langsung agar hasil akhir dapat segera digunakan.",
                score: 40,
            },
            {
                id: "com-02-d",
                text: "Menyampaikan temuan kepada ketua tim agar ia menentukan cara perbaikan yang perlu dilakukan.",
                score: 55,
            },
        ],
    },
    {
        id: "com-03",
        aspect: "communication",
        question:
            "Anda diminta menjelaskan perkembangan proyek kepada anggota teknis dan pengurus. Anggota teknis membutuhkan rincian proses, sedangkan pengurus memerlukan gambaran kemajuan, risiko, dan keputusan yang perlu dibuat. Waktu presentasi terbatas.\n\nApa tindakan yang paling tepat agar informasi dapat dipahami kedua kelompok?",
        options: [
            {
                id: "com-03-a",
                text: "Menyampaikan seluruh rincian teknis terlebih dahulu agar semua peserta memperoleh informasi yang sama.",
                score: 40,
            },
            {
                id: "com-03-b",
                text: "Memusatkan presentasi pada kemajuan dan keputusan, kemudian membagikan dokumen teknis kepada seluruh peserta.",
                score: 70,
            },
            {
                id: "com-03-c",
                text: "Menyiapkan dua presentasi terpisah dengan isi dan waktu penyampaian yang sama.",
                score: 50,
            },
            {
                id: "com-03-d",
                text: "Menyampaikan ringkasan kemajuan, risiko, dan keputusan terlebih dahulu, lalu menjelaskan rincian teknis yang relevan sesuai kebutuhan peserta.",
                score: 100,
            },
        ],
    },

    // ================= TIME MANAGEMENT =================
    {
        id: "tm-01",
        aspect: "timeManagement",
        question:
            "Dalam minggu yang sama, Anda harus menyelesaikan laporan yang menjadi prasyarat pekerjaan anggota lain, memperbaiki materi presentasi untuk rapat pekan depan, dan menghadiri rapat koordinasi rutin. Keterlambatan laporan akan membuat dua anggota lain tidak dapat melanjutkan tugasnya.\n\nApa tindakan yang paling tepat untuk menentukan urutan pekerjaan?",
        options: [
            {
                id: "tm-01-a",
                text: "Menyelesaikan materi presentasi terlebih dahulu karena akan digunakan dalam rapat bersama pengurus.",
                score: 45,
            },
            {
                id: "tm-01-b",
                text: "Membagi waktu secara merata agar ketiga kegiatan tetap mendapatkan perhatian.",
                score: 60,
            },
            {
                id: "tm-01-c",
                text: "Mengerjakan laporan yang menjadi prasyarat pekerjaan anggota lain, sambil mengatur waktu untuk kebutuhan rapat dan presentasi.",
                score: 100,
            },
            {
                id: "tm-01-d",
                text: "Menyelesaikan tugas berdasarkan urutan waktu diterimanya setiap permintaan.",
                score: 35,
            },
        ],
    },
    {
        id: "tm-02",
        aspect: "timeManagement",
        question:
            "Anda menerima tugas baru dengan tenggat lima hari. Tugas serupa biasanya membutuhkan sekitar empat hari kerja. Pada minggu ini, Anda juga memiliki dua tanggung jawab rutin dan satu jadwal koordinasi. Pemberi tugas meminta perkiraan waktu penyelesaian agar pekerjaan anggota lain dapat direncanakan.\n\nApa tindakan yang paling tepat dilakukan?",
        options: [
            {
                id: "tm-02-a",
                text: "Menyampaikan bahwa tugas dapat selesai dalam lima hari karena tenggat tersebut sudah ditetapkan.",
                score: 40,
            },
            {
                id: "tm-02-b",
                text: "Meminta perpanjangan tenggat sebelum memperkirakan beban pekerjaan yang sudah dimiliki.",
                score: 50,
            },
            {
                id: "tm-02-c",
                text: "Menyelesaikan tanggung jawab rutin terlebih dahulu, kemudian menentukan jadwal untuk tugas baru.",
                score: 55,
            },
            {
                id: "tm-02-d",
                text: "Menguraikan tahapan tugas, memperhitungkan tanggung jawab yang sudah terjadwal, lalu menyampaikan estimasi waktu yang realistis.",
                score: 100,
            },
        ],
    },
    {
        id: "tm-03",
        aspect: "timeManagement",
        question:
            "Anda telah menyusun jadwal kerja mingguan. Di tengah minggu, data utama dari salah satu anggota terlambat diterima. Beberapa pekerjaan lain masih dapat dilakukan tanpa data tersebut, sedangkan tenggat akhir proyek tidak berubah.\n\nApa tindakan yang paling tepat untuk menyesuaikan rencana kerja?",
        options: [
            {
                id: "tm-03-a",
                text: "Menata ulang urutan pekerjaan dengan mendahulukan bagian yang tidak bergantung pada data tertunda dan memperbarui target terkait.",
                score: 100,
            },
            {
                id: "tm-03-b",
                text: "Mempertahankan jadwal awal agar perubahan tidak memengaruhi pembagian kerja.",
                score: 35,
            },
            {
                id: "tm-03-c",
                text: "Mengalihkan seluruh waktu ke pekerjaan yang tertunda sampai data utama diterima.",
                score: 30,
            },
            {
                id: "tm-03-d",
                text: "Menunggu kepastian waktu penerimaan data sebelum menentukan perubahan jadwal.",
                score: 50,
            },
        ],
    },

    // ================= TEAMWORK =================
    {
        id: "tw-01",
        aspect: "teamwork",
        question:
            "Dalam sebuah proyek, setiap anggota telah menyepakati pembagian peran. Menjelang tenggat, Anda melihat salah satu bagian yang menjadi tanggung jawab anggota lain belum menunjukkan perkembangan. Bagian tersebut berpengaruh pada pekerjaan Anda.\n\nApa tindakan yang paling tepat dilakukan?",
        options: [
            {
                id: "tw-01-a",
                text: "Mengambil alih bagian tersebut agar pekerjaan tim tidak tertunda.",
                score: 45,
            },
            {
                id: "tw-01-b",
                text: "Menghubungi anggota terkait untuk mengetahui perkembangan dan menyelaraskan langkah kerja sesuai pembagian peran.",
                score: 100,
            },
            {
                id: "tw-01-c",
                text: "Menyelesaikan bagian Anda sendiri dan membiarkan anggota tersebut mengatur pekerjaannya.",
                score: 35,
            },
            {
                id: "tw-01-d",
                text: "Melaporkan keterlambatan kepada ketua tim agar ketua menentukan tindak lanjutnya.",
                score: 60,
            },
        ],
    },
    {
        id: "tw-02",
        aspect: "teamwork",
        question:
            "Tim Anda berbeda pendapat mengenai dua pendekatan untuk menyelesaikan proyek. Sebagian anggota memilih pendekatan yang lebih cepat, sedangkan anggota lain mengkhawatirkan risiko perbaikan ulang. Diskusi mulai berulang dan keputusan dibutuhkan agar pekerjaan dapat dilanjutkan.\n\nApa tindakan yang paling tepat untuk membantu tim mencapai keputusan?",
        options: [
            {
                id: "tw-02-a",
                text: "Mengusulkan agar kedua pendekatan dijalankan secara terpisah supaya setiap kelompok dapat membuktikan pilihannya.",
                score: 30,
            },
            {
                id: "tw-02-b",
                text: "Mendukung pendekatan yang dipilih anggota terbanyak agar keputusan dapat segera dibuat.",
                score: 55,
            },
            {
                id: "tw-02-c",
                text: "Mengajak anggota menjelaskan alasan dan kekhawatirannya, kemudian membandingkan pilihan berdasarkan kebutuhan bersama sebelum menyepakati langkah.",
                score: 100,
            },
            {
                id: "tw-02-d",
                text: "Menyerahkan keputusan kepada ketua tim karena diskusi belum menghasilkan kesepakatan.",
                score: 50,
            },
        ],
    },
    {
        id: "tw-03",
        aspect: "teamwork",
        question:
            "Anda menemukan perubahan pada data yang digunakan beberapa anggota tim. Perubahan tersebut memengaruhi bagian pekerjaan tertentu. Jika anggota lain masih menggunakan data sebelumnya, hasil kerja tim dapat menjadi tidak konsisten. Rapat tim baru akan diadakan dua hari lagi.\n\nApa tindakan yang paling tepat dilakukan?",
        options: [
            {
                id: "tw-03-a",
                text: "Memperbarui bagian pekerjaan Anda terlebih dahulu dan menjelaskan perubahan pada rapat berikutnya.",
                score: 40,
            },
            {
                id: "tw-03-b",
                text: "Mengirimkan dokumen terbaru kepada seluruh anggota tanpa penjelasan tambahan.",
                score: 55,
            },
            {
                id: "tw-03-c",
                text: "Menghubungi anggota yang pekerjaannya paling terdampak dan membiarkan anggota lain mengikuti pembaruan saat rapat.",
                score: 65,
            },
            {
                id: "tw-03-d",
                text: "Menyampaikan perubahan, sumber informasi terbaru, dan bagian pekerjaan yang terdampak melalui saluran koordinasi tim.",
                score: 100,
            },
        ],
    },

    // ================= CRITICAL THINKING =================
    {
        id: "ct-01",
        aspect: "criticalThinking",
        question:
            "Tim menerima dua sumber informasi yang menunjukkan angka berbeda mengenai kebutuhan pengguna. Sumber pertama berasal dari survei kecil yang baru dilakukan, sedangkan sumber kedua berasal dari laporan periode sebelumnya dengan jumlah responden lebih besar. Tim perlu menentukan sumber yang paling sesuai untuk keputusan saat ini.\n\nApa tindakan yang paling tepat dilakukan?",
        options: [
            {
                id: "ct-01-a",
                text: "Mengutamakan laporan dengan jumlah responden lebih besar karena datanya lebih banyak.",
                score: 55,
            },
            {
                id: "ct-01-b",
                text: "Membandingkan waktu pengumpulan, karakteristik responden, metode, dan relevansi kedua sumber terhadap keputusan yang akan dibuat.",
                score: 100,
            },
            {
                id: "ct-01-c",
                text: "Menggunakan survei terbaru karena lebih menggambarkan kondisi saat ini.",
                score: 55,
            },
            {
                id: "ct-01-d",
                text: "Menggabungkan angka dari kedua sumber agar keputusan mencakup seluruh informasi yang tersedia.",
                score: 40,
            },
        ],
    },
    {
        id: "ct-02",
        aspect: "criticalThinking",
        question:
            "Dalam rapat, seorang anggota menyimpulkan bahwa metode kerja baru lebih efektif karena dua orang yang mencobanya menyelesaikan tugas lebih cepat. Belum ada perbandingan dengan anggota lain atau pemeriksaan apakah tingkat kesulitan tugas yang dikerjakan sama. Tim sedang mempertimbangkan penerapan metode tersebut secara luas.\n\nApa tindakan yang paling tepat untuk menilai kesimpulan tersebut?",
        options: [
            {
                id: "ct-02-a",
                text: "Menerapkan metode baru dalam skala kecil terlebih dahulu karena sudah ada contoh hasil yang lebih cepat.",
                score: 65,
            },
            {
                id: "ct-02-b",
                text: "Menolak kesimpulan tersebut karena jumlah orang yang mencobanya masih sedikit.",
                score: 45,
            },
            {
                id: "ct-02-c",
                text: "Meminta anggota yang mencoba metode baru menjelaskan pengalaman mereka secara lebih rinci.",
                score: 60,
            },
            {
                id: "ct-02-d",
                text: "Memeriksa apakah hasil yang dibandingkan berasal dari kondisi dan tingkat kesulitan yang sebanding sebelum menerima kesimpulan.",
                score: 100,
            },
        ],
    },
    {
        id: "ct-03",
        aspect: "criticalThinking",
        question:
            "Setelah kegiatan selesai, tim memperoleh umpan balik yang beragam. Sebagian peserta menyukai materi, tetapi beberapa menyatakan instruksi kegiatan sulit dipahami. Tidak semua peserta memberikan umpan balik. Tim perlu menentukan bagian yang perlu diperbaiki untuk kegiatan berikutnya.\n\nApa tindakan yang paling tepat untuk menyusun kesimpulan?",
        options: [
            {
                id: "ct-03-a",
                text: "Menggabungkan pola umpan balik dengan cakupan responden dan bukti pelaksanaan sebelum menentukan bagian yang perlu diperbaiki.",
                score: 100,
            },
            {
                id: "ct-03-b",
                text: "Memprioritaskan komentar yang paling sering muncul karena kemungkinan mewakili kebutuhan peserta.",
                score: 60,
            },
            {
                id: "ct-03-c",
                text: "Mempertahankan materi dan hanya memperbaiki instruksi karena masalah tersebut paling jelas disampaikan.",
                score: 55,
            },
            {
                id: "ct-03-d",
                text: "Mengubah seluruh rancangan kegiatan agar dapat mengakomodasi semua komentar yang diterima.",
                score: 35,
            },
        ],
    },

    // ================= CREATIVE THINKING =================
    {
        id: "cr-01",
        aspect: "creativeThinking",
        question:
            "Tim diminta membuat kegiatan pengenalan anggota baru secara daring. Format yang biasa digunakan mulai terasa kurang menarik. Waktu persiapan dan sumber daya terbatas, tetapi ketua tim meminta beberapa kemungkinan pendekatan sebelum menentukan rancangan kegiatan.\n\nApa tindakan yang paling tepat pada tahap awal pengembangan ide?",
        options: [
            {
                id: "cr-01-a",
                text: "Menyempurnakan format kegiatan sebelumnya agar persiapan lebih mudah dilakukan.",
                score: 55,
            },
            {
                id: "cr-01-b",
                text: "Meminta anggota memilih format kegiatan yang paling mereka sukai.",
                score: 45,
            },
            {
                id: "cr-01-c",
                text: "Mengembangkan beberapa konsep dengan pendekatan berbeda sebelum menilai kesesuaiannya dengan kebutuhan kegiatan.",
                score: 100,
            },
            {
                id: "cr-01-d",
                text: "Menggunakan format kegiatan organisasi lain yang telah terbukti berjalan dengan baik.",
                score: 50,
            },
        ],
    },
    {
        id: "cr-02",
        aspect: "creativeThinking",
        question:
            "Tim memiliki dua gagasan untuk menyampaikan materi: diskusi kelompok kecil dan tantangan berbasis proyek. Masing-masing memiliki kelebihan, tetapi jika digunakan secara terpisah, keduanya belum sepenuhnya memenuhi kebutuhan peserta. Tim memiliki kesempatan untuk mengembangkan format kegiatan.\n\nApa tindakan yang paling tepat untuk mengembangkan pendekatan baru?",
        options: [
            {
                id: "cr-02-a",
                text: "Memilih gagasan yang paling mudah dilaksanakan agar persiapan tidak bertambah.",
                score: 45,
            },
            {
                id: "cr-02-b",
                text: "Menggabungkan unsur diskusi dan tantangan proyek menjadi satu alur kegiatan yang saling mendukung.",
                score: 100,
            },
            {
                id: "cr-02-c",
                text: "Menjalankan kedua gagasan secara terpisah agar kelebihan masing-masing tetap terjaga.",
                score: 55,
            },
            {
                id: "cr-02-d",
                text: "Meminta setiap pengusul menyempurnakan gagasannya sendiri sebelum tim menentukan pilihan.",
                score: 50,
            },
        ],
    },
    {
        id: "cr-03",
        aspect: "creativeThinking",
        question:
            "Anda mengusulkan penggunaan aplikasi baru untuk membantu koordinasi tim. Ide tersebut mendapat respons positif, tetapi beberapa anggota menggunakan perangkat dengan kapasitas terbatas dan tim belum memiliki waktu untuk pelatihan. Tim ingin mengetahui apakah gagasan tersebut dapat diterapkan dalam kondisi saat ini.\n\nApa tindakan yang paling tepat dilakukan?",
        options: [
            {
                id: "cr-03-a",
                text: "Menerapkan aplikasi kepada seluruh anggota karena manfaat koordinasinya sudah mendapat respons positif.",
                score: 35,
            },
            {
                id: "cr-03-b",
                text: "Mengganti gagasan dengan aplikasi yang lebih sederhana agar tidak membutuhkan pelatihan.",
                score: 60,
            },
            {
                id: "cr-03-c",
                text: "Menunda gagasan sampai seluruh anggota memiliki perangkat dan waktu pelatihan yang sama.",
                score: 45,
            },
            {
                id: "cr-03-d",
                text: "Menguji gagasan dalam skala kecil dengan mempertimbangkan kebutuhan pengguna, keterbatasan perangkat, dan waktu penerapan.",
                score: 100,
            },
        ],
    },
];