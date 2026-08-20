import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const coin = searchParams.get("coin")?.toLowerCase() || "ton";
  const days = searchParams.get("days") || "7";
  const currency = searchParams.get("currency")?.toLowerCase() || "inr";

  const idMap: Record<string, string> = {
    usdt: "tether",
    ton: "the-open-network",
    tether: "tether",
    "the-open-network": "the-open-network",
  };

  const id = idMap[coin] || "the-open-network";

  try {
    const res = await fetch(
      `https://api.coingecko.com/api/v3/coins/${id}/market_chart?vs_currency=${currency}&days=${days}`,
      { next: { revalidate: 60 } }
    );

    if (!res.ok) throw new Error("Failed to fetch chart data");

    const data = await res.json();

    // Simplify: return prices array [timestamp, price]
    const prices = (data.prices || []).map(([ts, price]: [number, number]) => ({
      time: new Date(ts).toISOString(),
      price: Number(price.toFixed(4)),
    }));

    return NextResponse.json({
      success: true,
      coin: coin.toUpperCase(),
      currency: currency.toUpperCase(),
      days: Number(days),
      data: prices,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
