/** A live ad, as members see it in the left menu. */
export interface Advertisement {
  id: string;
  /** Business name, shown above the headline. */
  advertiser: string;
  headline: string;
  imageUrl: string;
  /** Where a click goes. Opens in a new tab. */
  linkUrl: string;
  /** Button text. Defaults to "Learn more". */
  ctaLabel: string | null;
}

export type AdvertisementStatus = 'live' | 'scheduled' | 'ended' | 'paused';

export interface AdminAdvertisement extends Advertisement {
  displayOrder: number;
  isActive: boolean;
  /** First day shown, yyyy-mm-dd (UTC); null shows it straight away. */
  startsOn: string | null;
  /** Last day shown, yyyy-mm-dd (UTC); null shows it until it is paused. */
  endsOn: string | null;
  status: AdvertisementStatus;
  createdAt: string;
  updatedAt: string;
}

export interface AdvertisementInput {
  advertiser: string;
  headline: string;
  imageUrl: string;
  linkUrl: string;
  ctaLabel: string | null;
  displayOrder: number;
  isActive: boolean;
  startsOn: string | null;
  endsOn: string | null;
}

export function toAdvertisementInput(ad: AdminAdvertisement): AdvertisementInput {
  const { advertiser, headline, imageUrl, linkUrl, ctaLabel, displayOrder, isActive, startsOn, endsOn } = ad;
  return { advertiser, headline, imageUrl, linkUrl, ctaLabel, displayOrder, isActive, startsOn, endsOn };
}
