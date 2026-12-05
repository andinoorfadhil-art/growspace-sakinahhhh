export const DEFAULT_HERO_IMAGE = '/images/hero-kajian.jpg';
export const DEFAULT_HERO_CAPTION = 'Majelis Ilmu & Kajian Muslimah · Sakinah Jambi';

export function appendCacheBust(url, version) {
    const cacheBust = version === null || version === undefined || version === '' ? null : String(version);

    if (cacheBust === null) {
        return url;
    }

    const separator = url.includes('?') ? '&' : '?';

    return `${url}${separator}v=${encodeURIComponent(cacheBust)}`;
}

export function heroImageUrl(path, version = null) {
    if (!path) {
        return DEFAULT_HERO_IMAGE;
    }

    const raw = String(path);

    if (raw.startsWith('http://') || raw.startsWith('https://')) {
        return appendCacheBust(raw, version);
    }

    let normalized = raw.replace(/^\/+/, '');

    if (normalized.startsWith('storage/')) {
        normalized = normalized.slice('storage/'.length).replace(/^\/+/, '');
    }

    return appendCacheBust(`/storage/${normalized}`, version);
}
