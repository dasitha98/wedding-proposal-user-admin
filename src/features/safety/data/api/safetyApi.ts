import { createApi } from '@reduxjs/toolkit/query/react';
import type { ThunkDispatch, UnknownAction } from '@reduxjs/toolkit';

import {
  assertApiSuccess,
  baseQueryWithReauth,
  transformApiError,
  unwrapApiResponse,
  type ApiResponse,
} from '../../../../core/api/apiClient';
import { toProfileSummary, type BackendProfileSummary, type ProfileSummary } from '../../../../shared/types/ProfileSummary';
import { discoverApi } from '../../../discover/data/api/discoverApi';
import { messagesApi } from '../../../messages/data/api/messagesApi';
import { profileApi } from '../../../profile/data/api/profileApi';

export type ReportReason = 'fakeProfile' | 'inappropriateContent' | 'harassment' | 'spam' | 'scam' | 'underage' | 'other';

export const REPORT_REASONS: { value: ReportReason; label: string }[] = [
  { value: 'fakeProfile', label: 'Fake profile or impersonation' },
  { value: 'inappropriateContent', label: 'Inappropriate photos or content' },
  { value: 'harassment', label: 'Harassment or abuse' },
  { value: 'spam', label: 'Spam or advertising' },
  { value: 'scam', label: 'Scam or asking for money' },
  { value: 'underage', label: 'Appears to be under 18' },
  { value: 'other', label: 'Something else' },
];

export const MAX_REPORT_DETAILS = 1000;

export interface ReportInput {
  profileId: string;
  reason: ReportReason;
  details?: string;
  messageId?: string;
  block: boolean;
}

export interface BlockedProfile {
  profile: ProfileSummary;
  blockedAt: string;
}

/** Blocking changes what Discover, profiles, requests, saved and conversations show. */
function refreshAfterSafetyChange(dispatch: ThunkDispatch<unknown, unknown, UnknownAction>) {
  dispatch(discoverApi.util.resetApiState());
  dispatch(profileApi.util.invalidateTags(['MyProfile', 'Profile', 'Favourites', 'SentRequests', 'ReceivedRequests']));
  dispatch(messagesApi.util.invalidateTags(['Conversations', 'Conversation']));
}

export const safetyApi = createApi({
  reducerPath: 'safetyApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Blocked'],
  endpoints: (builder) => ({
    getBlocked: builder.query<BlockedProfile[], void>({
      query: () => '/blocks',
      transformResponse: (response: ApiResponse<{ profile: BackendProfileSummary; blockedAt: string }[]>) =>
        unwrapApiResponse(response).map((b) => ({ profile: toProfileSummary(b.profile), blockedAt: b.blockedAt })),
      transformErrorResponse: transformApiError,
      providesTags: ['Blocked'],
    }),

    block: builder.mutation<void, string>({
      query: (profileId) => ({ url: `/blocks/${profileId}`, method: 'POST' }),
      transformResponse: (response: ApiResponse<undefined>) => assertApiSuccess(response, 'Failed to block this profile.'),
      transformErrorResponse: transformApiError,
      invalidatesTags: ['Blocked'],
      async onQueryStarted(_id, { dispatch, queryFulfilled }) {
        await queryFulfilled;
        refreshAfterSafetyChange(dispatch);
      },
    }),

    unblock: builder.mutation<void, string>({
      query: (profileId) => ({ url: `/blocks/${profileId}`, method: 'DELETE' }),
      transformResponse: (response: ApiResponse<undefined>) => assertApiSuccess(response, 'Failed to unblock this profile.'),
      transformErrorResponse: transformApiError,
      invalidatesTags: ['Blocked'],
      async onQueryStarted(_id, { dispatch, queryFulfilled }) {
        await queryFulfilled;
        refreshAfterSafetyChange(dispatch);
      },
    }),

    report: builder.mutation<{ id: string; blocked: boolean }, ReportInput>({
      query: (body) => ({ url: '/reports', method: 'POST', body }),
      transformResponse: unwrapApiResponse<{ id: string; blocked: boolean }>,
      transformErrorResponse: transformApiError,
      invalidatesTags: (_result, _error, { block }) => (block ? ['Blocked'] : []),
      async onQueryStarted({ block }, { dispatch, queryFulfilled }) {
        await queryFulfilled;
        if (block) refreshAfterSafetyChange(dispatch);
      },
    }),
  }),
});

export const { useGetBlockedQuery, useBlockMutation, useUnblockMutation, useReportMutation } = safetyApi;
