import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const coin = searchParams.get("coin")?.toLowerCase() || "all";

  try {
    // Fetch from CoinGecko free API
    const ids = coin === "usdt" ? "tether" : coin === "ton" ? "the-open-network" : "tether,the-open-network";
    
    const res = await fetch(
      `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=inr,usd&include_24hr_change=true&include_last_updated_at=true`,
      { next: { revalidate: 30 } }
    );

    if (!res.ok) {
      throw new Error("Failed to fetch prices");
    }

    const data = await res.json();

    // Normalize response
    const result: any = {
      success: true,
      timestamp: new Date().toISOString(),
      source: "CoinGecko",
    };

    if (data.tether) {
      result.usdt = {
        symbol: "USDT",
        name: "Tether",
        price_inr: data.tether.inr,
        price_usd: data.tether.usd,
        change_24h: Number(data.tether.inr_24h_change?.toFixed(2)) || 0,
        last_updated: data.tether.last_updated_at
          ? new Date(data.tether.last_updated_at * 1000).toISOString()
          : null,
      };
    }

    if (data["the-open-network"]) {
      result.ton = {
        symbol: "TON",
        name: "Toncoin",
        price_inr: data["the-open-network"].inr,
        price_usd: data["the-open-network"].usd,
        change_24h: Number(data["the-open-network"].inr_24h_change?.toFixed(2)) || 0,
        last_updated: data["the-open-network"].last_updated_at
          ? new Date(data["the-open-network"].last_updated_at * 1000).toISOString()
          : null,
      };
    }

    // If specific coin requested
    if (coin === "usdt" && result.usdt) {
      return NextResponse.json({ success: true, data: result.usdt, timestamp: result.timestamp });
    }
    if (coin === "ton" && result.ton) {
      return NextResponse.json({ success: true, data: result.ton, timestamp: result.timestamp });
    }

    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch prices" },
      { status: 500 }
    );
  }
}
