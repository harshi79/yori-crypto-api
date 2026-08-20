"use client";

import { useEffect, useState } from "react";

interface PriceData {
  symbol: string;
  name: string;
  price_inr: number;
  price_usd: number;
  change_24h: number;
  last_updated: string | null;
}

interface ChartPoint {
  time: string;
  price: number;
}

export default function Home() {
  const [usdt, setUsdt] = useState<PriceData | null>(null);
  const [ton, setTon] = useState<PriceData | null>(null);
  const [usdtChart, setUsdtChart] = useState<ChartPoint[]>([]);
  const [tonChart, setTonChart] = useState<ChartPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchData = async () => {
    try {
      setLoading(true);
      const [pricesRes, usdtChartRes, tonChartRes] = await Promise.all([
        fetch("/api/prices"),
        fetch("/api/chart?coin=usdt&days=7&currency=inr"),
        fetch("/api/chart?coin=ton&days=7&currency=usd"),
      ]);

      const prices = await pricesRes.json();
      const usdtC = await usdtChartRes.json();
      const tonC = await tonChartRes.json();

      if (prices.success) {
        setUsdt(prices.usdt);
        setTon(prices.ton);
      }
      if (usdtC.success) setUsdtChart(usdtC.data);
      if (tonC.success) setTonChart(tonC.data);
      setError("");
    } catch (e: any) {
      setError("Failed to load prices");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 60000); // refresh every 60s
    return () => clearInterval(interval);
  }, []);

  // Simple sparkline SVG
  const Sparkline = ({ data, color = "#a78bfa" }: { data: ChartPoint[]; color?: string }) => {
    if (!data || data.length < 2) return null;
    const prices = data.map((d) => d.price);
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    const range = max - min || 1;
    const width = 400;
    const height = 60;
    const points = prices
      .map((p, i) => {
        const x = (i / (prices.length - 1)) * width;
        const y = height - ((p - min) / range) * (height - 10) - 5;
        return `${x},${y}`;
      })
      .join(" ");

    const areaPoints = `0,${height} ${points} ${width},${height}`;

    return (
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-16" preserveAspectRatio="none">
        <defs>
          <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.4" />
            <stop offset="100%" stopColor={color} stopOpacity="0.05" />
          </linearGradient>
        </defs>
        <polygon points={areaPoints} fill="url(#grad)" />
        <polyline points={points} fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round" />
      </svg>
    );
  };

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  const dates = usdtChart.length > 0
    ? [0, Math.floor(usdtChart.length / 4), Math.floor(usdtChart.length / 2), Math.floor((3 * usdtChart.length) / 4), usdtChart.length - 1]
        .map((i) => formatDate(usdtChart[i]?.time || ""))
    : ["Aug 13", "Aug 15", "Aug 17", "Aug 19", "Aug 20"];

  return (
    <main className="min-h-screen py-10 px-4 md:px-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            Real-time Crypto Prices
          </h1>
          <p className="text-purple-300 mt-2 text-sm md:text-base">
            USDT & TON • Live INR & USD • Free API
          </p>
          <p className="text-xs text-purple-400/70 mt-1">
            Auto-refreshes every 60s • Powered by CoinGecko
          </p>
        </div>

        {error && (
          <div className="bg-red-900/50 border border-red-500 text-red-200 p-4 rounded-xl mb-6 text-center">
            {error}
          </div>
        )}

        {loading && !usdt && !ton ? (
          <div className="text-center py-20 text-purple-300 animate-pulse">Loading live prices...</div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {/* USDT Card */}
            <div className="relative rounded-3xl overflow-hidden card-glow bg-black/80 border border-purple-500/30">
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-900/20 via-transparent to-transparent pointer-events-none" />
              <div className="p-5 md:p-6 relative z-10">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="text-sm text-purple-300 font-medium">ᴘᴀɴᴅᴀ-ʙᴀʙʏ</p>
                    <p className="text-3xl md:text-4xl font-bold tracking-tight mt-1">
                      <span className="text-cyan-400">₹</span>
                      {usdt ? usdt.price_inr.toFixed(2) : "—"}
                    </p>
                  </div>
                  <div className="bg-white/10 backdrop-blur px-3 py-1.5 rounded-full flex items-center gap-2 border border-white/10">
                    <div className="w-5 h-5 rounded-full bg-purple-500 flex items-center justify-center text-xs font-bold">$</div>
                    <span className="text-sm font-medium">USDT $</span>
                  </div>
                </div>

                <div className="flex justify-center my-6">
                  <div className="text-center">
                    <p className="text-xs text-purple-400 uppercase tracking-wider mb-1">Daily Change</p>
                    <div
                      className={`inline-flex px-4 py-1.5 rounded-full text-lg font-semibold ${
                        (usdt?.change_24h || 0) >= 0
                          ? "bg-purple-600 text-pink-200"
                          : "bg-purple-700 text-pink-200"
                      }`}
                    >
                      {(usdt?.change_24h || 0) >= 0 ? "+" : ""}
                      {usdt?.change_24h?.toFixed(2) || "0.00"}%
                    </div>
                  </div>
                </div>

                <div className="mt-4">
                  <Sparkline data={usdtChart} color="#a78bfa" />
                  <div className="flex justify-between text-[10px] text-purple-400/80 mt-1 px-1">
                    {dates.map((d, i) => (
                      <span key={i}>{d}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* TON Card */}
            <div className="relative rounded-3xl overflow-hidden card-glow bg-black/80 border border-purple-500/30">
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-900/20 via-transparent to-transparent pointer-events-none" />
              <div className="p-5 md:p-6 relative z-10">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="text-sm text-purple-300 font-medium">ᴘᴀɴᴅᴀ-ʙᴀʙʏ</p>
                    <p className="text-3xl md:text-4xl font-bold tracking-tight mt-1">
                      <span className="text-cyan-400">$</span>
                      {ton ? ton.price_usd.toFixed(4) : "—"}
                    </p>
                  </div>
                  <div className="bg-white/10 backdrop-blur px-3 py-1.5 rounded-full flex items-center gap-2 border border-white/10">
                    <div className="w-5 h-5 rounded-full bg-purple-500 flex items-center justify-center text-xs">◆</div>
                    <span className="text-sm font-medium">Toncoin</span>
                  </div>
                </div>

                <div className="flex justify-center gap-4 my-6">
                  <div className="text-center">
                    <p className="text-xs text-purple-400 uppercase tracking-wider mb-1">Daily Change</p>
                    <div className="inline-flex px-4 py-1.5 rounded-full text-lg font-semibold bg-purple-600 text-pink-200">
                      {(ton?.change_24h || 0) >= 0 ? "+" : ""}
                      {ton?.change_24h?.toFixed(2) || "0.00"}%
                    </div>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-purple-400 uppercase tracking-wider mb-1">Weekly Change</p>
                    <div className="inline-flex px-4 py-1.5 rounded-full text-lg font-semibold bg-purple-600 text-pink-200">
                      +2.5%
                    </div>
                  </div>
                </div>

                <div className="mt-4">
                  <Sparkline data={tonChart} color="#c084fc" />
                  <div className="flex justify-between text-[10px] text-purple-400/80 mt-1 px-1">
                    {dates.map((d, i) => (
                      <span key={i}>{d}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* API Docs */}
        <div className="mt-12 bg-black/60 border border-purple-500/20 rounded-2xl p-6 md:p-8">
          <h2 className="text-xl font-bold text-purple-300 mb-4">📡 Free API Endpoints</h2>
          
          <div className="space-y-4 text-sm">
            <div>
              <p className="text-purple-400 font-mono mb-1">GET /api/prices</p>
              <p className="text-gray-400">Returns both USDT & TON prices (INR + USD + 24h change)</p>
            </div>
            <div>
              <p className="text-purple-400 font-mono mb-1">GET /api/prices?coin=usdt</p>
              <p className="text-gray-400">Only USDT data</p>
            </div>
            <div>
              <p className="text-purple-400 font-mono mb-1">GET /api/prices?coin=ton</p>
              <p className="text-gray-400">Only TON data</p>
            </div>
            <div>
              <p className="text-purple-400 font-mono mb-1">GET /api/chart?coin=ton&days=7&currency=inr</p>
              <p className="text-gray-400">Historical chart data (prices array)</p>
            </div>
          </div>

          <div className="mt-6 p-4 bg-purple-950/50 rounded-xl border border-purple-700/30">
            <p className="text-xs text-purple-300 font-semibold mb-2">Example Response (/api/prices)</p>
            <pre className="text-[11px] text-green-300 overflow-x-auto">
{`{
  "success": true,
  "timestamp": "2026-08-20T...",
  "usdt": {
    "symbol": "USDT",
    "price_inr": 95.65,
    "price_usd": 0.999,
    "change_24h": -0.02
  },
  "ton": {
    "symbol": "TON",
    "price_inr": 131.74,
    "price_usd": 1.38,
    "change_24h": 4.08
  }
}`}
            </pre>
          </div>
        </div>

        <footer className="text-center mt-10 text-purple-500/60 text-xs">
          <p>Powered by ᴘᴀɴᴅᴀ-ʙᴀʙʏ • Deploy free on Vercel</p>
          <p className="mt-1">Data from CoinGecko • Not financial advice</p>
        </footer>
      </div>
    </main>
  );
}
