import { createApi } from '@reduxjs/toolkit/query/react';

import { baseQueryWithReauth, transformApiError, unwrapApiResponse, type ApiResponse } from '../../../../core/api/apiClient';
import { toProfileSummary, type BackendProfileSummary } from '../../../../shared/types/ProfileSummary';
import type { ConversationSummary } from '../../domain/entities/ConversationSummary';
import type { ConversationThread, Message } from '../../domain/entities/Message';

interface BackendConversationSummary {
  profileId: string;
  otherParty: BackendProfileSummary;
  lastMessageText: string | null;
  lastMessageAt: string | null;
  isLastMessageMine: boolean;
  isLastMessageRead: boolean;
  unreadCount: number;
  isLocked: boolean;
}

interface BackendMessage {
  id: string;
  text: string;
  senderUserId: string;
  sentAt: string;
  isRead: boolean;
}

interface BackendConversationThread {
  messages: BackendMessage[];
  hasMore: boolean;
  isOtherPartyOnline: boolean;
  otherPartyLastActiveLabel: string;
  otherPartyLastReadAt: string | null;
}

export const MESSAGE_PAGE_SIZE = 30;

function toMessage(m: BackendMessage, currentUserId: string): Message {
  return {
    id: m.id,
    text: m.text,
    sender: m.senderUserId === currentUserId ? 'me' : 'them',
    sentAt: m.sentAt,
    isRead: m.isRead,
  };
}

function toConversationSummary(response: BackendConversationSummary): ConversationSummary {
  return {
    profileId: response.profileId,
    profile: toProfileSummary(response.otherParty),
    lastMessageText: response.lastMessageText,
    lastMessageAt: response.lastMessageAt,
    isLastMessageMine: response.isLastMessageMine,
    isLastMessageRead: response.isLastMessageRead,
    unreadCount: response.unreadCount,
    isLocked: response.isLocked,
  };
}

export const messagesApi = createApi({
  reducerPath: 'messagesApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Conversations', 'Conversation'],
  endpoints: (builder) => ({
    getConversations: builder.query<ConversationSummary[], void>({
      query: () => '/messages/conversations',
      transformResponse: (response: ApiResponse<BackendConversationSummary[]>) =>
        unwrapApiResponse(response).map(toConversationSummary),
      providesTags: ['Conversations'],
    }),

    /** The newest page without `before`; with `before` (a message id), the page of older
     * messages before it. Older pages are fetched on demand by the chat page. */
    getConversation: builder.query<ConversationThread, { profileId: string; currentUserId: string; before?: string }>({
      query: ({ profileId, before }) => ({
        url: `/messages/conversations/${profileId}`,
        params: before ? { before, limit: MESSAGE_PAGE_SIZE } : { limit: MESSAGE_PAGE_SIZE },
      }),
      transformResponse: (response: ApiResponse<BackendConversationThread>, _meta, { currentUserId }) => {
        const thread = unwrapApiResponse(response);
        return {
          messages: thread.messages.map((m) => toMessage(m, currentUserId)),
          hasMore: thread.hasMore,
          isOtherPartyOnline: thread.isOtherPartyOnline,
          otherPartyLastActiveLabel: thread.otherPartyLastActiveLabel,
        };
      },
      transformErrorResponse: transformApiError,
      providesTags: (_result, _error, arg) => [{ type: 'Conversation', id: arg.profileId }],
    }),

    sendMessage: builder.mutation<Message, { profileId: string; text: string; currentUserId: string }>({
      query: ({ profileId, text }) => ({
        url: `/messages/conversations/${profileId}`,
        method: 'POST',
        body: { text },
      }),
      transformResponse: (response: ApiResponse<BackendMessage>, _meta, { currentUserId }) =>
        toMessage(unwrapApiResponse(response), currentUserId),
      transformErrorResponse: transformApiError,
      invalidatesTags: (_result, _error, arg) => [{ type: 'Conversation', id: arg.profileId }, 'Conversations'],
    }),
  }),
});

export const { useGetConversationsQuery, useGetConversationQuery, useLazyGetConversationQuery, useSendMessageMutation } =
  messagesApi;
