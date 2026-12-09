import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';

import { getApiBaseUrl } from '../../../../core/api/apiClient';
import { sessionExpired, tokensRefreshed } from '../../../../core/api/sessionEvents';
import { tokenStorage } from '../../../../core/storage/tokenStorage';
import { isJwtExpired } from '../../../../shared/utils/jwt';
import type { AuthSession } from '../../domain/entities/AuthTokens';
import type { AuthUser } from '../../domain/entities/AuthUser';

type AuthStatus = 'checking' | 'signedOut' | 'signedIn';

interface AuthState {
  status: AuthStatus;
  user: AuthUser | null;
  tokens: { accessToken: string; refreshToken: string } | null;
}

const initialState: AuthState = {
  status: 'checking',
  user: null,
  tokens: null,
};

type HydrateResult =
  | { status: 'signedOut' }
  | { status: 'signedIn'; user: AuthUser; tokens: { accessToken: string; refreshToken: string } };

/**
 * Runs once on page load and restores a session left in localStorage (e.g. the browser was
 * closed without signing out). If the access token has expired meanwhile, it is refreshed
 * *before* the user is shown as signed in, so an expired session never flashes the
 * signed-in UI. Stays 'checking' (layouts show a spinner) until this settles.
 */
export const hydrate = createAsyncThunk<HydrateResult>('auth/hydrate', async () => {
  const stored = tokenStorage.load<AuthUser>();
  if (!stored) return { status: 'signedOut' };

  const keep: HydrateResult = {
    status: 'signedIn',
    user: stored.user,
    tokens: { accessToken: stored.accessToken, refreshToken: stored.refreshToken },
  };
  if (!isJwtExpired(stored.accessToken)) return keep;

  let response: Response;
  try {
    response = await fetch(`${getApiBaseUrl()}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: stored.refreshToken }),
    });
  } catch {
    // Offline / API unreachable: keep the session; the 401 handler in apiClient refreshes later.
    return keep;
  }

  if (response.ok) {
    const body = (await response.json()) as { success: boolean; data?: { accessToken: string; refreshToken: string } };
    if (body.success && body.data) {
      const tokens = { accessToken: body.data.accessToken, refreshToken: body.data.refreshToken };
      tokenStorage.saveTokens(tokens);
      return { status: 'signedIn', user: stored.user, tokens };
    }
  }

  // Server errors / rate limiting say nothing about the session itself.
  if (response.status >= 500 || response.status === 429) return keep;

  // The server rejected the refresh token (expired, revoked, max session age reached).
  tokenStorage.clear();
  return { status: 'signedOut' };
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    sessionEstablished: (state, action: PayloadAction<AuthSession>) => {
      state.status = 'signedIn';
      state.user = action.payload.user;
      state.tokens = action.payload.tokens;
      tokenStorage.save({ ...action.payload.tokens, user: action.payload.user });
    },
    userUpdated: (state, action: PayloadAction<AuthUser>) => {
      state.user = action.payload;
      if (state.tokens) tokenStorage.save({ ...state.tokens, user: action.payload });
    },
    signedOut: (state) => {
      state.status = 'signedOut';
      state.user = null;
      state.tokens = null;
      tokenStorage.clear();
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(hydrate.fulfilled, (state, action) => {
        // Don't overwrite a sign-in/out that happened while hydrate was still waiting on the network.
        if (state.status !== 'checking') return;
        if (action.payload.status === 'signedIn') {
          state.status = 'signedIn';
          state.user = action.payload.user;
          state.tokens = action.payload.tokens;
        } else {
          state.status = 'signedOut';
        }
      })
      .addCase(tokensRefreshed, (state, action) => {
        state.tokens = action.payload;
      })
      .addCase(sessionExpired, (state) => {
        state.status = 'signedOut';
        state.user = null;
        state.tokens = null;
        tokenStorage.clear();
      });
  },
});

export const { sessionEstablished, userUpdated, signedOut } = authSlice.actions;
export const authReducer = authSlice.reducer;
