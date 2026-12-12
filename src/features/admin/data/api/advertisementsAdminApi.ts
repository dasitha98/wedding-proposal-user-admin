import { transformApiError, unwrapApiResponse, type ApiResponse } from '../../../../core/api/apiClient';
import { advertisementsApi } from '../../../advertisements/data/api/advertisementsApi';
import type { AdminAdvertisement, AdvertisementInput } from '../../../advertisements/domain/entities/Advertisement';
import { adminApi } from './adminApi';

/** Super admins only (the API refuses everyone else). */

type Lifecycle = { dispatch: (action: unknown) => unknown; queryFulfilled: Promise<unknown> };

/** The member menu reads ads through its own API, so its cached list is refreshed too. */
async function refreshMemberAds(_arg: unknown, { dispatch, queryFulfilled }: Lifecycle) {
  try {
    await queryFulfilled;
    dispatch(advertisementsApi.util.invalidateTags(['Advertisements']));
  } catch {
    // Errors are surfaced by the caller.
  }
}

const advertisementsAdminApi = adminApi.enhanceEndpoints({ addTagTypes: ['AdminAdvertisement'] }).injectEndpoints({
  endpoints: (builder) => ({
    adminListAdvertisements: builder.query<AdminAdvertisement[], void>({
      query: () => ({ url: '/admin/advertisements' }),
      transformResponse: unwrapApiResponse<AdminAdvertisement[]>,
      transformErrorResponse: transformApiError,
      providesTags: ['AdminAdvertisement'],
    }),
    adminCreateAdvertisement: builder.mutation<AdminAdvertisement, AdvertisementInput>({
      query: (body) => ({ url: '/admin/advertisements', method: 'POST', body }),
      transformResponse: unwrapApiResponse<AdminAdvertisement>,
      transformErrorResponse: transformApiError,
      invalidatesTags: (_r, error) => (error ? [] : ['AdminAdvertisement', 'AdminAuditLog']),
      onQueryStarted: refreshMemberAds,
    }),
    adminUpdateAdvertisement: builder.mutation<AdminAdvertisement, { id: string; input: AdvertisementInput }>({
      query: ({ id, input }) => ({ url: `/admin/advertisements/${id}`, method: 'PUT', body: input }),
      transformResponse: unwrapApiResponse<AdminAdvertisement>,
      transformErrorResponse: transformApiError,
      invalidatesTags: (_r, error) => (error ? [] : ['AdminAdvertisement', 'AdminAuditLog']),
      onQueryStarted: refreshMemberAds,
    }),
    adminDeleteAdvertisement: builder.mutation<void, string>({
      query: (id) => ({ url: `/admin/advertisements/${id}`, method: 'DELETE' }),
      transformResponse: (response: ApiResponse<undefined>) => {
        if (!response.success) throw new Error(response.error ?? 'Request failed.');
      },
      transformErrorResponse: transformApiError,
      invalidatesTags: (_r, error) => (error ? [] : ['AdminAdvertisement', 'AdminAuditLog']),
      onQueryStarted: refreshMemberAds,
    }),
    /** Uploads an ad image and returns its public URL, to save as the ad's imageUrl. */
    adminUploadAdvertisementImage: builder.mutation<{ url: string }, File>({
      query: (file) => {
        const formData = new FormData();
        formData.append('file', file);
        return { url: '/admin/advertisements/images', method: 'POST', body: formData };
      },
      transformResponse: unwrapApiResponse<{ url: string }>,
      transformErrorResponse: transformApiError,
    }),
  }),
});

export const {
  useAdminListAdvertisementsQuery,
  useAdminCreateAdvertisementMutation,
  useAdminUpdateAdvertisementMutation,
  useAdminDeleteAdvertisementMutation,
  useAdminUploadAdvertisementImageMutation,
} = advertisementsAdminApi;
