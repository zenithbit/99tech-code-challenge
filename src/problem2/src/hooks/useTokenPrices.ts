import { useState, useEffect } from 'react';
import type { Token, TokenPrice } from '../types';

export function useTokenPrices() {
  const [tokens, setTokens] = useState<Token[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    fetch('https://interview.switcheo.com/prices.json', { signal: controller.signal })
      .then(res => {
        if (!res.ok) throw new Error('HTTP error ' + res.status);
        return res.json() as Promise<TokenPrice[]>;
      })
      .then(data => {
        // Keep the latest entry per currency (some appear multiple times)
        const latestPrices = new Map<string, TokenPrice>();
        data.forEach(item => {
          const existing = latestPrices.get(item.currency);
          if (!existing || new Date(item.date) > new Date(existing.date)) {
            latestPrices.set(item.currency, item);
          }
        });

        const tokenList: Token[] = Array.from(latestPrices.values())
          .filter(item => item.price > 0)
          .sort((a, b) => b.price - a.price)
          .map(item => ({ symbol: item.currency, price: item.price }));

        setTokens(tokenList);
      })
      .catch(err => {
        if (err.name !== 'AbortError') {
          setError('Failed to load token prices. Please refresh and try again.');
        }
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, []);

  return { tokens, loading, error };
}
