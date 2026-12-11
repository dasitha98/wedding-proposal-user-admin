export interface Advertisement {
  id: string;
  /** Business name, shown above the headline. */
  advertiser: string;
  headline: string;
  description?: string;
  /** Picture that fills the card: a file in /public/ads ("/ads/name.jpg") or a full URL. */
  imageUrl?: string;
  /** Where a click goes. Opens in a new tab. */
  href: string;
  /** Button text. Defaults to "Learn more". */
  ctaLabel?: string;
}
