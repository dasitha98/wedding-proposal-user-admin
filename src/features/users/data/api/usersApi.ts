import { createApi } from '@reduxjs/toolkit/query/react';

import { assertApiSuccess, baseQueryWithReauth, transformApiError, unwrapApiResponse, type ApiResponse } from '../../../../core/api/apiClient';

export interface CurrentUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  createdAt: string;
  /** False for accounts that only sign in with Google — deleting them needs no password. */
  hasPassword: boolean;
}

export const usersApi = createApi({
  reducerPath: 'usersApi',
  baseQuery: baseQueryWithReauth,
  endpoints: (builder) => ({
    getCurrentUser: builder.query<CurrentUser, void>({
      query: () => '/users/me',
      transformResponse: unwrapApiResponse<CurrentUser>,
    }),

    /** Permanently deletes the signed-in account and everything it owns. */
    deleteAccount: builder.mutation<void, { password?: string }>({
      query: (body) => ({ url: '/users/me/delete', method: 'POST', body }),
      transformResponse: (response: ApiResponse<undefined>) => assertApiSuccess(response, 'Failed to delete your account.'),
      transformErrorResponse: transformApiError,
    }),
  }),
});

export const { useGetCurrentUserQuery, useDeleteAccountMutation } = usersApi;
