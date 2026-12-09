import { createApi } from '@reduxjs/toolkit/query/react';

import {
  assertApiSuccess,
  baseQueryWithReauth,
  transformApiError,
  unwrapApiResponse,
  type ApiResponse,
} from '../../../../core/api/apiClient';
import type { NotificationPage } from '../../domain/entities/AppNotification';

export const NOTIFICATION_PAGE_SIZE = 30;

export const notificationsApi = createApi({
  reducerPath: 'notificationsApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Notifications', 'UnreadCount'],
  endpoints: (builder) => ({
    /** The newest page without `before`; with `before` (a notification id), the page after it. */
    getNotifications: builder.query<NotificationPage, { before?: string } | void>({
      query: (arg) => ({
        url: '/notifications',
        params: arg?.before ? { before: arg.before, limit: NOTIFICATION_PAGE_SIZE } : { limit: NOTIFICATION_PAGE_SIZE },
      }),
      transformResponse: (response: ApiResponse<NotificationPage>) => unwrapApiResponse(response),
      transformErrorResponse: transformApiError,
      providesTags: ['Notifications'],
    }),

    getUnreadCount: builder.query<number, void>({
      query: () => '/notifications/unread-count',
      transformResponse: (response: ApiResponse<{ unreadCount: number }>) => unwrapApiResponse(response).unreadCount,
      providesTags: ['UnreadCount'],
    }),

    markNotificationRead: builder.mutation<void, string>({
      query: (id) => ({ url: `/notifications/${id}/read`, method: 'POST' }),
      transformResponse: (response: ApiResponse<undefined>) => assertApiSuccess(response, 'Could not update the notification.'),
      transformErrorResponse: transformApiError,
      invalidatesTags: ['Notifications', 'UnreadCount'],
    }),

    markAllNotificationsRead: builder.mutation<void, void>({
      query: () => ({ url: '/notifications/read-all', method: 'POST' }),
      transformResponse: (response: ApiResponse<undefined>) => assertApiSuccess(response, 'Could not update notifications.'),
      transformErrorResponse: transformApiError,
      invalidatesTags: ['Notifications', 'UnreadCount'],
    }),
  }),
});

export const {
  useGetNotificationsQuery,
  useLazyGetNotificationsQuery,
  useGetUnreadCountQuery,
  useMarkNotificationReadMutation,
  useMarkAllNotificationsReadMutation,
} = notificationsApi;
