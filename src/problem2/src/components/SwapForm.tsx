import { useState, useCallback, useMemo, useEffect } from 'react';
import { ArrowUpDown, AlertCircle, CheckCircle2, Loader2, RefreshCw, Info } from 'lucide-react';
import { useTokenPrices } from '../hooks/useTokenPrices';
import { TokenSelector } from './TokenSelector';
import type { Token } from '../types';

function formatOutput(value: number): string {
  if (value >= 1000) {
    return value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  if (value >= 1) {
    return value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 });
  }
  return value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 8 });
}

function formatUSD(value: number): string {
  return value.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 });
}

type FormErrors = {
  fromAmount?: string;
  sameToken?: string;
};

export default function SwapForm() {
  const { tokens, loading, error: fetchError } = useTokenPrices();

  const [fromToken, setFromToken] = useState<Token | null>(null);
  const [toToken, setToToken] = useState<Token | null>(null);
  const [fromAmount, setFromAmount] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFlipping, setIsFlipping] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  // Pre-select ETH → USDC once prices load
  useEffect(() => {
    if (tokens.length >= 2 && !fromToken && !toToken) {
      const eth = tokens.find(t => t.symbol === 'ETH') ?? tokens[0];
      const usdc = tokens.find(t => t.symbol === 'USDC') ?? tokens.find(t => t !== eth) ?? tokens[1];
      setFromToken(eth);
      setToToken(usdc);
    }
  }, [tokens, fromToken, toToken]);

  const exchangeRate = useMemo(() => {
    if (!fromToken || !toToken || fromToken.symbol === toToken.symbol) return null;
    return fromToken.price / toToken.price;
  }, [fromToken, toToken]);

  const parsedFromAmount = useMemo(() => {
    const n = parseFloat(fromAmount);
    return isNaN(n) ? 0 : n;
  }, [fromAmount]);

  const toAmount = useMemo(() => {
    if (!exchangeRate || parsedFromAmount <= 0) return null;
    return parsedFromAmount * exchangeRate;
  }, [parsedFromAmount, exchangeRate]);

  const fromUSD = useMemo(() => {
    if (!fromToken || parsedFromAmount <= 0) return null;
    return parsedFromAmount * fromToken.price;
  }, [fromToken, parsedFromAmount]);

  const toUSD = useMemo(() => {
    if (!toToken || !toAmount) return null;
    return toAmount * toToken.price;
  }, [toToken, toAmount]);

  const validate = useCallback((): boolean => {
    const newErrors: FormErrors = {};

    if (fromToken && toToken && fromToken.symbol === toToken.symbol) {
      newErrors.sameToken = 'Please select two different tokens';
    }

    if (!fromAmount || fromAmount === '0') {
      newErrors.fromAmount = 'Please enter an amount';
    } else if (parsedFromAmount <= 0) {
      newErrors.fromAmount = 'Amount must be greater than 0';
    } else if (!isFinite(parsedFromAmount)) {
      newErrors.fromAmount = 'Please enter a valid number';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [fromToken, toToken, fromAmount, parsedFromAmount]);

  const handleFlip = useCallback(() => {
    if (isFlipping || isSubmitting) return;
    setIsFlipping(true);
    const prevTo = toToken;
    const prevFrom = fromToken;
    setFromToken(prevTo);
    setToToken(prevFrom);
    if (toAmount !== null) {
      setFromAmount(formatOutput(toAmount));
    }
    setErrors({});
  }, [fromToken, toToken, toAmount, isFlipping, isSubmitting]);

  const handleFromAmountChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value;
      if (val === '' || /^\d*\.?\d*$/.test(val)) {
        setFromAmount(val);
        if (errors.fromAmount) setErrors(prev => ({ ...prev, fromAmount: undefined }));
      }
    },
    [errors.fromAmount],
  );

  const handleFromTokenSelect = useCallback(
    (token: Token) => {
      setFromToken(token);
      if (token.symbol === toToken?.symbol) setToToken(null);
      setErrors(prev => ({ ...prev, sameToken: undefined }));
    },
    [toToken],
  );

  const handleToTokenSelect = useCallback(
    (token: Token) => {
      setToToken(token);
      if (token.symbol === fromToken?.symbol) setFromToken(null);
      setErrors(prev => ({ ...prev, sameToken: undefined }));
    },
    [fromToken],
  );

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!fromToken || !toToken) return;
      if (!validate()) return;

      setIsSubmitting(true);

      // Simulate backend swap with a 2-second delay
      await new Promise(resolve => setTimeout(resolve, 2000));

      const msg = `Swapped ${parsedFromAmount} ${fromToken.symbol} → ${toAmount !== null ? formatOutput(toAmount) : '0'} ${toToken.symbol}`;
      setSuccessMsg(msg);
      setIsSubmitting(false);
      setShowSuccess(true);
      setFromAmount('');
      setErrors({});

      setTimeout(() => setShowSuccess(false), 4000);
    },
    [fromToken, toToken, parsedFromAmount, toAmount, validate],
  );

  const canSubmit = fromToken && toToken && fromToken.symbol !== toToken.symbol && parsedFromAmount > 0 && !isSubmitting;

  const buttonLabel = (() => {
    if (isSubmitting) return null;
    if (!fromToken || !toToken) return 'Select tokens to swap';
    if (fromToken.symbol === toToken.symbol) return 'Select different tokens';
    if (!fromAmount || parsedFromAmount <= 0) return 'Enter an amount';
    return 'Confirm Swap';
  })();

  // ─── Loading / Error states ───────────────────────────────────────────────

  if (loading) {
    return (
      <div className="bg-[#13131f]/80 backdrop-blur-xl border border-[#2a2a4a] rounded-3xl p-8 flex items-center justify-center min-h-[420px]">
        <div className="text-center space-y-3">
          <Loader2 className="w-9 h-9 text-purple-500 animate-spin mx-auto" />
          <p className="text-gray-400 text-sm">Loading token prices…</p>
        </div>
      </div>
    );
  }

  if (fetchError) {
    return (
      <div className="bg-[#13131f]/80 backdrop-blur-xl border border-[#2a2a4a] rounded-3xl p-8 flex items-center justify-center min-h-[420px]">
        <div className="text-center space-y-3">
          <AlertCircle className="w-9 h-9 text-red-400 mx-auto" />
          <p className="text-red-400 text-sm">{fetchError}</p>
          <button
            onClick={() => window.location.reload()}
            className="flex items-center gap-2 text-purple-400 hover:text-purple-300 transition-colors mx-auto mt-2"
          >
            <RefreshCw className="w-4 h-4" />
            <span className="text-sm font-medium">Retry</span>
          </button>
        </div>
      </div>
    );
  }

  // ─── Main Form ────────────────────────────────────────────────────────────

  return (
    <div className="relative">
      {/* Success toast */}
      {showSuccess && (
        <div className="absolute -top-20 left-0 right-0 slide-down bg-emerald-500/15 border border-emerald-500/30 rounded-2xl p-4 flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-emerald-400 font-semibold text-sm">Swap Successful!</p>
            <p className="text-emerald-400/70 text-xs mt-0.5">{successMsg}</p>
          </div>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-[#13131f]/80 backdrop-blur-xl border border-[#2a2a4a] rounded-3xl p-5 shadow-2xl shadow-black/50"
      >
        {/* ── Header ── */}
        <div className="flex items-center justify-between mb-5">
          <h1 className="text-white text-xl font-bold tracking-tight">Swap</h1>
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#1c1c2e] border border-[#2a2a4a]">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-gray-400 text-xs font-medium">Live prices</span>
          </div>
        </div>

        {/* ── From ── */}
        <div
          className={`bg-[#0d0d1a] rounded-2xl p-4 border transition-colors ${
            errors.fromAmount ? 'border-red-500/50' : 'border-[#2a2a4a] hover:border-[#3a3a6a]'
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-gray-500 text-xs font-medium uppercase tracking-wider">You pay</span>
            {fromUSD !== null && (
              <span className="text-gray-500 text-xs">{formatUSD(fromUSD)}</span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <TokenSelector
              tokens={tokens}
              selected={fromToken}
              onSelect={handleFromTokenSelect}
              excludeToken={toToken}
            />
            <input
              type="text"
              inputMode="decimal"
              value={fromAmount}
              onChange={handleFromAmountChange}
              placeholder="0.00"
              disabled={isSubmitting}
              className="flex-1 min-w-0 bg-transparent text-right text-2xl font-semibold text-white placeholder-gray-700 focus:outline-none disabled:opacity-50"
            />
          </div>
          {errors.fromAmount && (
            <p className="text-red-400 text-xs mt-2.5 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
              {errors.fromAmount}
            </p>
          )}
        </div>

        {/* ── Flip button ── */}
        <div className="flex items-center justify-center my-2.5">
          <button
            type="button"
            onClick={handleFlip}
            disabled={isSubmitting}
            onAnimationEnd={() => setIsFlipping(false)}
            className={`
              p-2.5 rounded-xl bg-[#1c1c2e] border border-[#2a2a4a]
              hover:border-purple-500/50 hover:bg-[#252540]
              disabled:opacity-40 disabled:cursor-not-allowed
              transition-colors duration-200 group focus:outline-none
              ${isFlipping ? 'spin-once' : ''}
            `}
          >
            <ArrowUpDown className="w-4 h-4 text-gray-400 group-hover:text-purple-400 transition-colors" />
          </button>
        </div>

        {/* ── To ── */}
        <div
          className={`bg-[#0d0d1a] rounded-2xl p-4 border transition-colors ${
            errors.sameToken ? 'border-red-500/50' : 'border-[#2a2a4a] hover:border-[#3a3a6a]'
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-gray-500 text-xs font-medium uppercase tracking-wider">You receive</span>
            {toUSD !== null && (
              <span className="text-gray-500 text-xs">{formatUSD(toUSD)}</span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <TokenSelector
              tokens={tokens}
              selected={toToken}
              onSelect={handleToTokenSelect}
              excludeToken={fromToken}
            />
            <div className="flex-1 min-w-0 text-right">
              {toAmount !== null ? (
                <span className="text-2xl font-semibold text-white">{formatOutput(toAmount)}</span>
              ) : (
                <span className="text-2xl font-semibold text-gray-700">0.00</span>
              )}
            </div>
          </div>
        </div>

        {errors.sameToken && (
          <p className="text-red-400 text-xs mt-2 flex items-center gap-1.5 px-1">
            <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
            {errors.sameToken}
          </p>
        )}

        {/* ── Exchange rate ── */}
        {exchangeRate && fromToken && toToken && (
          <div className="mt-4 px-1 flex items-center justify-between text-xs text-gray-500">
            <div className="flex items-center gap-1">
              <Info className="w-3.5 h-3.5" />
              <span>Rate</span>
            </div>
            <span className="text-gray-400 tabular-nums">
              1 {fromToken.symbol} ={' '}
              {exchangeRate >= 1000
                ? exchangeRate.toLocaleString('en-US', { maximumFractionDigits: 2 })
                : exchangeRate < 0.001
                ? exchangeRate.toExponential(4)
                : exchangeRate.toLocaleString('en-US', { maximumFractionDigits: 6 })}{' '}
              {toToken.symbol}
            </span>
          </div>
        )}

        {/* ── Submit ── */}
        <button
          type="submit"
          disabled={!canSubmit}
          className={`
            w-full mt-5 py-4 rounded-2xl font-bold text-base transition-all duration-200 focus:outline-none
            ${canSubmit
              ? 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 hover:-translate-y-0.5 active:translate-y-0 active:shadow-none'
              : 'bg-[#1c1c2e] text-gray-500 cursor-not-allowed border border-[#2a2a4a]'
            }
          `}
        >
          {isSubmitting ? (
            <span className="flex items-center justify-center gap-2">
              <Loader2 className="w-5 h-5 animate-spin" />
              Processing swap…
            </span>
          ) : (
            buttonLabel
          )}
        </button>

        <p className="text-center text-gray-700 text-xs mt-4 tracking-wide">
          Powered by 99Tech Exchange
        </p>
      </form>
    </div>
  );
}
