'use client';

import React from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { TokenPair, TokenStatus } from '@/types';
import { fetchTokensBatch } from '@/lib/api';
import { useAppSelector } from '@/store/hooks';
import { TokenCard } from './TokenCard';

interface TokenColumnProps {
  status: TokenStatus;
  title: string;
  icon: React.ReactNode;
  globalSortBy: 'mc' | 'volume' | 'price' | 'age';
}

interface ColumnHeaderProps {
  title: string;
  count: number;
  icon: React.ReactNode;
}

const ColumnHeader: React.FC<ColumnHeaderProps> = React.memo(
  ({ title, count, icon }) => {
    return (
      <div className="flex items-center justify-between px-3 py-2.5 bg-[#111111] border-b border-r border-[#1f2937]/50">
        <h2 className="text-base font-semibold text-white">{title}</h2>
        <div className="text-sm text-gray-400">{count} tokens</div>
      </div>
    );
  }
);

ColumnHeader.displayName = 'ColumnHeader';

export const TokenColumn: React.FC<TokenColumnProps> = (
  ({ status, title, icon, globalSortBy }) => {
    const listRef = React.useRef<any>(null);
    const priceUpdates = useAppSelector((state) => state.tokens.priceUpdates);
    const [lastUpdateTime, setLastUpdateTime] = React.useState(0);

    // Infinite query for this column
    const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } =
      useInfiniteQuery({
        queryKey: ['tokens', status, globalSortBy],
        queryFn: ({ pageParam = 0 }) => fetchTokensBatch(status, pageParam, 20),
        getNextPageParam: (lastPage, pages) =>
          lastPage.hasMore ? pages.length : undefined,
        initialPageParam: 0,
      });

    // Track when price updates change to trigger re-sorts
    React.useEffect(() => {
      setLastUpdateTime(Date.now());
    }, [priceUpdates]);

    // Flatten all pages into single array and sort by price updates
    const tokens = React.useMemo(
      () => {
        const allTokens = data?.pages.flatMap((page) => page.tokens) ?? [];
        // Sort: tokens with recent price updates come first
        return allTokens.sort((a, b) => {
          const hasUpdateA = !!priceUpdates[a.id];
          const hasUpdateB = !!priceUpdates[b.id];
          if (hasUpdateA && !hasUpdateB) return -1;
          if (!hasUpdateA && hasUpdateB) return 1;
          return 0;
        });
      },
      [data, priceUpdates, lastUpdateTime]
    );

    const totalCount = data?.pages[0]?.total ?? 0;

    // Handle scroll to load more
    const handleScroll = React.useCallback(
      (event: React.UIEvent<HTMLDivElement>) => {
        const { scrollTop, scrollHeight, clientHeight } = event.currentTarget;

        // Load more when scrolled to bottom 200px
        if (
          scrollHeight - scrollTop - clientHeight < 200 &&
          hasNextPage &&
          !isFetchingNextPage
        ) {
          fetchNextPage();
        }
      },
      [hasNextPage, isFetchingNextPage, fetchNextPage]
    );

    return (
      <div className="bg-[#111111] border-l border-t border-[#1f2937]/50 flex flex-col flex-1 min-h-0 first:rounded-tl-lg first:rounded-bl-lg last:rounded-tr-lg last:rounded-br-lg">
        <ColumnHeader title={title} count={totalCount} icon={icon} />

        <div
          className="overflow-y-auto scrollbar-thin flex-1 space-y-0"
          onScroll={handleScroll}
          ref={listRef}
        >
          {isLoading ? (
            // Loading skeleton
            Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="h-[120px] bg-[#1a1a1a] border-b border-r border-[#1f2937]/50 animate-pulse p-2 flex gap-2.5"
              >
                <div className="w-[76px] h-[76px] bg-[#222222] rounded-md" />
                <div className="flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="h-4 w-32 bg-[#222222] rounded" />
                    <div className="h-3 w-48 bg-[#222222] rounded" />
                  </div>
                </div>
              </div>
            ))
          ) : (
            <>
              {tokens.map((token) => (
                <TokenCard key={token.id} token={token} />
              ))}

              {/* Loading more indicator */}
              {isFetchingNextPage && (
                <div className="p-4 text-center">
                  <div className="inline-block w-6 h-6 border-3 border-blue-600 border-t-transparent rounded-full animate-spin" />
                </div>
              )}

              {/* End indicator */}
              {!hasNextPage && tokens.length > 0 && (
                <div className="p-3 text-center text-gray-500 text-xs">
                  All {totalCount} tokens loaded
                </div>
              )}
            </>
          )}
        </div>
      </div>
    );
  }
);
