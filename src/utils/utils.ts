/**
 * Converts Unix timestamp to a human-readable date string
 * Transforms Unix timestamp (seconds since epoch) to localized date format
 * @param unixTimestamp - Unix timestamp number (seconds since epoch)
 * @param locale - BCP-47 tag for the date format (defaults to pt-BR)
 * @returns Localized date string
 */
export const convertUnixToDate = (unixTimestamp: number, locale = 'pt-BR'): string => {
    const date = new Date(unixTimestamp * 1000);
    return date.toLocaleDateString(locale);
};

/**
 * Transforms IGDB image URL to get high-resolution cover image
 * Replaces 'thumb' with 'cover_big' in the URL to get larger cover images
 * @param url - Original IGDB image URL
 * @returns Modified URL for high-resolution cover image
 */
export const getCoverBigUrl = (url: string): string => {
    return url.replace('thumb', 'cover_big');
};

/**
 * Transforms IGDB image URL to get 720p resolution image
 * Replaces 't_thumb' with 't_720p' in the URL for better quality images
 * @param url - Original IGDB image URL
 * @returns Modified URL for 720p resolution image
 */
export const getCoverImageUrl = (url: string) => {
    return url.replace('t_thumb', 't_720p');
};

/**
 * Transforms IGDB image URL to get 1080p resolution screenshot
 * Replaces 't_thumb' with 't_1080p' in the URL for high-quality screenshots
 * @param url - Original IGDB image URL
 * @returns Modified URL for 1080p resolution screenshot
 */
export const getScreenShotImageUrl = (url: string) => {
    return url.replace('t_thumb', 't_1080p');
};

/**
 * Format a CheapShark price for display in the active language.
 *
 * CheapShark returns prices as bare strings ("12.49") in USD. The page used to
 * concatenate them with a dollar sign, which reads wrong in every language that
 * puts the symbol after the amount and does not group thousands the same way -
 * Vietnamese wants "12,49 US$", not "$12.49".
 *
 * `Intl.NumberFormat` with the active locale and an explicit USD currency does
 * the symbol placement, the decimal separator and the grouping per locale, and
 * falls back to the raw string when the value is not a finite number (so a
 * malformed payload shows something rather than "US$NaN").
 */
export const formatPrice = (price: string | number, locale: string): string => {
    const value = typeof price === 'number' ? price : parseFloat(price);
    if (!Number.isFinite(value)) {
        return String(price);
    }
    try {
        return new Intl.NumberFormat(locale, {
            style: 'currency',
            currency: 'USD',
        }).format(value);
    } catch {
        // Unsupported locale tag - still better than a bare number
        return `$${value.toFixed(2)}`;
    }
};
