import { useCallback, useEffect, useState } from 'react';
import { api, ApiError } from '../services/api';
import type { LoginRequest, Profile, SignupRequest } from '../services/api';

/**
 * Cookie-backed auth. The httpOnly JWT cookie is the ONLY session state —
 * it's invisible to JS by design, so there is no client-side profile id to
 * store. We learn "am I logged in" by calling GET /auth/me once on mount.
 */
export function useAuth() {
  const [user, setUser] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const me = await api.getMe();
      setUser(me);
      return me;
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setUser(null);
        return null;
      }
      // Network/other errors: treat as logged-out so the app still renders.
      setUser(null);
      return null;
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      await refresh();
      if (active) setIsLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [refresh]);

  const login = useCallback(
    async (body: LoginRequest) => {
      const profile = await api.login(body);
      setUser(profile);
      return profile;
    },
    []
  );

  const signup = useCallback(
    async (body: SignupRequest) => {
      const profile = await api.signup(body);
      setUser(profile);
      return profile;
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      await api.logout();
    } finally {
      setUser(null);
    }
  }, []);

  return { user, isLoading, login, signup, logout, refresh, setUser };
}
