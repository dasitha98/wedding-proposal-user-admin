import { createApi } from '@reduxjs/toolkit/query/react';

import { baseQueryWithReauth, transformApiError, unwrapApiResponse } from '../../../../core/api/apiClient';
import type {
  CheckoutResult,
  MySubscription,
  Payment,
  PaymentMethod,
  PaymentMethodOption,
  SubscriptionPlan,
} from '../../domain/entities/Payment';

/**
 * Gold membership: plans, payment methods, checkout and bank-slip upload. The backend's
 * DTOs already match the domain types, so responses are only unwrapped.
 */
export const subscriptionApi = createApi({
  reducerPath: 'subscriptionApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['MySubscription', 'MyPayments'],
  endpoints: (builder) => ({
    getPlans: builder.query<SubscriptionPlan[], void>({
      query: () => '/subscriptions/plans',
      transformResponse: unwrapApiResponse<SubscriptionPlan[]>,
    }),

    getPaymentMethods: builder.query<PaymentMethodOption[], void>({
      query: () => '/subscriptions/payment-methods',
      transformResponse: unwrapApiResponse<PaymentMethodOption[]>,
    }),

    getMySubscription: builder.query<MySubscription, void>({
      query: () => '/subscriptions/me',
      transformResponse: unwrapApiResponse<MySubscription>,
      providesTags: ['MySubscription'],
    }),

    getMyPayments: builder.query<Payment[], void>({
      query: () => '/subscriptions/me/payments',
      transformResponse: unwrapApiResponse<Payment[]>,
      providesTags: ['MyPayments'],
    }),

    checkout: builder.mutation<CheckoutResult, { planCode: string; method: PaymentMethod }>({
      query: (body) => ({ url: '/subscriptions/checkout', method: 'POST', body }),
      transformResponse: unwrapApiResponse<CheckoutResult>,
      transformErrorResponse: transformApiError,
      invalidatesTags: ['MySubscription', 'MyPayments'],
    }),

    uploadSlip: builder.mutation<Payment, { paymentId: string; file: File }>({
      query: ({ paymentId, file }) => {
        const formData = new FormData();
        formData.append('file', file, file.name);
        return { url: `/subscriptions/me/payments/${paymentId}/slip`, method: 'POST', body: formData };
      },
      transformResponse: unwrapApiResponse<Payment>,
      transformErrorResponse: transformApiError,
      invalidatesTags: ['MySubscription', 'MyPayments'],
    }),

    cancelPayment: builder.mutation<Payment, string>({
      query: (paymentId) => ({ url: `/subscriptions/me/payments/${paymentId}/cancel`, method: 'POST' }),
      transformResponse: unwrapApiResponse<Payment>,
      transformErrorResponse: transformApiError,
      invalidatesTags: ['MySubscription', 'MyPayments'],
    }),
  }),
});

export const {
  useGetPlansQuery,
  useGetPaymentMethodsQuery,
  useGetMySubscriptionQuery,
  useGetMyPaymentsQuery,
  useCheckoutMutation,
  useUploadSlipMutation,
  useCancelPaymentMutation,
} = subscriptionApi;
