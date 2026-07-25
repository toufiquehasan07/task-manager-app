export const formatDate = (date: Date) => {
    return date.toISOString().split('T')[0]; // YYYY-MM-DD
};

export const getLastSyncTimeMessage = (timestamp: number | null | undefined): string => {
    if (!timestamp) return '';

    const syncTimeMs = timestamp < 1e11 ? timestamp * 1000 : timestamp;
    const now = Date.now();

    const elapsedSeconds = Math.floor((now - syncTimeMs) / 1000);

    if (elapsedSeconds < 30) return 'just now';
    if (elapsedSeconds < 60) return `${elapsedSeconds}s ago`;

    const elapsedMinutes = Math.floor(elapsedSeconds / 60);
    if (elapsedMinutes < 60) return `${elapsedMinutes}m ago`;

    const elapsedHours = Math.floor(elapsedMinutes / 60);
    if (elapsedHours < 24) return `${elapsedHours}h ago`;

    const elapsedDays = Math.floor(elapsedHours / 24);
    if (elapsedDays < 30) return `${elapsedDays}d ago`;

    const elapsedMonths = Math.floor(elapsedDays / 30);
    if (elapsedMonths < 12) return `${elapsedMonths}mo ago`;

    const elapsedYears = Math.floor(elapsedDays / 365);
    return `${elapsedYears}y ago`;
}