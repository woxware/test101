export const onRequest = async (context: any) => {
  const { request, env, params } = context;
  console.log("🔑 Callback received");

  try {
    const url = new URL(request.url);
    const code = url.searchParams.get("code");
    const state = url.searchParams.get("state");

    if (!code) {
      return new Response("Missing authorization code", { 
        status: 400,
        headers: { "Content-Type": "text/plain" }
      });
    }

    // Get app-specific configuration
    const authBaseUrl =
      "https://stage-id.woxware.io"
    const clientId = env.VITE_APP_ID;
    const clientSecret = env.VITE_APP_SECRET;

    if (!clientId || !clientSecret) {
      return new Response(`App configuration not found`, {
        status: 400,
        headers: { "Content-Type": "text/plain" },
      });
    }

    const originUrl = new URL(request.url);
    const origin = originUrl.origin;
    const redirectUri = `${origin}/callback`;

    // Exchange code for tokens
    const tokenResponse = await fetch(`${authBaseUrl}/api/auth/oauth2/token`, {
      method: "POST",
      headers: { 
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code,
        redirect_uri: redirectUri,
        client_id: clientId,
        client_secret: clientSecret,
      }),
    });

    if (!tokenResponse.ok) {
      const errorText = await tokenResponse.text();
      console.error("Token exchange failed:", errorText);
      return new Response(`Token exchange failed: ${errorText}`, { 
        status: 401,
        headers: { "Content-Type": "text/plain" }
      });
    }

    const tokens = await tokenResponse.json();
    const accessToken = tokens.access_token;
    const refreshToken = tokens.refresh_token;
    const idToken = tokens.id_token;
    const expiresIn = tokens.expires_in || 3600; // Default to 1 hour

    // Fetch user info from betterauth userinfo endpoint to get permissions
    let userInfo: any = null;
    if (accessToken) {
      try {
        const userInfoResponse = await fetch(`${authBaseUrl}/api/auth/userinfo`, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });
        
        if (userInfoResponse.ok) {
          userInfo = await userInfoResponse.json();
        }
      } catch (e) {
        console.warn("Could not fetch user info:", e);
      }
    }

    // Decode ID token to get user context (simple base64 decode, no verification for now)
    let userContext: { id: string; email: string; name?: string; permissions?: string[] } | null = null;
    if (idToken) {
      try {
        const payload = idToken.split('.')[1];
        const decoded = JSON.parse(atob(payload));
        userContext = {
          id: decoded.sub || decoded.id || userInfo?.id || userInfo?.sub,
          email: decoded.email || userInfo?.email,
          name: decoded.name || decoded.preferred_username || userInfo?.name || userInfo?.preferred_username,
          permissions: userInfo?.permissions || decoded.permissions || [],
        };
      } catch (e) {
        console.warn("Could not decode ID token:", e);
        // Fallback to userInfo if ID token decode fails
        if (userInfo) {
          userContext = {
            id: userInfo.id || userInfo.sub,
            email: userInfo.email,
            name: userInfo.name || userInfo.preferred_username,
            permissions: userInfo.permissions || [],
          };
        }
      }
    } else if (userInfo) {
      // If no ID token, use userInfo directly
      userContext = {
        id: userInfo.id || userInfo.sub,
        email: userInfo.email,
        name: userInfo.name || userInfo.preferred_username,
        permissions: userInfo.permissions || [],
      };
    }

    // Calculate expiry time (in seconds)
    const expiryTime = Math.floor(Date.now() / 1000) + expiresIn;
    
    // Determine if we're in local development (http://) or production (https://)
    const isLocalDev = origin.startsWith('http://');
    const secureFlag = isLocalDev ? '' : 'Secure; ';
    
    // Set cookies with tokens - Cloudflare requires individual Set-Cookie headers
    const headers = new Headers();
    const cookiePrefix = `woxware_${clientId}`;
    // Redirect directly to shell (shell will fetch token from /api/token)
    headers.set("Location", `${origin}`);
    headers.set("Set-Cookie", `${cookiePrefix}_access_token=${accessToken}; Path=/; HttpOnly; ${secureFlag}SameSite=Lax; Max-Age=${expiresIn}`);
    if (refreshToken) {
      headers.append("Set-Cookie", `${cookiePrefix}_refresh_token=${refreshToken}; Path=/; HttpOnly; ${secureFlag}SameSite=Lax; Max-Age=${7 * 24 * 60 * 60}`);
    }
    headers.append("Set-Cookie", `${cookiePrefix}_token_expiry=${expiryTime}; Path=/; HttpOnly; ${secureFlag}SameSite=Lax; Max-Age=${expiresIn}`);
    if (userContext) {
      headers.append(
        "Set-Cookie",
        `woxware_user_context=${encodeURIComponent(JSON.stringify(userContext))}; Path=/; HttpOnly; ${secureFlag}SameSite=Lax; Max-Age=${expiresIn}`,
      );
    }

    // Redirect to token endpoint which will send postMessage to iframe
    return new Response(null, {
      status: 302,
      headers: headers,
    });
  } catch (error) {
    console.error("Error in callback handler:", error);
    return new Response("Internal server error", { 
      status: 500,
      headers: { "Content-Type": "text/plain" }
    });
  }
};