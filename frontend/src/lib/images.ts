/**
 * Generates a stable fallback image path based on an ID string.
 * This ensures that a specific pet always gets the same fallback image.
 */
export const getFallbackImage = (id: string | undefined): string => {
    if (!id) return '/cat-1.jpeg';

    // Simple hash function to get a consistent index from a string (e.g. UUID)
    let hash = 0;
    for (let i = 0; i < id.length; i++) {
        const char = id.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash; // Convert to 32bit integer
    }

    const index = Math.abs(hash) % 8;
    return `/cat-${index + 1}.jpeg`;
};
