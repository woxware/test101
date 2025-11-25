export const onRequest = async (context: any) => {
  const { request, env } = context;

  // Get cookies from request headers
  const cookies = request.headers.get("Cookie") || "";

  // Extract user context from cookie
  const userContextRegex = new RegExp(`woxware_user_context=([^;]+)`);
  const userContextMatch = cookies.match(userContextRegex);
  
  if (!userContextMatch) {
    // Return redirect URL for frontend to handle
    const AUTH_BASE_URL = "https://stage-identity.woxware.io";
    const clientId = env.VITE_APP_ID;
    
    if (!AUTH_BASE_URL || !clientId) {
      return new Response(
        JSON.stringify({ 
          error: "No user context found",
        }),
        {
          status: 401,
          headers: { 
            "Content-Type": "application/json",
          },
        }
      );
    }
    
    const url = new URL(request.url);
    const redirectUri = `${url.origin}/callback`;
    const scope = "openid profile email";
    
    const loginUrl = new URL(AUTH_BASE_URL);
    loginUrl.searchParams.set("client_id", clientId);
    loginUrl.searchParams.set("response_type", "code");
    loginUrl.searchParams.set("scope", scope);
    loginUrl.searchParams.set("redirect_uri", redirectUri);
    
    return new Response(
      JSON.stringify({ 
        error: "No user context found",
        redirect: loginUrl.toString(),
      }),
      {
        status: 401,
        headers: { 
          "Content-Type": "application/json",
        },
      }
    );
  }

  let userContext: { id: string; email: string; name?: string; permissions?: string[] } | null = null;
  try {
    const decoded = decodeURIComponent(userContextMatch[1]);
    userContext = JSON.parse(decoded);
  } catch (e) {
    console.warn("Could not parse user context from cookie:", e);
    // Return redirect URL for frontend to handle
    const AUTH_BASE_URL = "https://stage-identity.woxware.io";
    const clientId = env.VITE_APP_ID;
    
    if (!AUTH_BASE_URL || !clientId) {
      return new Response(
        JSON.stringify({ 
          error: "Invalid user context",
        }),
        {
          status: 401,
          headers: { 
            "Content-Type": "application/json",
          },
        }
      );
    }
    
    const url = new URL(request.url);
    const redirectUri = `${url.origin}/callback`;
    const scope = "openid profile email";
    
    const loginUrl = new URL(AUTH_BASE_URL);
    loginUrl.searchParams.set("client_id", clientId);
    loginUrl.searchParams.set("response_type", "code");
    loginUrl.searchParams.set("scope", scope);
    loginUrl.searchParams.set("redirect_uri", redirectUri);
    
    return new Response(
      JSON.stringify({ 
        error: "Invalid user context",
        redirect: loginUrl.toString(),
      }),
      {
        status: 401,
        headers: { 
          "Content-Type": "application/json",
        },
      }
    );
  }

  // Return user info in a format compatible with OAuth2 userinfo endpoint
  return new Response(
    JSON.stringify({
      sub: userContext?.id,
      id: userContext?.id,
      email: userContext?.email,
      name: userContext?.name,
      permissions: userContext?.permissions || [],
      preferred_username: userContext?.name || userContext?.email,
    }),
    {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-cache, no-store, must-revalidate",
      },
    }
  );
};

