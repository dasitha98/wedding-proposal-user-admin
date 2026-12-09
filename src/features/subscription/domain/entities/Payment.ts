/** Mirrors the backend's subscription/payment DTOs (enums arrive as camelCase strings). */

export type PricingRegion = 'sriLanka' | 'international';
export type PaymentMethod = 'card' | 'bankTransfer';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'cancelled';
export type SubscriptionStatus = 'active' | 'expired' | 'cancelled';

export interface SubscriptionPlan {
  code: string;
  name: string;
  months: number;
  price: number;
  currency: string;
  region: PricingRegion;
  isMostPopular: boolean;
}

export interface BankAccount {
  bankName: string | null;
  accountName: string | null;
  accountNumber: string | null;
  branch: string | null;
  swiftCode: string | null;
}

/** One option in the payment-method picker. */
export interface PaymentMethodOption {
  method: PaymentMethod;
  isAvailable: boolean;
  bankAccount: BankAccount | null;
  maxSlipBytes: number | null;
  acceptedSlipTypes: string[] | null;
}

export interface Payment {
  id: string;
  orderReference: string;
  planCode: string;
  months: number;
  amount: number;
  currency: string;
  status: PaymentStatus;
  method: PaymentMethod;
  gateway: string;
  createdAt: string;
  paidAt: string | null;
  /** Short-lived signed link to the uploaded slip. */
  slipUrl: string | null;
  slipFileName: string | null;
  slipContentType: string | null;
  slipUploadedAt: string | null;
  /** The slip is in and our team hasn't decided yet. */
  isAwaitingReview: boolean;
  rejectionReason: string | null;
}

export interface SubscriptionPeriod {
  id: string;
  planCode: string;
  months: number;
  startsAt: string;
  endsAt: string;
  status: SubscriptionStatus;
  source: 'payment' | 'adminGrant';
}

export interface MySubscription {
  isPaid: boolean;
  paidUntil: string | null;
  current: SubscriptionPeriod | null;
  upcoming: SubscriptionPeriod[];
  pendingPayment: Payment | null;
}

/** The free-Gold launch promotion. */
export interface Promotion {
  isActive: boolean;
  /** When every promotional Gold period ends (ISO, UTC). */
  endsAt: string | null;
  isClaimed: boolean;
  /** Whether to offer the claim button to this member. */
  canClaim: boolean;
}

/** An offer whose button should be shown, narrowed so its end date is known. */
export type ClaimablePromotion = Promotion & { endsAt: string };

export function claimable(promotion: Promotion | undefined): ClaimablePromotion | null {
  return promotion?.isActive && promotion.canClaim && promotion.endsAt ? { ...promotion, endsAt: promotion.endsAt } : null;
}

/** "1 April 2027". The offer's date is midnight UTC, so it is read as a calendar date (not
 * converted to local time, which would show 31 March west of UTC). */
export function formatOfferDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}

/** Whole days from now until the given moment, at least 1. */
export function daysUntil(iso: string, now: number = Date.now()): number {
  return Math.max(1, Math.ceil((Date.parse(iso) - now) / 86_400_000));
}

export interface CheckoutResult {
  payment: Payment;
  /** A hosted card page to open (card gateways). */
  redirectUrl: string | null;
  instructions: string | null;
  bankAccount: BankAccount | null;
}

/** "Rs. 4,000" for LKR, "$59.99" for USD, else "EUR 10". */
export function formatMoney(amount: number, currency: string): string {
  const value = amount.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(amount) ? 0 : 2, maximumFractionDigits: 2 });
  if (currency === 'LKR') return `Rs. ${value}`;
  if (currency === 'USD') return `$${value}`;
  return `${currency} ${value}`;
}
