import { createApi } from '@reduxjs/toolkit/query/react';

import { baseQueryWithReauth, transformApiError, unwrapApiResponse } from '../../../../core/api/apiClient';
import type { Advertisement } from '../../domain/entities/Advertisement';

/** The live ads for the left menu. Open to guests; managing them is in the admin API. */
export const advertisementsApi = createApi({
  reducerPath: 'advertisementsApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Advertisements'],
  endpoints: (builder) => ({
    getAdvertisements: builder.query<Advertisement[], void>({
      query: () => ({ url: '/advertisements' }),
      transformResponse: unwrapApiResponse<Advertisement[]>,
      transformErrorResponse: transformApiError,
      providesTags: ['Advertisements'],
    }),
  }),
});

export const { useGetAdvertisementsQuery } = advertisementsApi;
