export const onRequest = async (context: any) => {
  const { request, env } = context;
  const url = new URL(request.url);
  
  // Determine if we're in local development (http://) or production (https://)
  const isLocalDev = url.origin.startsWith('http://');
  const secureFlag = isLocalDev ? '' : 'Secure; ';

  // Clear authentication cookies by setting them with Max-Age=0
  const cookiePrefix = `woxware_${env.VITE_APP_ID}`;
  const headers = new Headers();
  
  // Set Content-Type
  headers.set("Content-Type", "application/json");
  
  // Clear all auth-related cookies
  // Note: In Cloudflare Pages Functions, we need to set each cookie separately
  headers.append("Set-Cookie", `${cookiePrefix}_access_token=; Path=/; HttpOnly; ${secureFlag}SameSite=Lax; Max-Age=0`);
  headers.append("Set-Cookie", `${cookiePrefix}_refresh_token=; Path=/; HttpOnly; ${secureFlag}SameSite=Lax; Max-Age=0`);
  headers.append("Set-Cookie", `${cookiePrefix}_token_expiry=; Path=/; HttpOnly; ${secureFlag}SameSite=Lax; Max-Age=0`);
  headers.append("Set-Cookie", `woxware_user_context=; Path=/; HttpOnly; ${secureFlag}SameSite=Lax; Max-Age=0`);

  // Return success response
  return new Response(
    JSON.stringify({ 
      success: true,
      message: "Logged out successfully"
    }),
    {
      status: 200,
      headers: headers,
    }
  );
};

