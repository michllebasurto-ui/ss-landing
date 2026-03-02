export async function GET() {
  const API_URL = import.meta.env.PUBLIC_API_URL || "http://localhost:5000";
  const ENV = import.meta.env.PUBLIC_ENV || "development";

  let apiStatus = "unknown";
  try {
    const res = await fetch(`${API_URL}/api/health/ready`, {
      signal: AbortSignal.timeout(3000),
    });
    apiStatus = res.ok ? "connected" : `error-${res.status}`;
  } catch {
    apiStatus = "unreachable";
  }

  return new Response(
    JSON.stringify({
      status: "OK",
      service: "ss-landing",
      version: "0.0.1",
      environment: ENV,
      runtime: "astro-ssr",
      apiConnection: apiStatus,
      timestamp: new Date().toISOString(),
    }),
    {
      status: 200,
      headers: { "Content-Type": "application/json" },
    },
  );
}
