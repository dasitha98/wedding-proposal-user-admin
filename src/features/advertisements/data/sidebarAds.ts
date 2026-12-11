import type { Advertisement } from '../domain/entities/Advertisement';

/**
 * The ads in the left menu. Add one by putting its picture in /public/ads (portrait or square,
 * about 600 x 700 px, subject in the upper half as the text covers the bottom) and adding:
 *
 *   {
 *     id: 'business-name',
 *     advertiser: 'Business name',
 *     headline: 'Short headline',
 *     description: 'One short sentence.',
 *     imageUrl: '/ads/business-name.jpg',
 *     href: 'https://example.com',
 *     ctaLabel: 'Book now',
 *   },
 *
 * Two or more rotate. While the list is empty the menu shows a "Your ad here" card.
 */
export const SIDEBAR_ADS: Advertisement[] = [];

/** Where the "Your ad here" card leads, e.g. 'mailto:…' or 'https://wa.me/…'. Not a link while null. */
export const ADVERTISE_CONTACT_HREF: string | null = null;
