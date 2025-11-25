

export async function onRequest(context: any) {
  console.log("🔍 Middleware triggered for:", context.request.url);
  const { request, next, env } = context;
  const url = new URL(request.url);

  // Public routes that don't require authentication
  const publicRoutes = [
    "/callback",
    "/token",
    "/api/callback",
    "/api/refresh",
    "/api/token",
    "/favicon.ico",
    "/module/module-app.js",
    "/module/module-app.css",
    "/module/module-app.cjs",
  ];

  const isPublicRoute = publicRoutes.some((route) =>
    url.pathname.startsWith(route),
  );

  // Allow static assets and public routes
  // This is critical for letting the app's CSS, JS, and image files load.
  if (
    isPublicRoute ||
    url.pathname.startsWith("/_") ||
    url.pathname.startsWith("/assets/") ||
    url.pathname.match(
      /\.(ico|png|jpg|jpeg|gif|svg|css|js|woff|woff2|ttf|eot|json|xml|txt|webp)$/,
    )
  ) {
    return next();
  }

  // Check for authentication cookies
  const cookies = request.headers.get("Cookie") || "";
  console.log("🍪 Cookies received:", cookies ? "Yes" : "No", cookies.substring(0, 100)); // Debug log

  const tokenRegex = new RegExp(`woxware_${env.VITE_APP_ID}_access_token=([^;]+)`);
  const expiryRegex = new RegExp(`woxware_${env.VITE_APP_ID}_token_expiry=([^;]+)`);

  let hasValidToken = false;
  const tokenMatch = cookies.match(tokenRegex);
  const expiryMatch = cookies.match(expiryRegex);

  console.log("🔑 Token match:", tokenMatch ? "Found" : "Not found"); // Debug log

  if (tokenMatch) {
    if (expiryMatch) {
      const expiry = parseInt(expiryMatch[1], 10);
      const now = Math.floor(Date.now() / 1000);
      if (expiry > now) {
        hasValidToken = true;
        console.log("✅ Token is valid (not expired)");
      } else {
        console.log("❌ Token expired. Expiry:", expiry, "Now:", now);
      }
    } else {
      hasValidToken = true;
      console.log("✅ Token found (no expiry check)");
    }
  }

  // Handle API routes - check auth, then proxy to Worker
  // Note: /api/userinfo and /api/logout are Pages Functions, not Worker routes
  if (url.pathname.startsWith("/api/")) {
    // Logout endpoint - allow without auth (you can logout even if not authenticated)
    if (url.pathname === "/api/logout") {
      return next();
    }
    
    // Userinfo endpoint - check auth, then let Pages Function handle it
    if (url.pathname === "/api/userinfo") {
      if (!hasValidToken) {
        console.log("❌ No valid token for /api/userinfo, returning redirect URL");
        const AUTH_BASE_URL = "https://stage-identity.woxware.io";
        const clientId = env.VITE_APP_ID;
        
        if (!AUTH_BASE_URL || !clientId) {
          return new Response(JSON.stringify({ error: "Unauthorized" }), {
            status: 401,
            headers: { "Content-Type": "application/json" },
          });
        }
        
        const redirectUri = `${url.origin}/callback`;
        const scope = "openid profile email";
        
        const loginUrl = new URL(AUTH_BASE_URL);
        loginUrl.searchParams.set("client_id", clientId);
        loginUrl.searchParams.set("response_type", "code");
        loginUrl.searchParams.set("scope", scope);
        loginUrl.searchParams.set("redirect_uri", redirectUri);
        
        // Return JSON with redirect URL for API requests
        return new Response(JSON.stringify({ 
          error: "Unauthorized",
          redirect: loginUrl.toString()
        }), {
          status: 401,
          headers: { "Content-Type": "application/json" },
        });
      }
      return next();
    }
    
    console.log("🌐 API request detected:", url.pathname);
    
    if (!hasValidToken) {
      console.log("❌ No valid token for API request");
      const AUTH_BASE_URL = "https://stage-identity.woxware.io";
      const clientId = env.VITE_APP_ID;
      
      if (!AUTH_BASE_URL || !clientId) {
        return new Response(JSON.stringify({ error: "Unauthorized" }), {
          status: 401,
          headers: { "Content-Type": "application/json" },
        });
      }
      
      const redirectUri = `${url.origin}/callback`;
      const scope = "openid profile email";
      
      const loginUrl = new URL(AUTH_BASE_URL);
      loginUrl.searchParams.set("client_id", clientId);
      loginUrl.searchParams.set("response_type", "code");
      loginUrl.searchParams.set("scope", scope);
      loginUrl.searchParams.set("redirect_uri", redirectUri);
      
      // For API requests (fetch), return JSON with redirect URL instead of 302
      // The frontend can handle the redirect
      return new Response(JSON.stringify({ 
        error: "Unauthorized",
        redirect: loginUrl.toString()
      }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }

    console.log("✅ Token valid, proxying to Worker");
    // Proxy API requests to Worker (port 8787)
    const workerUrl = `http://127.0.0.1:8787${url.pathname}${url.search}`;
    
    // Extract and decode token for Bearer header
    const accessToken = tokenMatch ? decodeURIComponent(tokenMatch[1]) : null;
    const headers = new Headers(request.headers);
    if (accessToken) {
      headers.set("Authorization", `Bearer ${accessToken}`);
    }
    
    // Get request body for non-GET requests
    let body: BodyInit | null = null;
    if (request.method !== "GET" && request.method !== "HEAD") {
      try {
        body = await request.clone().arrayBuffer();
      } catch (e) {
        console.warn("Could not clone request body:", e);
      }
    }
    
    // Forward the request to Worker with Bearer token
    const workerRequest = new Request(workerUrl, {
      method: request.method,
      headers: headers,
      body: body,
    });
    
    try {
      const workerResponse = await fetch(workerRequest);
      
      // If Worker returns 401 Unauthorized, return JSON with redirect URL
      if (workerResponse.status === 401) {
        console.log("❌ Worker returned 401, returning redirect URL");
        const AUTH_BASE_URL = "https://stage-identity.woxware.io";
        const clientId = env.VITE_APP_ID;
        
        if (!AUTH_BASE_URL || !clientId) {
          return new Response(JSON.stringify({ error: "Unauthorized" }), {
            status: 401,
            headers: { "Content-Type": "application/json" },
          });
        }
        
        const redirectUri = `${url.origin}/callback`;
        const scope = "openid profile email";
        
        const loginUrl = new URL(AUTH_BASE_URL);
        loginUrl.searchParams.set("client_id", clientId);
        loginUrl.searchParams.set("response_type", "code");
        loginUrl.searchParams.set("scope", scope);
        loginUrl.searchParams.set("redirect_uri", redirectUri);
        
        // For API requests, return JSON with redirect URL instead of 302
        return new Response(JSON.stringify({ 
          error: "Unauthorized",
          redirect: loginUrl.toString()
        }), {
          status: 401,
          headers: { "Content-Type": "application/json" },
        });
      }
      
      // Return the Worker's response for other status codes
      return workerResponse;
    } catch (error) {
      console.error("❌ Error proxying to Worker:", error);
      return new Response(JSON.stringify({ 
        error: "Failed to connect to Worker",
        message: error instanceof Error ? error.message : String(error)
      }), {
        status: 502,
        headers: { "Content-Type": "application/json" },
      });
    }
  }

  // If no valid token found for any path (including '/'), redirect to login
  if (!hasValidToken) {
    const AUTH_BASE_URL = "https://stage-identity.woxware.io";
    if (!AUTH_BASE_URL) {
      console.error("AUTH_BASE_URL is not configured in the environment.");
      return new Response("Authentication is not configured.", {
        status: 500,
        headers: { "Content-Type": "text/plain" },
      });
    }

    const clientId =
      env.VITE_APP_ID
    if (!clientId) {
      console.error("Client ID not configured for the application.");
      return new Response("Client ID missing for application.", {
        status: 500,
        headers: { "Content-Type": "text/plain" },
      });
    }

    const redirectUri = `${url.origin}/callback`;
    const scope = "openid profile email";

    const loginUrl = new URL(AUTH_BASE_URL);
    loginUrl.searchParams.set("client_id", clientId);
    loginUrl.searchParams.set("response_type", "code");
    loginUrl.searchParams.set("scope", scope);
    loginUrl.searchParams.set("redirect_uri", redirectUri);

    return Response.redirect(loginUrl.toString(), 302);
  }

  // User has valid token, allow request
  return next();
}