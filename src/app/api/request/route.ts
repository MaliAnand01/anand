/** One real trip through the stack: this server asks ShopEase, which reads a product from its database. */
export const dynamic = "force-dynamic";
export async function GET() {
  const start = performance.now(); let ok = false;
  try { ok = (await fetch("https://itsshopease.vercel.app/api/ping", { cache: "no-store", signal: AbortSignal.timeout(8000) })).ok; } catch { /* said in the answer below */ }
  return Response.json({ database: ok, ms: Math.round(performance.now() - start), region: process.env.VERCEL_REGION ?? "local" }, { headers: { "Cache-Control": "no-store" } });
}
