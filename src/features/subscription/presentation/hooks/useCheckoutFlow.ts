'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';

import { ApiRequestError } from '../../../../core/api/apiClient';
import { useAppDispatch } from '../../../../core/store/hooks';
import { profileApi } from '../../../profile/data/api/profileApi';
import {
  useCancelPaymentMutation,
  useCheckoutMutation,
  useClaimPromotionMutation,
  useGetMyPaymentsQuery,
  useGetMySubscriptionQuery,
  useGetPaymentMethodsQuery,
  useGetPlansQuery,
  useGetPromotionQuery,
  useUploadSlipMutation,
} from '../../data/api/subscriptionApi';
import { claimable, type Payment, type PaymentMethod } from '../../domain/entities/Payment';

/**
 * plan → method → bank (transfer + upload slip) → review (waiting for our team) → success.
 * "active" is the landing view for a member who is already Gold with nothing pending.
 */
export type CheckoutStep = 'loading' | 'error' | 'active' | 'plan' | 'method' | 'bank' | 'review' | 'success';

const REVIEW_POLL_MS = 20_000;

/** Where a member should land, given what the server says about them. */
function stepFor(pending: Payment | null, isPaid: boolean): CheckoutStep {
  if (pending?.isAwaitingReview) return 'review';
  if (pending?.method === 'bankTransfer') return 'bank';
  return isPaid ? 'active' : 'plan';
}

/** Owns the checkout flow's state and server calls, so the step components stay presentational. */
export function useCheckoutFlow() {
  const dispatch = useAppDispatch();
  const [step, setStep] = useState<CheckoutStep>('loading');
  const [planCode, setPlanCode] = useState<string | null>(null);
  const [slip, setSlip] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const plans = useGetPlansQuery();
  const methods = useGetPaymentMethodsQuery();
  const mine = useGetMySubscriptionQuery(undefined, {
    refetchOnMountOrArgChange: true,
    pollingInterval: step === 'review' ? REVIEW_POLL_MS : 0,
  });
  const payments = useGetMyPaymentsQuery(undefined, { refetchOnMountOrArgChange: true });
  const promotion = useGetPromotionQuery(undefined, { refetchOnMountOrArgChange: true });

  const [checkout, checkoutState] = useCheckoutMutation();
  const [uploadSlip, uploadState] = useUploadSlipMutation();
  const [cancelPayment, cancelState] = useCancelPaymentMutation();
  const [claimPromotionMutation, claimState] = useClaimPromotionMutation();

  const pending = mine.data?.pendingPayment ?? null;
  const bankOption = methods.data?.find((option) => option.method === 'bankTransfer') ?? null;

  const lastRejection = useMemo(() => {
    const latest = payments.data?.[0];
    return !pending && latest?.status === 'failed' ? latest : null;
  }, [payments.data, pending]);

  /** Gold changes what the whole app shows (Profile.isGold), so refresh the member's profile. */
  const refreshMyProfile = useCallback(() => {
    dispatch(profileApi.util.invalidateTags(['MyProfile']));
  }, [dispatch]);

  // Step changes driven by server data are made while rendering (React's "adjust state when
  // data changes" pattern), so there is no extra effect pass. Pick the landing step once the
  // member's status has loaded.
  if (step === 'loading') {
    if (mine.isError) setStep('error');
    else if (mine.data && !mine.isFetching) {
      setStep(stepFor(mine.data.pendingPayment, mine.data.isPaid));
      setPlanCode(mine.data.pendingPayment?.planCode ?? null);
    }
  }

  // While under review, polling notices the decision: the pending payment is gone, and the
  // member is either Gold (approved → celebrate) or not (rejected → explain on the plan step).
  if (step === 'review' && mine.data && !mine.data.pendingPayment) {
    setStep(mine.data.isPaid ? 'success' : 'plan');
  }

  // Side effects of those changes. Gold changes what the whole app shows, so refresh the
  // member's own profile whenever they're seen as paid; a fresh plan step re-reads payments
  // so a just-rejected payment shows its reason.
  const isPaidNow = mine.data?.isPaid ?? false;
  useEffect(() => {
    if (isPaidNow) refreshMyProfile();
  }, [isPaidNow, refreshMyProfile]);
  const { refetch: refetchPayments } = payments;
  useEffect(() => {
    if (step === 'plan') void refetchPayments();
  }, [step, refetchPayments]);

  const go = useCallback((next: CheckoutStep) => {
    setError(null);
    setNotice(null);
    setStep(next);
  }, []);

  const fail = useCallback((err: unknown) => {
    setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
  }, []);

  const choosePlan = useCallback(
    (code: string) => {
      setPlanCode(code);
      go('method');
    },
    [go]
  );

  const chooseMethod = useCallback(
    async (method: PaymentMethod) => {
      if (!planCode) return;
      setError(null);
      try {
        const result = await checkout({ planCode, method }).unwrap();
        setPlanCode(result.payment.planCode);
        if (result.redirectUrl) {
          // Card: the provider's hosted page takes over; the member comes back to a decided payment.
          window.location.assign(result.redirectUrl);
          return;
        }
        go(result.payment.isAwaitingReview ? 'review' : 'bank');
      } catch (err) {
        if (err instanceof ApiRequestError && err.code === 'PAYMENT_PENDING') {
          // A payment is already open (e.g. started on the phone): continue that one.
          const fresh = await mine.refetch();
          const open = fresh.data?.pendingPayment ?? null;
          setPlanCode(open?.planCode ?? planCode);
          go(stepFor(open, fresh.data?.isPaid ?? false));
          setNotice('You already have a payment in progress, so we’ve opened it for you.');
          return;
        }
        fail(err);
      }
    },
    [planCode, checkout, mine, go, fail]
  );

  const submitSlip = useCallback(async () => {
    if (!pending || !slip) return;
    setError(null);
    try {
      await uploadSlip({ paymentId: pending.id, file: slip }).unwrap();
      setSlip(null);
      go('review');
    } catch (err) {
      fail(err);
    }
  }, [pending, slip, uploadSlip, go, fail]);

  const cancelPending = useCallback(async () => {
    if (!pending) return;
    setError(null);
    try {
      await cancelPayment(pending.id).unwrap();
      setSlip(null);
      go('plan');
    } catch (err) {
      fail(err);
      void mine.refetch();
    }
  }, [pending, cancelPayment, go, fail, mine]);

  /** One click: the member becomes Gold for free until the promotion ends. */
  const claimPromotion = useCallback(async () => {
    setError(null);
    try {
      await claimPromotionMutation().unwrap();
      setSlip(null);
      refreshMyProfile();
      go('success');
    } catch (err) {
      fail(err);
      void promotion.refetch();
      void mine.refetch();
    }
  }, [claimPromotionMutation, refreshMyProfile, go, fail, promotion, mine]);

  const retry = useCallback(() => {
    go('loading');
    void mine.refetch();
  }, [go, mine]);

  return {
    step,
    go,
    plans: plans.data ?? [],
    plansLoading: plans.isLoading,
    methods: methods.data ?? [],
    bankOption,
    mine: mine.data ?? null,
    pending,
    lastRejection,
    promotion: claimable(promotion.data),
    claimPromotion,
    isClaiming: claimState.isLoading,
    planCode,
    slip,
    setSlip,
    error,
    notice,
    choosePlan,
    chooseMethod,
    submitSlip,
    cancelPending,
    retry,
    isCheckingOut: checkoutState.isLoading,
    isUploading: uploadState.isLoading,
    isCancelling: cancelState.isLoading,
    isRefreshing: mine.isFetching,
    refresh: mine.refetch,
  };
}

export type CheckoutFlow = ReturnType<typeof useCheckoutFlow>;
