import { NextResponse } from "next/server";

type PricePoint = {
  timestamp: number;
  price: number;
};

type HistoricalRange = "24H" | "7D";

type HistoricalPriceResult =
  | { symbol: string; points: PricePoint[] }
  | { symbol: string; error: string };

const hourMilliseconds = 60 * 60 * 1000;
const dayMilliseconds = 24 * hourMilliseconds;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function parseCoinGeckoPoints(value: unknown): PricePoint[] {
  if (!Array.isArray(value)) throw new Error("CoinGecko history was invalid");

  const points = value.flatMap((entry: unknown): PricePoint[] => {
    if (
      !Array.isArray(entry) ||
      typeof entry[0] !== "number" ||
      !Number.isFinite(entry[0]) ||
      typeof entry[1] !== "number" ||
      !Number.isFinite(entry[1]) ||
      entry[1] <= 0
    ) {
      return [];
    }
    return [{ timestamp: entry[0], price: entry[1] }];
  });
  if (points.length === 0) throw new Error("CoinGecko returned no history");
  return points;
}

async function fetchBitcoinHistory(range: HistoricalRange): Promise<PricePoint[]> {
  const days = range === "24H" ? 1 : 7;
  const response = await fetch(
    `https://api.coingecko.com/api/v3/coins/bitcoin/market_chart?vs_currency=usd&days=${days}`,
    { next: { revalidate: 60 } },
  );
  if (!response.ok) throw new Error("CoinGecko history request failed");

  const payload: unknown = await response.json();
  if (!isRecord(payload)) throw new Error("CoinGecko history response was invalid");
  return parseCoinGeckoPoints(payload.prices);
}

async function fetchStockHistory(
  symbol: string,
  range: HistoricalRange,
): Promise<PricePoint[]> {
  const stockRange = range === "24H" ? "5d" : "7d";
  const interval = range === "24H" ? "5m" : "1h";
  const response = await fetch(
    `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?range=${stockRange}&interval=${interval}`,
    { next: { revalidate: 60 } },
  );
  if (!response.ok) throw new Error("Stock history request failed");

  const payload: unknown = await response.json();
  const chart = isRecord(payload) ? payload.chart : undefined;
  const results = isRecord(chart) ? chart.result : undefined;
  const firstResult = Array.isArray(results) ? results[0] : undefined;
  const timestamps = isRecord(firstResult) ? firstResult.timestamp : undefined;
  const indicators = isRecord(firstResult) ? firstResult.indicators : undefined;
  const quotes = isRecord(indicators) ? indicators.quote : undefined;
  const quote = Array.isArray(quotes) ? quotes[0] : undefined;
  const closes = isRecord(quote) ? quote.close : undefined;
  if (!Array.isArray(timestamps) || !Array.isArray(closes)) {
    throw new Error("Stock history response was invalid");
  }

  const points = timestamps.flatMap((timestamp: unknown, index: number): PricePoint[] => {
    const price = closes[index];
    if (
      typeof timestamp !== "number" ||
      !Number.isFinite(timestamp) ||
      typeof price !== "number" ||
      !Number.isFinite(price) ||
      price <= 0
    ) {
      return [];
    }
    return [{ timestamp: timestamp * 1000, price }];
  });
  if (points.length === 0) throw new Error("Stock history returned no prices");
  return points;
}

function createHistoryRequests(range: HistoricalRange) {
  return [
    { symbol: "BTC", fetchPoints: () => fetchBitcoinHistory(range) },
    { symbol: "NVDA", fetchPoints: () => fetchStockHistory("NVDA", range) },
    { symbol: "GOOGL", fetchPoints: () => fetchStockHistory("GOOGL", range) },
    { symbol: "TSLA", fetchPoints: () => fetchStockHistory("TSLA", range) },
  ];
}

export async function GET(request: Request) {
  const requestedRange = new URL(request.url).searchParams.get("range") ?? "24H";
  if (requestedRange !== "24H" && requestedRange !== "7D") {
    return NextResponse.json({ error: "Unsupported history range" }, { status: 400 });
  }
  const range = requestedRange;
  const duration = range === "24H" ? dayMilliseconds : 7 * dayMilliseconds;
  const interval = range === "24H" ? 30 * 60 * 1000 : hourMilliseconds;
  const end = Date.now();
  const start = end - duration;
  const pointCount = Math.ceil(duration / interval);
  const timestamps = Array.from({ length: pointCount + 1 }, (_, index) =>
    Math.min(start + index * interval, end),
  );

  const results = await Promise.all(
    createHistoryRequests(range).map(
      async ({ symbol, fetchPoints }): Promise<HistoricalPriceResult> => {
        try {
          return { symbol, points: await fetchPoints() };
        } catch {
          return { symbol, error: "Historical prices unavailable" };
        }
      },
    ),
  );

  const priceSeries: Record<string, Array<number | undefined>> = {};
  const errors: Record<string, string> = {};
  for (const result of results) {
    if ("error" in result) {
      errors[result.symbol] = result.error;
      continue;
    }

    const orderedPoints = result.points.sort((left, right) => left.timestamp - right.timestamp);
    let pointIndex = 0;
    let latestPrice: number | undefined;
    priceSeries[result.symbol] = timestamps.map((timestamp) => {
      while (
        pointIndex < orderedPoints.length &&
        orderedPoints[pointIndex].timestamp <= timestamp
      ) {
        latestPrice = orderedPoints[pointIndex].price;
        pointIndex += 1;
      }
      return latestPrice;
    });
  }

  const availableSymbols = Object.keys(priceSeries);
  const allPoints = timestamps.map((timestamp, pointIndex) => {
    const prices: Record<string, number> = {};
    for (const [symbol, dailyPrices] of Object.entries(priceSeries)) {
      const price = dailyPrices[pointIndex];
      if (price !== undefined) prices[symbol] = price;
    }
    return { timestamp, prices };
  });
  const firstCompleteIndex = allPoints.findIndex(
    (point) =>
      availableSymbols.length > 0 &&
      availableSymbols.every((symbol) => point.prices[symbol] !== undefined),
  );
  const points = firstCompleteIndex < 0 ? [] : allPoints.slice(firstCompleteIndex);

  return NextResponse.json(
    { range, points, errors },
    { headers: { "Cache-Control": "no-store" } },
  );
}
