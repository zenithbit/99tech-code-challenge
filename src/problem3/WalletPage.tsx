import React, { useMemo } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

type Blockchain = "Osmosis" | "Ethereum" | "Arbitrum" | "Zilliqa" | "Neo";

interface WalletBalance {
  currency: string;
  amount: number;
  blockchain: Blockchain; // was missing from original interface
}

interface FormattedWalletBalance extends WalletBalance {
  formatted: string;
}

interface Props extends BoxProps {}

// ─── Constants (outside component — no re-creation on render) ─────────────────

const BLOCKCHAIN_PRIORITY: Record<string, number> = {
  Osmosis: 100,
  Ethereum: 50,
  Arbitrum: 30,
  Zilliqa: 20,
  Neo: 20,
};

// Pure function with no closure deps — defined outside component
const getPriority = (blockchain: string): number =>
  BLOCKCHAIN_PRIORITY[blockchain] ?? -99;

// ─── Component ────────────────────────────────────────────────────────────────

const WalletPage: React.FC<Props> = (props: Props) => {
  const { ...rest } = props; // `children` removed — was destructured but never used
  const balances = useWalletBalances();
  const prices = usePrices();

  const sortedBalances = useMemo<WalletBalance[]>(() => {
    return balances
      .filter((balance: WalletBalance) => {
        // Fixed: was checking undefined `lhsPriority`; filter condition was also
        // inverted (kept amount <= 0 instead of amount > 0)
        return getPriority(balance.blockchain) > -99 && balance.amount > 0;
      })
      .sort((lhs: WalletBalance, rhs: WalletBalance) => {
        // Subtraction handles equal case (returns 0) and is simpler than if/else
        return getPriority(rhs.blockchain) - getPriority(lhs.blockchain);
      });
  }, [balances]); // `prices` removed — was listed but never read inside callback

  const rows = useMemo(() => {
    // Single pass: merged the orphaned `formattedBalances` map into `rows`
    return sortedBalances.map((balance: FormattedWalletBalance) => {
      const formatted = balance.amount.toFixed();
      const usdValue = prices[balance.currency] * balance.amount;
      return (
        <WalletRow
          className={classes.row}
          key={balance.currency} // stable key — was `index`, which breaks reconciliation on reorder
          amount={balance.amount}
          usdValue={usdValue}
          formattedAmount={formatted}
        />
      );
    });
  }, [sortedBalances, prices]);

  return <div {...rest}>{rows}</div>;
};

export default WalletPage;
