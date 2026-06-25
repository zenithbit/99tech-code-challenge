import { useState, useRef, useEffect, useCallback } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';
import type { Token } from '../types';

interface TokenImageProps {
  symbol: string;
  size?: 'sm' | 'md';
}

function TokenImage({ symbol, size = 'md' }: TokenImageProps) {
  const [errored, setErrored] = useState(false);
  const dim = size === 'sm' ? 'w-6 h-6 text-[9px]' : 'w-8 h-8 text-xs';

  if (errored) {
    return (
      <div
        className={`${dim} rounded-full bg-gradient-to-br from-purple-500 to-indigo-500 flex items-center justify-center text-white font-bold flex-shrink-0`}
      >
        {symbol.slice(0, 2).toUpperCase()}
      </div>
    );
  }

  return (
    <img
      src={`/tokens/${symbol}.svg`}
      alt={symbol}
      className={`${dim} rounded-full object-contain flex-shrink-0`}
      onError={() => setErrored(true)}
    />
  );
}

interface TokenSelectorProps {
  tokens: Token[];
  selected: Token | null;
  onSelect: (token: Token) => void;
  excludeToken?: Token | null;
  placeholder?: string;
}

export function TokenSelector({ tokens, selected, onSelect, excludeToken, placeholder = 'Select token' }: TokenSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const filteredTokens = tokens.filter(t => {
    const matchesSearch = t.symbol.toLowerCase().includes(search.toLowerCase());
    const isExcluded = excludeToken?.symbol === t.symbol;
    return matchesSearch && !isExcluded;
  });

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => searchRef.current?.focus(), 80);
    } else {
      setSearch('');
    }
  }, [isOpen]);

  const handleSelect = useCallback(
    (token: Token) => {
      onSelect(token);
      setIsOpen(false);
    },
    [onSelect],
  );

  return (
    <div ref={containerRef} className="relative flex-shrink-0">
      <button
        type="button"
        onClick={() => setIsOpen(v => !v)}
        className={`
          flex items-center gap-2 px-3 py-2 rounded-xl border transition-all duration-200 focus:outline-none
          ${selected
            ? 'bg-[#1c1c2e] hover:bg-[#252540] border-[#2a2a4a] hover:border-[#3a3a6a]'
            : 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 border-transparent shadow-lg shadow-purple-500/20'
          }
          min-w-[130px]
        `}
      >
        {selected ? (
          <>
            <TokenImage symbol={selected.symbol} />
            <span className="text-white font-semibold text-sm truncate">{selected.symbol}</span>
            <ChevronDown
              className={`w-4 h-4 text-gray-400 ml-auto flex-shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
            />
          </>
        ) : (
          <>
            <span className="text-white font-semibold text-sm">{placeholder}</span>
            <ChevronDown className="w-4 h-4 text-white ml-auto flex-shrink-0" />
          </>
        )}
      </button>

      {isOpen && (
        <div className="absolute top-full mt-2 left-0 w-72 bg-[#13131f] border border-[#2a2a4a] rounded-2xl shadow-2xl shadow-black/50 z-50 overflow-hidden fade-in">
          {/* Search */}
          <div className="p-3 border-b border-[#2a2a4a]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
              <input
                ref={searchRef}
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search tokens..."
                className="w-full bg-[#0d0d1a] border border-[#2a2a4a] rounded-xl py-2 pl-9 pr-9 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/70 transition-colors"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Token list */}
          <div className="max-h-60 overflow-y-auto hide-scrollbar py-1">
            {filteredTokens.length === 0 ? (
              <div className="text-center text-gray-500 py-10 text-sm">No tokens found</div>
            ) : (
              filteredTokens.map(token => {
                const isSelected = selected?.symbol === token.symbol;
                return (
                  <button
                    key={token.symbol}
                    type="button"
                    onClick={() => handleSelect(token)}
                    className={`
                      w-full flex items-center gap-3 px-4 py-2.5 transition-colors text-left
                      ${isSelected
                        ? 'bg-purple-500/10 border-l-2 border-purple-500'
                        : 'hover:bg-[#1c1c2e] border-l-2 border-transparent'
                      }
                    `}
                  >
                    <TokenImage symbol={token.symbol} />
                    <div className="flex-1 min-w-0">
                      <div className="text-white font-semibold text-sm">{token.symbol}</div>
                      <div className="text-gray-500 text-xs">
                        ${token.price < 0.001
                          ? token.price.toExponential(3)
                          : token.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 6 })}
                      </div>
                    </div>
                    {isSelected && <div className="w-2 h-2 rounded-full bg-purple-500 flex-shrink-0" />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
