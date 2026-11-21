import { NextResponse } from "next/server";
import { cryptoData } from "@/data/crypto";

const tickerUrl =
  "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana,binancecoin&vs_currencies=usd&include_24hr_change=true";

export async function GET() {
  try {
    const response = await fetch(tickerUrl, { next: { revalidate: 60 } });
    if (response.ok) {
      return NextResponse.json({
        status: "live",
        prices: await response.json(),
      });
    }
  } catch {
    return NextResponse.json({
      status: "fallback",
      ticker: cryptoData.tickerFallback,
      message: "Live market data is unavailable; showing the saved snapshot.",
    });
  }

  return NextResponse.json({
    status: "fallback",
    ticker: cryptoData.tickerFallback,
    message: "Live market data is unavailable; showing the saved snapshot.",
  });
}
