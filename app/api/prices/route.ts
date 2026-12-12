import { NextResponse } from "next/server";

type Quote = {
  price: number;
  change24h: number;
};

type PriceResult = {
  symbol: string;
  fetchQuote: () => Promise<Quote>;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

async function fetchBitcoinQuote(): Promise<Quote> {
  const response = await fetch(
    "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd&include_24hr_change=true",
    { next: { revalidate: 60 } },
  );
  if (!response.ok) throw new Error("CoinGecko request failed");

  const payload: unknown = await response.json();
  const bitcoin = isRecord(payload) ? payload.bitcoin : undefined;
  const price = isRecord(bitcoin) ? bitcoin.usd : undefined;
  const change24h = isRecord(bitcoin) ? bitcoin.usd_24h_change : undefined;
  if (
    typeof price !== "number" ||
    !Number.isFinite(price) ||
    price <= 0 ||
    typeof change24h !== "number" ||
    !Number.isFinite(change24h)
  ) {
    throw new Error("CoinGecko quote was invalid");
  }
  return { price, change24h };
}

async function fetchStockQuote(symbol: string): Promise<Quote> {
  const response = await fetch(
    `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?range=1d&interval=1m`,
    { next: { revalidate: 60 } },
  );
  if (!response.ok) throw new Error("Stock quote request failed");

  const payload: unknown = await response.json();
  const chart = isRecord(payload) ? payload.chart : undefined;
  const results = isRecord(chart) ? chart.result : undefined;
  const firstResult = Array.isArray(results) ? results[0] : undefined;
  const meta = isRecord(firstResult) ? firstResult.meta : undefined;
  const indicators = isRecord(firstResult) ? firstResult.indicators : undefined;
  const quoteResults = isRecord(indicators) ? indicators.quote : undefined;
  const stockQuote = Array.isArray(quoteResults) ? quoteResults[0] : undefined;
  const closes = isRecord(stockQuote) ? stockQuote.close : undefined;

  let latestClose: number | undefined;
  if (Array.isArray(closes)) {
    for (const close of closes) {
      if (typeof close === "number" && Number.isFinite(close) && close > 0) {
        latestClose = close;
      }
    }
  }

  const priceFromMeta = isRecord(meta) ? meta.regularMarketPrice : undefined;
  const previousCloseFromChart = isRecord(meta) ? meta.chartPreviousClose : undefined;
  const previousCloseFromMeta = isRecord(meta) ? meta.previousClose : undefined;
  const price =
    typeof priceFromMeta === "number" && Number.isFinite(priceFromMeta) && priceFromMeta > 0
      ? priceFromMeta
      : latestClose;
  const previousClose =
    typeof previousCloseFromChart === "number" && Number.isFinite(previousCloseFromChart)
      ? previousCloseFromChart
      : previousCloseFromMeta;

  if (
    price === undefined ||
    typeof previousClose !== "number" ||
    !Number.isFinite(previousClose) ||
    previousClose <= 0
  ) {
    throw new Error("Stock quote was invalid");
  }

  const change24h = ((price - previousClose) / previousClose) * 100;
  if (!Number.isFinite(change24h)) throw new Error("Stock change was invalid");
  return { price, change24h };
}

const priceResults: PriceResult[] = [
  { symbol: "BTC", fetchQuote: fetchBitcoinQuote },
  { symbol: "NVDA", fetchQuote: () => fetchStockQuote("NVDA") },
  { symbol: "GOOGL", fetchQuote: () => fetchStockQuote("GOOGL") },
  { symbol: "TSLA", fetchQuote: () => fetchStockQuote("TSLA") },
];

export async function GET() {
  const results = await Promise.all(
    priceResults.map(
      async ({ symbol, fetchQuote }): Promise<
        { symbol: string; quote: Quote } | { symbol: string; error: string }
      > => {
        try {
          return { symbol, quote: await fetchQuote() };
        } catch {
          return { symbol, error: "Live price unavailable" };
        }
      },
    ),
  );

  const quotes: Record<string, Quote> = {};
  const errors: Record<string, string> = {};
  for (const result of results) {
    if ("error" in result) errors[result.symbol] = result.error;
    else quotes[result.symbol] = result.quote;
  }

  return NextResponse.json(
    { quotes, errors },
    { headers: { "Cache-Control": "no-store" } },
  );
}
