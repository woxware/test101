export const onRequest = async (context: any) => {
  const { request } = context;
  const url = new URL(request.url);
  const appName = url.searchParams.get("app");

  // Get cookies from request headers
  const cookies = request.headers.get("Cookie") || "";

  // Extract access token
  const accessTokenRegex = new RegExp(`woxware_${appName}_access_token=([^;]+)`);
  const accessTokenMatch = cookies.match(accessTokenRegex);
  const accessToken = accessTokenMatch ? decodeURIComponent(accessTokenMatch[1]) : null;

  // Extract expiry time
  const expiryRegex = new RegExp(`woxware_${appName}_token_expiry=([^;]+)`);
  const expiryMatch = cookies.match(expiryRegex);
  const expiry = expiryMatch ? parseInt(expiryMatch[1], 10) : null;

  // Extract user context
  const userContextRegex = new RegExp(`woxware_user_context=([^;]+)`);
  const userContextMatch = cookies.match(userContextRegex);
  let userContext: { id: string; email: string; name?: string } | null = null;
  if (userContextMatch) {
    try {
      const decoded = decodeURIComponent(userContextMatch[1]);
      userContext = JSON.parse(decoded);
    } catch (e) {
        // redirect to login
      console.warn("Could not parse user context from cookie:", e);
    }
  }

  // If no access token found, return 401
  if (!accessToken) {
    return new Response(
      JSON.stringify({ 
        error: "No access token found",
        app: appName 
      }),
      {
        status: 401,
        headers: { 
          "Content-Type": "application/json",
          "Cache-Control": "no-cache, no-store, must-revalidate",
        },
      }
    );
  }

  // Return token data
  return new Response(
    JSON.stringify({
      access_token: accessToken,
      expiry: expiry,
      userContext: userContext,
      app: appName,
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

