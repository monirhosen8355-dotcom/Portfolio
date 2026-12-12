"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { portfolioHoldings } from "@/data/portfolio";

type Range = "24H" | "7D";

type Quote = {
  price: number;
  change24h: number;
};

type PriceResponse = {
  quotes: Record<string, Quote>;
  errors: Record<string, string>;
};

type HistoricalPricePoint = {
  timestamp: number;
  prices: Record<string, number>;
};

type HistoricalPriceResponse = {
  range: Range;
  points: HistoricalPricePoint[];
  errors: Record<string, string>;
};

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

const timeFormatter = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
});

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isStringRecord(value: unknown): value is Record<string, string> {
  return isRecord(value) && Object.values(value).every((entry) => typeof entry === "string");
}

function isQuoteRecord(value: unknown): value is Record<string, Quote> {
  return (
    isRecord(value) &&
    Object.values(value).every(
      (quote) =>
        isRecord(quote) &&
        typeof quote.price === "number" &&
        Number.isFinite(quote.price) &&
        quote.price > 0 &&
        typeof quote.change24h === "number" &&
        Number.isFinite(quote.change24h),
    )
  );
}

function isPriceResponse(value: unknown): value is PriceResponse {
  return isRecord(value) && isQuoteRecord(value.quotes) && isStringRecord(value.errors);
}

function isHistoricalPriceResponse(value: unknown): value is HistoricalPriceResponse {
  return (
    isRecord(value) &&
    (value.range === "24H" || value.range === "7D") &&
    Array.isArray(value.points) &&
    value.points.every(
      (point: unknown) =>
        isRecord(point) &&
        typeof point.timestamp === "number" &&
        Number.isFinite(point.timestamp) &&
        isRecord(point.prices) &&
        Object.values(point.prices).every(
          (price) => typeof price === "number" && Number.isFinite(price) && price > 0,
        ),
    ) &&
    isStringRecord(value.errors)
  );
}

function formatPercent(value: number) {
  return `${value >= 0 ? "+" : ""}${value.toFixed(2)}%`;
}

function calculatePortfolioIndex(points: HistoricalPricePoint[]) {
  if (points.length < 2) return { values: [], assetCount: 0 };

  const holdings = portfolioHoldings
    .filter((holding) => holding.live)
    .filter((holding) =>
      points.every((point) => {
        const price = point.prices[holding.symbol];
        return typeof price === "number" && Number.isFinite(price) && price > 0;
      }),
    );
  if (holdings.length === 0) return { values: [], assetCount: 0 };

  const baselineValue = holdings.reduce(
    (total, holding) => total + holding.quantity * points[0].prices[holding.symbol],
    0,
  );
  if (baselineValue <= 0) return { values: [], assetCount: 0 };

  const values = points.map((point) => {
    const currentValue = holdings.reduce(
      (total, holding) => total + holding.quantity * point.prices[holding.symbol],
      0,
    );
    return ((currentValue - baselineValue) / baselineValue) * 100;
  });

  return { values, assetCount: holdings.length };
}

function PortfolioChart({
  values,
  range,
  loading,
}: {
  values: number[];
  range: Range;
  loading: boolean;
}) {
  const paths = useMemo(() => {
    if (values.length < 2) return { line: "", fill: "" };
    const scale = Math.max(1, ...values.map((value) => Math.abs(value)));
    const points = values.map((value, index) => ({
      x: (index / (values.length - 1)) * 240,
      y: 26 - (value / scale) * 18,
    }));

    let line = `M ${points[0].x},${points[0].y}`;
    for (let index = 1; index < points.length; index += 1) {
      const previous = points[index - 1];
      const current = points[index];
      const before = points[Math.max(0, index - 2)];
      const after = points[Math.min(points.length - 1, index + 1)];
      const controlOneX = previous.x + (current.x - before.x) / 6;
      const controlOneY = previous.y + (current.y - before.y) / 6;
      const controlTwoX = current.x - (after.x - previous.x) / 6;
      const controlTwoY = current.y - (after.y - previous.y) / 6;
      line += ` C ${controlOneX},${controlOneY} ${controlTwoX},${controlTwoY} ${current.x},${current.y}`;
    }

    return { line, fill: `${line} L 240,26 L 0,26 Z` };
  }, [values]);
  const isPositive = (values[values.length - 1] ?? 0) >= 0;

  if (values.length < 2) {
    return (
      <p className="hero-portfolio-chart-empty" role="status">
        {loading ? "Loading chart…" : "Data unavailable"}
      </p>
    );
  }

  return (
    <svg
      className={`hero-portfolio-chart ${isPositive ? "is-profit" : "is-loss"}`}
      viewBox="0 0 240 52"
      role="img"
      aria-label={`Portfolio value change over ${range}`}
    >
      <defs>
        <linearGradient id="portfolio-chart-gradient" x1="0" x2="0" y1="0" y2="1">
          <stop
            offset="0%"
            stopColor={isPositive ? "#75d49a" : "#f08a82"}
            stopOpacity="0.28"
          />
          <stop
            offset="100%"
            stopColor={isPositive ? "#75d49a" : "#f08a82"}
            stopOpacity="0"
          />
        </linearGradient>
      </defs>
      <line x1="0" y1="26" x2="240" y2="26" />
      <path className="portfolio-chart-fill" d={paths.fill} />
      <path className="portfolio-chart-line" d={paths.line} />
    </svg>
  );
}

export function PortfolioCard() {
  const [avatarReady, setAvatarReady] = useState(true);
  const [quotes, setQuotes] = useState<Record<string, Quote>>({});
  const [priceErrors, setPriceErrors] = useState<Record<string, string>>({});
  const [pricesLoaded, setPricesLoaded] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<number | null>(null);
  const [range, setRange] = useState<Range>("24H");
  const [historicalPoints, setHistoricalPoints] = useState<HistoricalPricePoint[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  useEffect(() => {
    let active = true;
    let requestInProgress = false;

    const refreshQuotes = async () => {
      if (requestInProgress) return;
      requestInProgress = true;
      try {
        const response = await fetch("/api/prices", { cache: "no-store" });
        if (!response.ok) throw new Error("Price service request failed");
        const payload: unknown = await response.json();
        if (!isPriceResponse(payload)) throw new Error("Price service response was invalid");

        if (!active) return;
        setQuotes(payload.quotes);
        setPriceErrors(payload.errors);
        setPricesLoaded(true);
        setLastUpdated(Date.now());
      } catch {
        if (!active) return;
        setQuotes({});
        setPriceErrors(
          Object.fromEntries(
            portfolioHoldings.map((holding) => [holding.symbol, "Data unavailable"]),
          ),
        );
        setPricesLoaded(true);
      } finally {
        requestInProgress = false;
      }
    };

    void refreshQuotes();
    const intervalId = window.setInterval(() => void refreshQuotes(), 60_000);
    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, []);

  useEffect(() => {
    let active = true;
    let requestInProgress = false;
    setHistoricalPoints([]);
    setHistoryLoading(true);

    const loadHistory = async () => {
      if (requestInProgress) return;
      requestInProgress = true;
      try {
        const response = await fetch(`/api/prices/history?range=${range}`, {
          cache: "no-store",
        });
        if (!response.ok) throw new Error("Portfolio history request failed");
        const payload: unknown = await response.json();
        if (!isHistoricalPriceResponse(payload) || payload.range !== range) {
          throw new Error("Portfolio history response was invalid");
        }

        if (active) setHistoricalPoints(payload.points);
      } catch {
        if (active) setHistoricalPoints([]);
      } finally {
        requestInProgress = false;
        if (active) setHistoryLoading(false);
      }
    };

    void loadHistory();
    const intervalId = window.setInterval(() => void loadHistory(), 60_000);
    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, [range]);

  const index = useMemo(
    () => calculatePortfolioIndex(historicalPoints),
    [historicalPoints],
  );
  const periodChange = index.values[index.values.length - 1];
  const updatedLabel =
    lastUpdated === null
      ? "Waiting for update"
      : `Updated ${timeFormatter.format(lastUpdated)}`;

  return (
    <section className="hero-portfolio-card" aria-label="My Portfolio">
      {avatarReady && (
        <Image
          className="hero-portfolio-avatar"
          src="/hero/float-3.png"
          alt="Md Monir Hosen portrait"
          width={64}
          height={64}
          sizes="(max-width: 767px) 52px, 64px"
          loading="lazy"
          onError={() => setAvatarReady(false)}
        />
      )}
      <div className="hero-portfolio-heading">
        <h2>My Portfolio</h2>
        <div className="hero-portfolio-live">
          <span className="hero-portfolio-live-label">
            <span className="hero-portfolio-live-dot" aria-hidden="true" />
            Live data
          </span>
          <time>{updatedLabel}</time>
        </div>
      </div>
      <div className="hero-portfolio-chart-header">
        <div className="hero-portfolio-chart-summary">
          <span>
            Period return · {index.assetCount}/{portfolioHoldings.filter((holding) => holding.live).length} live
          </span>
          <strong
            className={
              periodChange === undefined
                ? "hero-portfolio-unavailable"
                : periodChange >= 0
                  ? "is-profit"
                  : "is-loss"
            }
          >
            {periodChange !== undefined
              ? formatPercent(periodChange)
              : historyLoading
                ? "Loading…"
                : "Data unavailable"}
          </strong>
        </div>
        <div className="hero-portfolio-range-switch" role="group" aria-label="Chart range">
          {(["24H", "7D"] as const).map((value) => (
            <button
              key={value}
              className={range === value ? "is-selected" : undefined}
              type="button"
              aria-pressed={range === value}
              onClick={() => setRange(value)}
            >
              {value}
            </button>
          ))}
        </div>
      </div>
      <PortfolioChart values={index.values} range={range} loading={historyLoading} />
      <ul className="hero-portfolio-holdings">
        {portfolioHoldings.map((holding) => {
          const quote = quotes[holding.symbol];
          const hasQuote =
            holding.live && quote !== undefined && priceErrors[holding.symbol] === undefined;

          return (
            <li key={holding.symbol}>
              <div className="hero-portfolio-asset">
                <strong>{holding.symbol}</strong>
                <span>{holding.name}</span>
                <small>{holding.quantityLabel}</small>
              </div>
              <div className="hero-portfolio-value">
                <span className="hero-portfolio-price">
                  {hasQuote
                    ? currencyFormatter.format(quote.price)
                    : holding.live
                      ? pricesLoaded
                        ? "Data unavailable"
                        : "Loading…"
                      : currencyFormatter.format(holding.referencePrice)}
                </span>
                <div className="hero-portfolio-value-meta">
                  <span>
                    {holding.live
                      ? `Basis ${currencyFormatter.format(holding.referencePrice)}`
                      : "Manual · not live"}
                  </span>
                  {hasQuote ? (
                    <strong className={quote.change24h >= 0 ? "is-profit" : "is-loss"}>
                      {formatPercent(quote.change24h)}
                    </strong>
                  ) : holding.live ? null : (
                    <span>No live change</span>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="hero-portfolio-note">Display only. Not investment advice.</p>
    </section>
  );
}
