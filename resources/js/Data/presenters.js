const fullDate = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
});
const monthYear = new Intl.DateTimeFormat('id-ID', {
    month: 'long',
    year: 'numeric',
});

export function formatRupiah(value) {
    const amount = Number(value ?? 0);

    if (amount <= 0) {
        return 'Gratis';
    }

    return `Rp ${new Intl.NumberFormat('id-ID').format(amount)}`;
}

export function formatDate(value) {
    if (!value) {
        return '—';
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return '—';
    }

    return fullDate.format(date);
}

export function formatMonthYear(value) {
    if (!value) {
        return '—';
    }

    const date = new Date(value);

    return Number.isNaN(date.getTime()) ? '—' : monthYear.format(date);
}

export function rawDate(value) {
    return typeof value === 'string' ? value.slice(0, 10) : '';
}

export function rawTime(value) {
    return typeof value === 'string' ? value.slice(0, 5) : '';
}

export function storageUrl(path) {
    return path ? `/storage/${path}` : null;
}

export function coverImageUrl(source) {
    return source?.cover_image_url ?? storageUrl(source?.cover_image);
}

export function parseRegistrationNotes(notes) {
    const source = typeof notes === 'string' ? notes : '';
    const code = /GS-[\d-]+/.exec(source)?.[0] ?? null;
    const recordedDate = source
        .split('·')
        .map((part) => part.trim())
        .find((part) => /^\d{4}-\d{2}-\d{2}$/.test(part));

    return {
        code,
        recordedDate: recordedDate ?? null,
    };
}

export function quotaRemaining(event) {
    const active = (event?.registrations ?? []).filter(
        (registration) => registration.status !== 'cancelled',
    ).length;

    return Math.max(0, Number(event?.quota ?? 0) - active);
}

export function eventStatusLabel(event) {
    if (event?.rawStatus ?? event?.status) {
        const status = event.rawStatus ?? event.status;

        if (status === 'completed' || status === 'draft') {
            return 'Selesai';
        }
    }

    const remaining = quotaRemaining(event);

    if (remaining <= 0) {
        return 'Kuota penuh';
    }

    if (remaining <= 5) {
        return 'Hampir penuh';
    }

    return 'Terbuka';
}

export function presentEvent(event, registration = null) {
    if (!event) {
        return null;
    }

    const source = {
        ...event,
        rawStatus: event.status,
        status: eventStatusLabel(event),
    };
    const notes = parseRegistrationNotes(registration?.notes);

    return {
        ...source,
        id: event.id,
        slug: event.slug,
        date: formatDate(event.event_date),
        event_date: rawDate(event.event_date),
        time: `${rawTime(event.start_time)} - ${rawTime(event.end_time)}`,
        start_time: rawTime(event.start_time),
        end_time: rawTime(event.end_time),
        quotaRemaining: quotaRemaining(event),
        biayaPendaftaran: Number(event.biaya_pendaftaran ?? 0),
        biayaLabel: formatRupiah(event.biaya_pendaftaran ?? 0),
        isPaid: Number(event.biaya_pendaftaran ?? 0) > 0,
        isFree: Number(event.biaya_pendaftaran ?? 0) === 0,
        summary: event.summary ?? '',
        description: event.description ?? '',
        cover_image: event.cover_image ?? null,
        cover_image_url: coverImageUrl(event),
        image: coverImageUrl(event),
        isRegistered: Boolean(registration) && registration.status !== 'cancelled',
        registrationStatus: registration?.status ?? null,
        paymentStatus: registration?.status_pembayaran ?? null,
        nominalBayar: Number(registration?.nominal_bayar ?? 0),
        metodePembayaran: registration?.metode_pembayaran ?? 'Tunai saat Kegiatan',
        buktiPembayaranUrl:
            registration?.bukti_pembayaran_url ?? storageUrl(registration?.bukti_pembayaran),
        tanggalBayar: registration?.tanggal_bayar ? formatDate(registration.tanggal_bayar) : null,
        registrationCode: notes.code ?? `GS-${String(registration?.id ?? '').padStart(3, '0')}`,
        registeredAt: notes.recordedDate ? formatDate(notes.recordedDate) : formatDate(registration?.created_at),
        attended: registration?.status === 'attended',
    };
}

export function presentArticle(article) {
    if (!article) {
        return null;
    }

    const hargaSewa = Number(article.harga_sewa ?? 0);

    return {
        id: article.id,
        slug: article.slug,
        title: article.title,
        category: article.category,
        readingTime: Number(article.read_time ?? 0),
        read_time: Number(article.read_time ?? 0),
        author: article.author?.name ?? 'Tim GrowSpace',
        date: formatDate(article.published_at ?? article.created_at),
        published_at: rawDate(article.published_at),
        summary: article.summary ?? '',
        content: article.content ?? '',
        status: article.status === 'published' ? 'Terbit' : 'Draf',
        rawStatus: article.status,
        hargaSewa,
        hargaLabel: formatRupiah(hargaSewa),
        durasiSewa: article.durasi_sewa ?? '7 Hari',
        isFree: hargaSewa === 0,
        isAvailable: article.status === 'published',
        cover_image: article.cover_image ?? null,
        cover_image_url: coverImageUrl(article),
        image: coverImageUrl(article),
    };
}

export function presentRental(rental) {
    if (!rental) {
        return null;
    }

    const article = rental.article ?? {};
    const member = rental.user ?? {};
    const hargaSewa = Number(rental.harga_sewa ?? 0);

    return {
        id: rental.id,
        status: rental.status ?? 'Menunggu Konfirmasi',
        statusPembayaran: rental.status_pembayaran ?? 'Belum Bayar',
        hargaSewa,
        hargaLabel: formatRupiah(hargaSewa),
        durasiSewa: rental.durasi_sewa ?? '7 Hari',
        tanggalSewa: formatDate(rental.tanggal_sewa),
        tanggalKembali: formatDate(rental.tanggal_kembali),
        tanggalBayar: rental.tanggal_bayar ? formatDate(rental.tanggal_bayar) : null,
        metodePembayaran: rental.metode_pembayaran ?? 'Tunai saat Kajian',
        catatan: rental.catatan ?? '',
        buktiPembayaranUrl:
            rental.bukti_pembayaran_url ?? storageUrl(rental.bukti_pembayaran),
        articleId: rental.article_id ?? article.id,
        articleTitle: article.title ?? 'Buku Pustaka',
        articleSlug: article.slug ?? null,
        memberName: member.name ?? '',
        memberPhone: member.phone ?? '',
        createdAt: formatDate(rental.created_at),
        isPaid: rental.status_pembayaran === 'Lunas',
        isActive: ['Menunggu Konfirmasi', 'Sedang Disewa'].includes(rental.status),
    };
}

export function presentGallery(item) {
    if (!item) {
        return null;
    }

    return {
        id: item.id,
        title: item.title ?? 'Momen komunitas',
        category: item.category ?? 'Komunitas',
        dateLabel: item.dateLabel ?? formatDate(item.date ?? item.event_date),
        location: item.location ?? 'Jambi',
        story: item.story ?? item.description ?? 'Dokumentasi kegiatan komunitas GrowSpace Sakinah Jambi.',
        image: item.image ?? item.image_url ?? null,
        isPublished: item.is_published ?? true,
        raw: item,
    };
}

export function presentMember(member) {
    if (!member) {
        return null;
    }

    return {
        id: member.id,
        name: member.name,
        email: member.email,
        whatsapp: member.phone ?? '',
        phone: member.phone ?? '',
        district: member.district ?? '',
        joinedAt: formatDate(member.created_at),
        status: member.is_active ? 'Aktif' : 'Nonaktif',
        is_active: Boolean(member.is_active),
        eventsAttended: Number(member.events_attended_count ?? 0),
        growthGoal: member.growth_goal ?? '',
        role: member.role ?? 'peserta',
    };
}

export function presentRegistration(registration, fallbackEvent = null) {
    if (!registration) {
        return null;
    }

    const event = registration.event ?? fallbackEvent;
    const notes = parseRegistrationNotes(registration.notes);
    const statusLabels = {
        registered: 'Terdaftar',
        attended: 'Hadir',
        cancelled: 'Dibatalkan',
    };

    return {
        id: registration.id,
        event_id: registration.event_id,
        rawStatus: registration.status,
        status: statusLabels[registration.status] ?? registration.status,
        attended: registration.status === 'attended',
        registrationCode: notes.code ?? `GS-${String(registration.id).padStart(3, '0')}`,
        registeredAt: notes.recordedDate
            ? formatDate(notes.recordedDate)
            : formatDate(registration.created_at),
        notes: registration.notes ?? '',
        nominalBayar: Number(registration.nominal_bayar ?? 0),
        nominalLabel: formatRupiah(registration.nominal_bayar ?? 0),
        metodePembayaran: registration.metode_pembayaran ?? 'Tunai saat Kegiatan',
        statusPembayaran: registration.status_pembayaran ?? 'Belum Bayar',
        paymentStatus: registration.status_pembayaran ?? 'Belum Bayar',
        isPaid: registration.status_pembayaran === 'Lunas',
        isPendingPayment: ['Belum Bayar', 'Menunggu Verifikasi'].includes(
            registration.status_pembayaran ?? 'Belum Bayar',
        ),
        buktiPembayaranUrl:
            registration.bukti_pembayaran_url ?? storageUrl(registration.bukti_pembayaran),
        tanggalBayar: registration.tanggal_bayar ? formatDate(registration.tanggal_bayar) : null,
        event: presentEvent(event, registration),
        eventTitle: event?.title ?? 'Kegiatan GrowSpace',
        eventSlug: event?.slug ?? null,
        member: presentMember(registration.user),
    };
}

export function presentJournal(entry) {
    if (!entry) {
        return null;
    }

    return {
        id: entry.id,
        date: formatDate(entry.entry_date),
        entry_date: rawDate(entry.entry_date),
        title: entry.title,
        mood: entry.mood ?? 'Teduh',
        topic: entry.topic ?? 'Kehidupan Sehari-hari',
        content: entry.content ?? '',
    };
}

export function presentAssessment(assessment) {
    if (!assessment) {
        return null;
    }

    const total = Number(assessment.total_score ?? 0);

    return {
        id: assessment.id,
        month: formatMonthYear(assessment.submitted_at),
        date: formatDate(assessment.submitted_at),
        scores: assessment.dimension_scores ?? {},
        total,
        index: Math.round((total / 60) * 100),
        note: assessment.reflection_note ?? '',
    };
}

export function interpretScore(score) {
    const value = Number(score ?? 0);

    if (value >= 12) {
        return {
            label: 'Sudah mengakar',
            description: 'Kebiasaan ini sudah terasa di keseharianmu. Pertahankan dengan ritme yang sederhana.',
        };
    }

    if (value >= 7) {
        return {
            label: 'Sedang bertumbuh',
            description: 'Ada ruang untuk diperkuat. Satu langkah kecil yang konsisten akan sangat membantu.',
        };
    }

    return {
        label: 'Perlu ditemani',
        description: 'Tidak apa-apa untuk mulai pelan. Coba satu amalan kecil yang bisa diulang setiap hari.',
    };
}

export function presentDimension(dimension) {
    if (!dimension) {
        return null;
    }

    return {
        key: dimension.key,
        name: dimension.name,
        icon: dimension.icon ?? 'sparkles',
        description: dimension.description ?? '',
        questions: (dimension.questions ?? []).map((question) => question.question ?? question),
        questionIds: (dimension.questions ?? []).map((question) => question.id),
    };
}
