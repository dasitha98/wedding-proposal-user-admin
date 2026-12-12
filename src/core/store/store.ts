import { configureStore, createListenerMiddleware } from '@reduxjs/toolkit';

import { advertisementsApi } from '../../features/advertisements/data/api/advertisementsApi';
import { adminApi } from '../../features/admin/data/api/adminApi';
import { authApi } from '../../features/auth/data/api/authApi';
import { authReducer } from '../../features/auth/presentation/state/authSlice';
import { discoverApi } from '../../features/discover/data/api/discoverApi';
import { messagesApi } from '../../features/messages/data/api/messagesApi';
import { notificationsApi } from '../../features/notifications/data/api/notificationsApi';
import { profileApi } from '../../features/profile/data/api/profileApi';
import { usersApi } from '../../features/users/data/api/usersApi';
import { safetyApi } from '../../features/safety/data/api/safetyApi';
import { subscriptionApi } from '../../features/subscription/data/api/subscriptionApi';

export function makeStore() {
  /** Discover results are viewer-specific (the backend excludes the signed-in user's own
   * profile), so any cached page must be dropped whenever the signed-in user changes. */
  const viewerChangeListener = createListenerMiddleware();
  viewerChangeListener.startListening({
    predicate: (_action, currentState, previousState) =>
      (currentState as RootState).auth.user?.id !== (previousState as RootState).auth.user?.id,
    effect: (_action, { dispatch }) => {
      dispatch(discoverApi.util.resetApiState());
      dispatch(notificationsApi.util.resetApiState());
      dispatch(subscriptionApi.util.resetApiState());
    },
  });

  return configureStore({
    reducer: {
      auth: authReducer,
      [authApi.reducerPath]: authApi.reducer,
      [profileApi.reducerPath]: profileApi.reducer,
      [discoverApi.reducerPath]: discoverApi.reducer,
      [messagesApi.reducerPath]: messagesApi.reducer,
      [notificationsApi.reducerPath]: notificationsApi.reducer,
      [adminApi.reducerPath]: adminApi.reducer,
      [advertisementsApi.reducerPath]: advertisementsApi.reducer,
      [usersApi.reducerPath]: usersApi.reducer,
      [safetyApi.reducerPath]: safetyApi.reducer,
      [subscriptionApi.reducerPath]: subscriptionApi.reducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().prepend(viewerChangeListener.middleware).concat(
        authApi.middleware,
        profileApi.middleware,
        discoverApi.middleware,
        messagesApi.middleware,
        notificationsApi.middleware,
        adminApi.middleware,
        advertisementsApi.middleware,
        usersApi.middleware,
        safetyApi.middleware,
        subscriptionApi.middleware
      ),
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
