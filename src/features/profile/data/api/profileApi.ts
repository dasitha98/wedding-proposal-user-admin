import { createApi } from '@reduxjs/toolkit/query/react';

import { baseQueryWithReauth, transformApiError, unwrapApiResponse } from '../../../../core/api/apiClient';
import { resolveMediaUrl } from '../../../../core/api/apiClient';
import { toProfileSummary, type BackendProfileSummary, type ProfileSummary } from '../../../../shared/types/ProfileSummary';
import type { ConnectionRequest, ConnectionRequestStatus } from '../../../requests/domain/entities/ConnectionRequest';
import type { Profile, UpdateProfileInput } from '../../domain/entities/Profile';

type BackendProfile = Profile;

interface ConnectionRequestResponse {
  requestId: string;
  otherParty: BackendProfileSummary;
  status: string;
  createdAt: string;
  message: string;
}

function toConnectionRequest(response: ConnectionRequestResponse): ConnectionRequest {
  return {
    id: response.requestId,
    profile: toProfileSummary(response.otherParty),
    status: response.status as ConnectionRequestStatus,
    createdAt: response.createdAt,
    message: response.message,
  };
}

function toProfile(response: BackendProfile): Profile {
  return {
    ...response,
    // A locked private photo arrives without a uri.
    photos: response.photos.map((p) => ({ ...p, uri: p.uri ? resolveMediaUrl(p.uri) : null })),
  };
}

type MutationLifecycle<T> = {
  dispatch: (action: unknown) => unknown;
  queryFulfilled: Promise<{ data: T }>;
};

/** Writes the profile a mutation returned straight into the cached profile detail, so the UI
 * switches to its new state the moment the spinner stops — instead of briefly flashing the old
 * button state while the invalidated query refetches. */
async function syncProfileFromMutation(id: string, { dispatch, queryFulfilled }: MutationLifecycle<Profile>) {
  try {
    const { data } = await queryFulfilled;
    dispatch(profileApi.util.upsertQueryData('getProfile', id, data));
  } catch {
    // Errors are surfaced by the caller.
  }
}

/** Accept/decline: swap the answered request in the cached received list for the one the
 * server returned, so its status (and buttons) change together with the spinner. */
async function syncReceivedRequest(
  requestId: string,
  { dispatch, queryFulfilled }: MutationLifecycle<ConnectionRequest>
) {
  try {
    const { data } = await queryFulfilled;
    dispatch(
      profileApi.util.updateQueryData('getReceivedRequests', undefined, (draft) =>
        draft.map((r) => (r.id === requestId ? data : r))
      )
    );
  } catch {
    // Errors are surfaced by the caller.
  }
}

/** Cancel: a fresh request is deleted server-side (relationship becomes "none"), but a resend
 * of an earlier-declined one goes back to "declined" — mirror whichever happened. */
async function syncCancelledSentRequest(profileId: string, { dispatch, queryFulfilled }: MutationLifecycle<Profile>) {
  try {
    const { data } = await queryFulfilled;
    const status = data.relationshipStatus;
    dispatch(
      profileApi.util.updateQueryData('getSentRequests', undefined, (draft) => {
        if (status === 'none') return draft.filter((r) => r.profile.id !== profileId);
        for (const r of draft) {
          if (r.profile.id === profileId && (status === 'declined' || status === 'blocked')) r.status = status;
        }
      })
    );
  } catch {
    // Errors are surfaced by the caller.
  }
}

export const profileApi = createApi({
  reducerPath: 'profileApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['MyProfile', 'Profile', 'Favourites', 'SentRequests', 'ReceivedRequests'],
  endpoints: (builder) => ({
    getMyProfile: builder.query<Profile, void>({
      query: () => '/profiles/me',
      transformResponse: (response: { success: boolean; data?: BackendProfile; error?: string }) =>
        toProfile(unwrapApiResponse(response)),
      providesTags: ['MyProfile'],
    }),

    getProfile: builder.query<Profile, string>({
      query: (id) => `/profiles/${id}`,
      transformResponse: (response: { success: boolean; data?: BackendProfile; error?: string }) =>
        toProfile(unwrapApiResponse(response)),
      providesTags: (_result, _error, id) => [{ type: 'Profile', id }],
    }),

    updateMyProfile: builder.mutation<Profile, UpdateProfileInput>({
      query: (body) => ({ url: '/profiles/me', method: 'PUT', body }),
      transformResponse: (response: { success: boolean; data?: BackendProfile; error?: string }) =>
        toProfile(unwrapApiResponse(response)),
      invalidatesTags: ['MyProfile'],
      async onQueryStarted(_input, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(profileApi.util.upsertQueryData('getMyProfile', undefined, data));
        } catch {
          // Errors are surfaced by the caller.
        }
      },
    }),

    uploadPhoto: builder.mutation<{ uri: string }, File>({
      query: (file) => {
        const formData = new FormData();
        formData.append('file', file);
        return { url: '/profiles/me/photos', method: 'POST', body: formData };
      },
      transformResponse: (response: { success: boolean; data?: { uri: string }; error?: string }) => {
        const result = unwrapApiResponse(response);
        return { uri: resolveMediaUrl(result.uri) };
      },
      transformErrorResponse: transformApiError,
    }),

    sendRequest: builder.mutation<Profile, string>({
      query: (id) => ({ url: `/profiles/${id}/requests`, method: 'POST' }),
      transformResponse: (response: { success: boolean; data?: BackendProfile; error?: string }) =>
        toProfile(unwrapApiResponse(response)),
      invalidatesTags: (_result, _error, id) => [{ type: 'Profile', id }, 'SentRequests'],
      onQueryStarted: (id, api) => syncProfileFromMutation(id, api),
    }),

    cancelRequest: builder.mutation<Profile, string>({
      query: (id) => ({ url: `/profiles/${id}/requests`, method: 'DELETE' }),
      transformResponse: (response: { success: boolean; data?: BackendProfile; error?: string }) =>
        toProfile(unwrapApiResponse(response)),
      invalidatesTags: (_result, _error, id) => [{ type: 'Profile', id }, 'SentRequests'],
      onQueryStarted: async (id, api) => {
        await Promise.all([
          syncProfileFromMutation(id, api),
          syncCancelledSentRequest(id, api),
        ]);
      },
    }),

    toggleFavourite: builder.mutation<Profile, string>({
      query: (id) => ({ url: `/profiles/${id}/favourite`, method: 'POST' }),
      transformResponse: (response: { success: boolean; data?: BackendProfile; error?: string }) =>
        toProfile(unwrapApiResponse(response)),
      invalidatesTags: (_result, _error, id) => [{ type: 'Profile', id }, 'Favourites'],
      onQueryStarted: (id, api) => syncProfileFromMutation(id, api),
    }),

    getFavourites: builder.query<ProfileSummary[], void>({
      query: () => '/profiles/favourites',
      transformResponse: (response: { success: boolean; data?: BackendProfileSummary[]; error?: string }) =>
        unwrapApiResponse(response).map(toProfileSummary),
      providesTags: ['Favourites'],
    }),

    getSentRequests: builder.query<ConnectionRequest[], void>({
      query: () => '/profiles/requests/sent',
      transformResponse: (response: { success: boolean; data?: ConnectionRequestResponse[]; error?: string }) =>
        unwrapApiResponse(response).map(toConnectionRequest),
      providesTags: ['SentRequests'],
    }),

    getReceivedRequests: builder.query<ConnectionRequest[], void>({
      query: () => '/profiles/requests/received',
      transformResponse: (response: { success: boolean; data?: ConnectionRequestResponse[]; error?: string }) =>
        unwrapApiResponse(response).map(toConnectionRequest),
      providesTags: ['ReceivedRequests'],
    }),

    acceptRequest: builder.mutation<ConnectionRequest, string>({
      query: (requestId) => ({ url: `/profiles/requests/${requestId}/accept`, method: 'POST' }),
      transformResponse: (response: { success: boolean; data?: ConnectionRequestResponse; error?: string }) =>
        toConnectionRequest(unwrapApiResponse(response)),
      // The other profile's relationship status changes too (e.g. to "connected").
      invalidatesTags: (result) => [
        'ReceivedRequests',
        'SentRequests',
        ...(result ? [{ type: 'Profile' as const, id: result.profile.id }] : []),
      ],
      onQueryStarted: (requestId, api) => syncReceivedRequest(requestId, api),
    }),

    declineRequest: builder.mutation<ConnectionRequest, string>({
      query: (requestId) => ({ url: `/profiles/requests/${requestId}/decline`, method: 'POST' }),
      transformResponse: (response: { success: boolean; data?: ConnectionRequestResponse; error?: string }) =>
        toConnectionRequest(unwrapApiResponse(response)),
      // The other profile's relationship status changes too (e.g. to "connected").
      invalidatesTags: (result) => [
        'ReceivedRequests',
        'SentRequests',
        ...(result ? [{ type: 'Profile' as const, id: result.profile.id }] : []),
      ],
      onQueryStarted: (requestId, api) => syncReceivedRequest(requestId, api),
    }),
  }),
});

export const {
  useGetMyProfileQuery,
  useGetProfileQuery,
  useUpdateMyProfileMutation,
  useUploadPhotoMutation,
  useSendRequestMutation,
  useCancelRequestMutation,
  useToggleFavouriteMutation,
  useGetFavouritesQuery,
  useGetSentRequestsQuery,
  useGetReceivedRequestsQuery,
  useAcceptRequestMutation,
  useDeclineRequestMutation,
} = profileApi;
