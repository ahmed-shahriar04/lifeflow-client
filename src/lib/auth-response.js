// Session cookies and the dedicated JWT endpoint are the browser's only credential delivery channels.
export async function browserAuthResponse(request, response) {
  const headers = new Headers(response.headers);
  headers.set("Cache-Control", "no-store");
  const path = new URL(request.url).pathname.replace(/\/+$/, "");
  const isJson = headers.get("content-type")?.startsWith("application/json");
  if (path === "/api/auth/token" || !response.ok || !isJson) {
    return new Response(response.body, { status: response.status, headers });
  }

  const payload = await response.json();
  if (payload && typeof payload === "object") {
    delete payload.token;
    if (payload.session && typeof payload.session === "object") {
      delete payload.session.token;
      delete payload.session.ipAddress;
      delete payload.session.userAgent;
    }
  }
  headers.delete("Content-Length");
  return Response.json(payload, { status: response.status, headers });
}
