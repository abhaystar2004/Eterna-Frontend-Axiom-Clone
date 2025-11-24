import { useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useAppDispatch } from '@/store/hooks';
import { updatePrice } from '@/store/slices/tokensSlice';
import { TokenPair, PriceUpdate } from '@/types';
import { updateTokenPrice } from '@/lib/mockData';

const UPDATE_INTERVAL = 2000; // Check for updates every 2000ms (more frequent random checks)
const PRICE_CHANGE_FACTOR = 0.08; // Max 8% change per update
const UPDATE_PROBABILITY = 0.15; // 15% chance any token updates per interval (makes it random)

export const useWebSocketMock = (enabled: boolean = true) => {
  const queryClient = useQueryClient();
  const dispatch = useAppDispatch();
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!enabled) return;

    intervalRef.current = setInterval(() => {
      // Collect tokens from all three column queries
      const allTokens: TokenPair[] = [];
      const statuses: Array<'new' | 'final-stretch' | 'migrated'> = ['new', 'final-stretch', 'migrated'];
      const sortBys: Array<'mc' | 'volume' | 'price' | 'age'> = ['mc', 'volume', 'price', 'age'];

      // Try to get tokens from all possible query keys
      for (const status of statuses) {
        for (const sortBy of sortBys) {
          const cacheData = queryClient.getQueryData<any>(['tokens', status, sortBy]);
          if (cacheData?.pages) {
            const tokens = cacheData.pages.flatMap((page: any) => page.tokens || []);
            allTokens.push(...tokens);
          }
        }
      }

      // Deduplicate by token ID
      const uniqueTokenMap = new Map<string, TokenPair>();
      allTokens.forEach((token) => {
        if (!uniqueTokenMap.has(token.id)) {
          uniqueTokenMap.set(token.id, token);
        }
      });

      const tokensToUpdate = Array.from(uniqueTokenMap.values());
      if (tokensToUpdate.length === 0) return;

      // For each token, independently decide if it updates (more random distribution)
      tokensToUpdate.forEach((token) => {
        // Random chance for this token to update
        if (Math.random() > UPDATE_PROBABILITY) return;

        const changePercent = (Math.random() - 0.5) * 2 * PRICE_CHANGE_FACTOR;
        
        // Update the price history in mock data
        updateTokenPrice(token.id, changePercent);
        
        const priceUpdate: PriceUpdate = {
          id: token.id,
          price: token.price * (1 + changePercent / 100),
          timestamp: Date.now(),
          direction: changePercent > 0 ? 'up' : changePercent < 0 ? 'down' : 'neutral',
        };

        // Update Redux store for UI transitions
        dispatch(updatePrice(priceUpdate));

        // Update React Query cache for all column queries containing this token
        for (const status of statuses) {
          for (const sortBy of sortBys) {
            interface TokensQueryPage {
              tokens?: TokenPair[];
              [key: string]: any;
            }

            interface TokensQueryData {
              pages?: TokensQueryPage[];
              pageParams?: unknown[];
              [key: string]: any;
            }

            queryClient.setQueryData<TokensQueryData>(['tokens', status, sortBy], (oldData: TokensQueryData | undefined) => {
              if (!oldData?.pages) return oldData;
              return {
                ...oldData,
                pages: oldData.pages.map((page: TokensQueryPage) => ({
                  ...page,
                  tokens: (page.tokens || []).map((t: TokenPair) =>
                    t.id === token.id
                      ? {
                          ...t,
                          price: t.price * (1 + changePercent / 100),
                          priceChange24h: t.priceChange24h + changePercent,
                        }
                      : t
                  ),
                })),
              };
            });
          }
        }
      });
    }, UPDATE_INTERVAL);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [enabled, queryClient, dispatch]);
};
