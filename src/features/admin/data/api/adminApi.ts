import { createApi } from '@reduxjs/toolkit/query/react';

import { baseQueryWithReauth, transformApiError, unwrapApiResponse, type ApiResponse } from '../../../../core/api/apiClient';

export interface AdminPagedResponse<T> {
  items: T[];
  totalCount: number;
  totalPages: number;
  page: number;
  pageSize: number;
}

export interface AdminUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  emailConfirmed: boolean;
  isLockedOut: boolean;
  createdAt: string;
  lastActiveAt: string | null;
  roles: string[];
  profileId: string | null;
}

export interface AdminUpdateUserInput {
  firstName?: string;
  lastName?: string;
  email?: string;
  emailConfirmed?: boolean;
  isLockedOut?: boolean;
  roles?: string[];
}

export interface AdminCreateUserInput {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  roles?: string[];
}

export interface AdminRole {
  id: string;
  name: string;
}

export interface AdminProfileSummary {
  id: string;
  userId: string;
  fullName: string;
  email: string;
  gender: 'male' | 'female';
  age: number;
  religion: string;
  city: string;
  country: string;
  isGold: boolean;
  photoCount: number;
  createdAt: string;
}

export interface AdminBasicInfo {
  gender: 'male' | 'female';
  race: string;
  religion: string;
  caste: string;
  maritalStatus: string;
  heightLabel: string;
}
export interface AdminEducation {
  qualification: string;
  qualificationStatus: string;
}
export interface AdminProfession {
  jobStatus: string;
  occupation: string;
  incomeRange: string;
}
export interface AdminResidency {
  city: string;
  district: string;
  country: string;
}
export interface AdminFamily {
  fatherOccupation: string | null;
  motherOccupation: string | null;
  siblingCount: number;
}
export interface AdminLifestyle {
  smoking: string;
  alcohol: string;
}
export interface AdminAssets {
  status: string;
}
export interface AdminVerification {
  phoneVerified: boolean;
  emailVerified: boolean;
  identityVerified: boolean;
  photoVerified: boolean;
  professionVerified: boolean;
  educationVerified: boolean;
}
export interface AdminPhoto {
  id: string;
  uri: string;
  isBlurred: boolean;
  order: number;
}
export interface AdminSibling {
  id: string;
  relationship: string;
  maritalStatus: string;
  occupation: string | null;
}

export interface AdminProfileDetail {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  dateOfBirth: string;
  age: number;
  managedBy: 'self' | 'parent' | 'guardian' | null;
  aboutMe: string | null;
  hobbies: string[];
  interests: string[];
  isGold: boolean;
  createdAt: string;
  updatedAt: string;
  basicInfo: AdminBasicInfo;
  education: AdminEducation;
  profession: AdminProfession;
  residency: AdminResidency;
  family: AdminFamily;
  lifestyle: AdminLifestyle;
  assets: AdminAssets;
  verification: AdminVerification;
  photos: AdminPhoto[];
  siblings: AdminSibling[];
}

export interface AdminUpdateProfileInput {
  firstName?: string;
  lastName?: string;
  dateOfBirth?: string;
  managedBy?: 'self' | 'parent' | 'guardian';
  aboutMe?: string;
  hobbies?: string[];
  interests?: string[];
  basicInfo?: Partial<AdminBasicInfo>;
  education?: Partial<AdminEducation>;
  profession?: Partial<AdminProfession>;
  residency?: Partial<AdminResidency>;
  family?: Partial<AdminFamily> & { siblings?: AdminSiblingInput[] };
  lifestyle?: Partial<AdminLifestyle>;
  assets?: Partial<AdminAssets>;
  isGold?: boolean;
  verification?: AdminVerification;
}

export interface AdminSiblingInput {
  relationship: string;
  maritalStatus: string;
  occupation?: string | null;
}

export interface AdminCreateProfileInput {
  userId: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
}

export type AdminConnectionStatus = 'sent' | 'accepted' | 'declined';

export interface AdminConnectionRequest {
  id: string;
  requesterUserId: string;
  requesterName: string;
  targetUserId: string;
  targetName: string;
  status: AdminConnectionStatus;
  declineCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface AdminFavourite {
  id: string;
  userId: string;
  userName: string;
  targetProfileId: string;
  targetProfileName: string;
  createdAt: string;
}

export interface AdminConversation {
  id: string;
  userAId: string;
  userAName: string;
  userBId: string;
  userBName: string;
  createdAt: string;
  messageCount: number;
}

export interface AdminMessage {
  id: string;
  conversationId: string;
  senderUserId: string;
  senderName: string;
  text: string;
  sentAt: string;
}

export interface AdminRefreshToken {
  id: string;
  userId: string;
  userEmail: string;
  expiresAt: string;
  createdAt: string;
  revokedAt: string | null;
  isActive: boolean;
}

export interface AdminOtp {
  id: string;
  email: string;
  expiresAt: string;
  resendAvailableAt: string;
  attemptsRemaining: number;
  consumedAt: string | null;
  type: 'PasswordReset' | 'EmailVerification';
}

export type AdminReportStatus = 'open' | 'resolved' | 'dismissed';
export type AdminReportReason =
  | 'fakeProfile'
  | 'inappropriateContent'
  | 'harassment'
  | 'spam'
  | 'scam'
  | 'underage'
  | 'other';

export interface AdminReport {
  id: string;
  reporterUserId: string;
  reporterName: string;
  /** Null once that account has been deleted. */
  reporterEmail: string | null;
  reportedUserId: string;
  reportedName: string;
  reportedEmail: string | null;
  reportedProfileId: string;
  reportedAccountExists: boolean;
  reportedIsLockedOut: boolean;
  reportsAgainstUserCount: number;
  reason: AdminReportReason;
  details: string | null;
  messageId: string | null;
  messageText: string | null;
  status: AdminReportStatus;
  createdAt: string;
  reviewedAt: string | null;
  reviewedByName: string | null;
  resolutionNote: string | null;
}

export interface AdminUpdateReportInput {
  status: AdminReportStatus;
  note?: string;
  /** Also suspend the reported account (locks it and ends its sessions). */
  suspendUser?: boolean;
}

export interface AdminAuditLog {
  id: string;
  actorUserId: string;
  actorEmail: string;
  /** "{Controller}.{Action}", e.g. "AdminUsers.Update". */
  action: string;
  httpMethod: string;
  path: string;
  entityId: string | null;
  targetLabel: string | null;
  /** Request body as JSON, passwords redacted. */
  details: string | null;
  ipAddress: string | null;
  createdAt: string;
}

export type AdminPaymentStatus = 'pending' | 'paid' | 'failed' | 'cancelled';
export type AdminPaymentMethod = 'card' | 'bankTransfer';

/** A Gold payment as the admin sees it, including a short-lived signed link to the bank slip. */
export interface AdminPayment {
  id: string;
  userId: string;
  userEmail: string | null;
  userName: string | null;
  orderReference: string;
  planCode: string;
  months: number;
  amount: number;
  currency: string;
  status: AdminPaymentStatus;
  method: AdminPaymentMethod;
  gateway: string;
  gatewayReference: string | null;
  note: string | null;
  subscriptionId: string | null;
  confirmedByUserId: string | null;
  createdAt: string;
  paidAt: string | null;
  slipUrl: string | null;
  slipFileName: string | null;
  slipContentType: string | null;
  slipUploadedAt: string | null;
  isAwaitingReview: boolean;
  rejectionReason: string | null;
}

export interface AdminPaymentListParams extends ListParams {
  status?: AdminPaymentStatus;
  method?: AdminPaymentMethod;
  /** true: the review queue (pending with a slip), oldest slip first. */
  awaitingReview?: boolean;
}

interface ListParams {
  search?: string;
  page?: number;
  pageSize?: number;
}

function listQuery(params: ListParams) {
  const query: Record<string, string> = {};
  if (params.search) query.search = params.search;
  if (params.page) query.page = String(params.page);
  if (params.pageSize) query.pageSize = String(params.pageSize);
  return query;
}

const voidResponse = (response: ApiResponse<undefined>) => {
  if (!response.success) throw new Error(response.error ?? 'Request failed.');
};

export const adminApi = createApi({
  reducerPath: 'adminApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: [
    'AdminUser',
    'AdminRole',
    'AdminProfile',
    'AdminConnectionRequest',
    'AdminFavourite',
    'AdminConversation',
    'AdminMessage',
    'AdminRefreshToken',
    'AdminOtp',
    'AdminReport',
    'AdminAuditLog',
    'AdminPayment',
  ],
  endpoints: (builder) => ({
    // Users
    adminListUsers: builder.query<AdminPagedResponse<AdminUser>, ListParams>({
      query: (params) => ({ url: '/admin/users', params: listQuery(params) }),
      transformResponse: unwrapApiResponse<AdminPagedResponse<AdminUser>>,
      providesTags: (result) =>
        result
          ? [...result.items.map((u) => ({ type: 'AdminUser' as const, id: u.id })), { type: 'AdminUser', id: 'LIST' }]
          : [{ type: 'AdminUser', id: 'LIST' }],
    }),
    adminGetUser: builder.query<AdminUser, string>({
      query: (id) => ({ url: `/admin/users/${id}` }),
      transformResponse: unwrapApiResponse<AdminUser>,
      providesTags: (_r, _e, id) => [{ type: 'AdminUser', id }],
    }),
    adminCreateUser: builder.mutation<AdminUser, AdminCreateUserInput>({
      query: (body) => ({ url: '/admin/users', method: 'POST', body }),
      transformResponse: unwrapApiResponse<AdminUser>,
      invalidatesTags: [{ type: 'AdminUser', id: 'LIST' }],
    }),
    adminUpdateUser: builder.mutation<AdminUser, { id: string; input: AdminUpdateUserInput }>({
      query: ({ id, input }) => ({ url: `/admin/users/${id}`, method: 'PUT', body: input }),
      transformResponse: unwrapApiResponse<AdminUser>,
      invalidatesTags: (_r, _e, { id }) => [{ type: 'AdminUser', id }, { type: 'AdminUser', id: 'LIST' }],
      // Write the saved user into the cache right away so the form doesn't flash its old state
      // between the save spinner stopping and the invalidated query refetching.
      async onQueryStarted({ id }, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(adminApi.util.upsertQueryData('adminGetUser', id, data));
        } catch {
          // Errors are surfaced by the caller.
        }
      },
    }),
    adminDeleteUser: builder.mutation<void, string>({
      query: (id) => ({ url: `/admin/users/${id}`, method: 'DELETE' }),
      transformResponse: voidResponse,
      invalidatesTags: [{ type: 'AdminUser', id: 'LIST' }],
    }),

    // Roles
    adminListRoles: builder.query<AdminRole[], void>({
      query: () => ({ url: '/admin/roles' }),
      transformResponse: unwrapApiResponse<AdminRole[]>,
      providesTags: [{ type: 'AdminRole', id: 'LIST' }],
    }),

    // Profiles
    adminListProfiles: builder.query<AdminPagedResponse<AdminProfileSummary>, ListParams>({
      query: (params) => ({ url: '/admin/profiles', params: listQuery(params) }),
      transformResponse: unwrapApiResponse<AdminPagedResponse<AdminProfileSummary>>,
      providesTags: (result) =>
        result
          ? [...result.items.map((p) => ({ type: 'AdminProfile' as const, id: p.id })), { type: 'AdminProfile', id: 'LIST' }]
          : [{ type: 'AdminProfile', id: 'LIST' }],
    }),
    adminCreateProfile: builder.mutation<AdminProfileDetail, AdminCreateProfileInput>({
      query: (body) => ({ url: '/admin/profiles', method: 'POST', body }),
      transformResponse: unwrapApiResponse<AdminProfileDetail>,
      invalidatesTags: [{ type: 'AdminProfile', id: 'LIST' }, { type: 'AdminUser', id: 'LIST' }],
    }),
    adminGetProfile: builder.query<AdminProfileDetail, string>({
      query: (id) => ({ url: `/admin/profiles/${id}` }),
      transformResponse: unwrapApiResponse<AdminProfileDetail>,
      providesTags: (_r, _e, id) => [{ type: 'AdminProfile', id }],
    }),
    adminUpdateProfile: builder.mutation<AdminProfileDetail, { id: string; input: AdminUpdateProfileInput }>({
      query: ({ id, input }) => ({ url: `/admin/profiles/${id}`, method: 'PUT', body: input }),
      transformResponse: unwrapApiResponse<AdminProfileDetail>,
      invalidatesTags: (_r, _e, { id }) => [{ type: 'AdminProfile', id }, { type: 'AdminProfile', id: 'LIST' }],
      async onQueryStarted({ id }, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(adminApi.util.upsertQueryData('adminGetProfile', id, data));
        } catch {
          // Errors are surfaced by the caller.
        }
      },
    }),
    adminDeleteProfile: builder.mutation<void, string>({
      query: (id) => ({ url: `/admin/profiles/${id}`, method: 'DELETE' }),
      transformResponse: voidResponse,
      invalidatesTags: [{ type: 'AdminProfile', id: 'LIST' }, { type: 'AdminUser', id: 'LIST' }],
    }),
    adminDeleteProfilePhoto: builder.mutation<void, { profileId: string; photoId: string }>({
      query: ({ profileId, photoId }) => ({ url: `/admin/profiles/${profileId}/photos/${photoId}`, method: 'DELETE' }),
      transformResponse: voidResponse,
      invalidatesTags: (_r, _e, { profileId }) => [{ type: 'AdminProfile', id: profileId }],
      async onQueryStarted({ profileId, photoId }, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(
            adminApi.util.updateQueryData('adminGetProfile', profileId, (draft) => {
              draft.photos = draft.photos.filter((p) => p.id !== photoId);
            })
          );
        } catch {
          // Errors are surfaced by the caller.
        }
      },
    }),

    // Connection requests
    adminListConnectionRequests: builder.query<AdminPagedResponse<AdminConnectionRequest>, ListParams>({
      query: (params) => ({ url: '/admin/connection-requests', params: listQuery(params) }),
      transformResponse: unwrapApiResponse<AdminPagedResponse<AdminConnectionRequest>>,
      providesTags: [{ type: 'AdminConnectionRequest', id: 'LIST' }],
    }),
    adminUpdateConnectionRequestStatus: builder.mutation<AdminConnectionRequest, { id: string; status: AdminConnectionStatus }>({
      query: ({ id, status }) => ({ url: `/admin/connection-requests/${id}/status`, method: 'PUT', body: { status } }),
      transformResponse: unwrapApiResponse<AdminConnectionRequest>,
      invalidatesTags: [{ type: 'AdminConnectionRequest', id: 'LIST' }],
    }),
    adminDeleteConnectionRequest: builder.mutation<void, string>({
      query: (id) => ({ url: `/admin/connection-requests/${id}`, method: 'DELETE' }),
      transformResponse: voidResponse,
      invalidatesTags: [{ type: 'AdminConnectionRequest', id: 'LIST' }],
    }),

    // Favourites
    adminListFavourites: builder.query<AdminPagedResponse<AdminFavourite>, ListParams>({
      query: (params) => ({ url: '/admin/favourites', params: listQuery(params) }),
      transformResponse: unwrapApiResponse<AdminPagedResponse<AdminFavourite>>,
      providesTags: [{ type: 'AdminFavourite', id: 'LIST' }],
    }),
    adminDeleteFavourite: builder.mutation<void, string>({
      query: (id) => ({ url: `/admin/favourites/${id}`, method: 'DELETE' }),
      transformResponse: voidResponse,
      invalidatesTags: [{ type: 'AdminFavourite', id: 'LIST' }],
    }),

    // Conversations & messages
    adminListConversations: builder.query<AdminPagedResponse<AdminConversation>, ListParams>({
      query: (params) => ({ url: '/admin/conversations', params: listQuery(params) }),
      transformResponse: unwrapApiResponse<AdminPagedResponse<AdminConversation>>,
      providesTags: [{ type: 'AdminConversation', id: 'LIST' }],
    }),
    adminDeleteConversation: builder.mutation<void, string>({
      query: (id) => ({ url: `/admin/conversations/${id}`, method: 'DELETE' }),
      transformResponse: voidResponse,
      invalidatesTags: [{ type: 'AdminConversation', id: 'LIST' }],
    }),
    adminListMessages: builder.query<AdminPagedResponse<AdminMessage>, { conversationId: string } & ListParams>({
      query: ({ conversationId, ...params }) => ({ url: `/admin/conversations/${conversationId}/messages`, params: listQuery(params) }),
      transformResponse: unwrapApiResponse<AdminPagedResponse<AdminMessage>>,
      providesTags: [{ type: 'AdminMessage', id: 'LIST' }],
    }),
    adminDeleteMessage: builder.mutation<void, string>({
      query: (id) => ({ url: `/admin/messages/${id}`, method: 'DELETE' }),
      transformResponse: voidResponse,
      invalidatesTags: [{ type: 'AdminMessage', id: 'LIST' }],
    }),

    // Security: refresh tokens & OTPs
    adminListRefreshTokens: builder.query<AdminPagedResponse<AdminRefreshToken>, ListParams>({
      query: (params) => ({ url: '/admin/refresh-tokens', params: listQuery(params) }),
      transformResponse: unwrapApiResponse<AdminPagedResponse<AdminRefreshToken>>,
      providesTags: [{ type: 'AdminRefreshToken', id: 'LIST' }],
    }),
    adminDeleteRefreshToken: builder.mutation<void, string>({
      query: (id) => ({ url: `/admin/refresh-tokens/${id}`, method: 'DELETE' }),
      transformResponse: voidResponse,
      invalidatesTags: [{ type: 'AdminRefreshToken', id: 'LIST' }],
    }),
    adminListPasswordResetOtps: builder.query<AdminPagedResponse<AdminOtp>, ListParams>({
      query: (params) => ({ url: '/admin/otps/password-reset', params: listQuery(params) }),
      transformResponse: unwrapApiResponse<AdminPagedResponse<AdminOtp>>,
      providesTags: [{ type: 'AdminOtp', id: 'PASSWORD_RESET_LIST' }],
    }),
    adminDeletePasswordResetOtp: builder.mutation<void, string>({
      query: (id) => ({ url: `/admin/otps/password-reset/${id}`, method: 'DELETE' }),
      transformResponse: voidResponse,
      invalidatesTags: [{ type: 'AdminOtp', id: 'PASSWORD_RESET_LIST' }],
    }),
    adminListEmailVerificationOtps: builder.query<AdminPagedResponse<AdminOtp>, ListParams>({
      query: (params) => ({ url: '/admin/otps/email-verification', params: listQuery(params) }),
      transformResponse: unwrapApiResponse<AdminPagedResponse<AdminOtp>>,
      providesTags: [{ type: 'AdminOtp', id: 'EMAIL_VERIFICATION_LIST' }],
    }),
    adminDeleteEmailVerificationOtp: builder.mutation<void, string>({
      query: (id) => ({ url: `/admin/otps/email-verification/${id}`, method: 'DELETE' }),
      transformResponse: voidResponse,
      invalidatesTags: [{ type: 'AdminOtp', id: 'EMAIL_VERIFICATION_LIST' }],
    }),

    // Reports (moderation queue)
    adminListReports: builder.query<AdminPagedResponse<AdminReport>, ListParams & { status?: AdminReportStatus }>({
      query: ({ status, ...params }) => ({
        url: '/admin/reports',
        params: status ? { ...listQuery(params), status } : listQuery(params),
      }),
      transformResponse: unwrapApiResponse<AdminPagedResponse<AdminReport>>,
      providesTags: [{ type: 'AdminReport', id: 'LIST' }],
    }),
    adminUpdateReport: builder.mutation<AdminReport, { id: string; input: AdminUpdateReportInput }>({
      query: ({ id, input }) => ({ url: `/admin/reports/${id}`, method: 'PUT', body: input }),
      transformResponse: unwrapApiResponse<AdminReport>,
      transformErrorResponse: transformApiError,
      // Suspending from a report changes the user list too.
      invalidatesTags: [
        { type: 'AdminReport', id: 'LIST' },
        { type: 'AdminUser', id: 'LIST' },
        { type: 'AdminAuditLog', id: 'LIST' },
      ],
    }),
    adminDeleteReport: builder.mutation<void, string>({
      query: (id) => ({ url: `/admin/reports/${id}`, method: 'DELETE' }),
      transformResponse: voidResponse,
      transformErrorResponse: transformApiError,
      invalidatesTags: [
        { type: 'AdminReport', id: 'LIST' },
        { type: 'AdminAuditLog', id: 'LIST' },
      ],
    }),

    // Payments (bank-slip review)
    adminListPayments: builder.query<AdminPagedResponse<AdminPayment>, AdminPaymentListParams>({
      query: ({ status, method, awaitingReview, ...params }) => {
        const query = listQuery(params);
        if (status) query.status = status;
        if (method) query.method = method;
        if (awaitingReview !== undefined) query.awaitingReview = String(awaitingReview);
        return { url: '/admin/subscriptions/payments', params: query };
      },
      transformResponse: unwrapApiResponse<AdminPagedResponse<AdminPayment>>,
      providesTags: [{ type: 'AdminPayment', id: 'LIST' }],
    }),
    adminConfirmPayment: builder.mutation<AdminPayment, { id: string; reference?: string; note?: string }>({
      query: ({ id, ...body }) => ({ url: `/admin/subscriptions/payments/${id}/confirm`, method: 'POST', body }),
      transformResponse: unwrapApiResponse<AdminPayment>,
      transformErrorResponse: transformApiError,
      // Confirming makes the member Gold.
      invalidatesTags: [
        { type: 'AdminPayment', id: 'LIST' },
        { type: 'AdminProfile', id: 'LIST' },
        { type: 'AdminAuditLog', id: 'LIST' },
      ],
    }),
    adminRejectPayment: builder.mutation<AdminPayment, { id: string; note: string }>({
      query: ({ id, note }) => ({ url: `/admin/subscriptions/payments/${id}/reject`, method: 'POST', body: { note } }),
      transformResponse: unwrapApiResponse<AdminPayment>,
      transformErrorResponse: transformApiError,
      invalidatesTags: [
        { type: 'AdminPayment', id: 'LIST' },
        { type: 'AdminAuditLog', id: 'LIST' },
      ],
    }),

    // Audit log (read-only)
    adminListAuditLogs: builder.query<AdminPagedResponse<AdminAuditLog>, ListParams>({
      query: (params) => ({ url: '/admin/audit-logs', params: listQuery(params) }),
      transformResponse: unwrapApiResponse<AdminPagedResponse<AdminAuditLog>>,
      providesTags: [{ type: 'AdminAuditLog', id: 'LIST' }],
    }),
  }),
});

export const {
  useAdminListUsersQuery,
  useAdminGetUserQuery,
  useAdminCreateUserMutation,
  useAdminUpdateUserMutation,
  useAdminDeleteUserMutation,
  useAdminListRolesQuery,
  useAdminListProfilesQuery,
  useAdminCreateProfileMutation,
  useAdminGetProfileQuery,
  useAdminUpdateProfileMutation,
  useAdminDeleteProfileMutation,
  useAdminDeleteProfilePhotoMutation,
  useAdminListConnectionRequestsQuery,
  useAdminUpdateConnectionRequestStatusMutation,
  useAdminDeleteConnectionRequestMutation,
  useAdminListFavouritesQuery,
  useAdminDeleteFavouriteMutation,
  useAdminListConversationsQuery,
  useAdminDeleteConversationMutation,
  useAdminListMessagesQuery,
  useAdminDeleteMessageMutation,
  useAdminListRefreshTokensQuery,
  useAdminDeleteRefreshTokenMutation,
  useAdminListPasswordResetOtpsQuery,
  useAdminDeletePasswordResetOtpMutation,
  useAdminListEmailVerificationOtpsQuery,
  useAdminDeleteEmailVerificationOtpMutation,
  useAdminListReportsQuery,
  useAdminUpdateReportMutation,
  useAdminDeleteReportMutation,
  useAdminListAuditLogsQuery,
  useAdminListPaymentsQuery,
  useAdminConfirmPaymentMutation,
  useAdminRejectPaymentMutation,
} = adminApi;