import { AuthProvider } from "ra-core";

// Helper function to get login URL from OAuth provider
const getLoginUrl = (): string => {
  const AUTH_BASE_URL = import.meta.env.VITE_WOXWARE_AUTH_BASE_URL || "https://stage-identity.woxware.io";
  const clientId = import.meta.env.VITE_APP_ID;
  const redirectUri = `${window.location.origin}/callback`;
  const scope = "openid profile email";

  const loginUrl = new URL(AUTH_BASE_URL);
  loginUrl.searchParams.set("client_id", clientId);
  loginUrl.searchParams.set("response_type", "code");
  loginUrl.searchParams.set("scope", scope);
  loginUrl.searchParams.set("redirect_uri", redirectUri);
  
  return loginUrl.toString();
};

// Helper to check if we're already on a login/redirect page
const isOnAuthPage = (): boolean => {
  const currentUrl = window.location.href;
  return (
    currentUrl.includes('stage-identity.woxware.io') ||
    currentUrl.includes('stage-id.woxware.io') ||
    currentUrl.includes('/callback')
  );
};

// Cookie-based authentication check
// HttpOnly cookies are automatically sent with credentials: "include"
const checkAuthStatus = async (): Promise<{ authenticated: boolean; redirect?: string }> => {
  try {
    const response = await fetch("/api/me", {
      method: "GET",
      credentials: "include", // Automatically sends HttpOnly cookies
    });
    
    if (response.ok) {
      return { authenticated: true };
    }
    
    // If not authenticated, try to get redirect URL from response
    if (response.status === 401 || response.status === 404) {
      try {
        const data = await response.json();
        return {
          authenticated: false,
          redirect: data.redirect,
        };
      } catch (e) {
        // Response is not JSON, generate redirect URL
        return {
          authenticated: false,
          redirect: getLoginUrl(),
        };
      }
    }
    
    return { authenticated: false, redirect: getLoginUrl() };
  } catch (e) {
    console.warn("Auth check failed:", e);
    return { authenticated: false, redirect: getLoginUrl() };
  }
};

// Fetch user context from cookie via API
// The cookie is HttpOnly, so we must fetch it from the backend
const fetchUserContext = async (): Promise<{ id: string; email: string; fullName?: string; avatar?: string; permissions?: string[] } | null> => {
  try {
    const response = await fetch("/api/me", {
      credentials: "include", // Sends HttpOnly cookies automatically
    });
    
    if (!response.ok) {
      // If not authenticated, check for redirect
      if (response.status === 401 || response.status === 404) {
        try {
          const data = await response.json();
          if (data.redirect && !isOnAuthPage()) {
            window.location.href = data.redirect;
          }
        } catch (e) {
          if (!isOnAuthPage()) {
            window.location.href = getLoginUrl();
          }
        }
      }
      return null;
    }
    
    const responseData = await response.json();
    // /api/me returns { success: true, data: { id, email, name, permissions } }
    const userInfo = responseData.data || responseData;
    
    return {
      id: userInfo.id || userInfo.sub || "",
      email: userInfo.email || "",
      fullName: userInfo.name || userInfo.preferred_username || userInfo.email || "",
      avatar: userInfo.avatar,
      permissions: userInfo.permissions || [],
    };
  } catch (e) {
    console.warn("Could not fetch user info:", e);
    return null;
  }
};

export const authProvider: AuthProvider = {
  login: async () => {
    // Login is handled via OAuth flow through redirect
    // If this method is called, redirect to OAuth provider
    if (!isOnAuthPage()) {
      window.location.href = getLoginUrl();
    }
    // Return a promise that never resolves to prevent React-Admin from rendering
    return new Promise(() => {});
  },
  
  logout: async () => {
    // Clear HttpOnly cookies via API endpoint
    try {
      await fetch("/api/logout", {
        method: "POST",
        credentials: "include", // Send cookies to logout endpoint
      });
    } catch (e) {
      console.warn("Logout endpoint error:", e);
    }
    
    // Redirect to login page
    if (!isOnAuthPage()) {
      window.location.href = getLoginUrl();
    }
    
    // Return a promise that never resolves to prevent React-Admin from rendering
    return new Promise(() => {});
  },
  
  checkError: (error: any) => {
    // Handle 401 errors - redirect to login if redirect URL is provided
    if (error?.status === 401 || error?.statusCode === 401) {
      const body = error?.body || error?.json || {};
      if (body.redirect && !isOnAuthPage()) {
        window.location.href = body.redirect;
        return Promise.reject();
      }
      // If no redirect URL, generate one
      if (!isOnAuthPage()) {
        window.location.href = getLoginUrl();
        return Promise.reject();
      }
    }
    return Promise.resolve();
  },
  
  checkAuth: async () => {
    // Check authentication status via cookie-based API call
    const { authenticated, redirect } = await checkAuthStatus();
    
    if (authenticated) {
      return Promise.resolve();
    }
    
    // Not authenticated - redirect to login
    if (redirect && !isOnAuthPage()) {
      window.location.href = redirect;
      // Return a promise that never resolves to prevent React-Admin from rendering
      return new Promise(() => {});
    }
    
    return Promise.reject();
  },
  
  getPermissions: async () => {
    // Fetch permissions from user context cookie
    const userContext = await fetchUserContext();
    return Promise.resolve(userContext?.permissions);
  },
  
  getIdentity: async () => {
    // Fetch user identity from cookie via API
    const userContext = await fetchUserContext();
    
    if (userContext) {
      return Promise.resolve({
        id: userContext.id,
        email: userContext.email,
        fullName: userContext.fullName || userContext.email,
        permissions: userContext.permissions || [],
        avatar: userContext.avatar,
      });
    }
    
    // Fallback identity (should not be reached if auth is working correctly)
    return Promise.resolve({
      id: "unknown",
      fullName: "User",
      email: "user@example.com",
    });
  },
};
