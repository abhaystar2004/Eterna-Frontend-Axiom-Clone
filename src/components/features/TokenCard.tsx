'use client';

import React from 'react';
import { TokenPair } from '@/types';
import {
  TrendingDown,
  Users,
  Globe,
  Activity,
  CheckCircle2,
  Music2,
  Zap,
} from 'lucide-react';
import { Tooltip, Popover } from '../ui';
import { useAppSelector } from '@/store/hooks';
import { formatCompactNumber } from '@/utils/formatters';

interface TokenCardProps {
  token: TokenPair;
}

export const TokenCard: React.FC<TokenCardProps> = React.memo(({ token }) => {
  const priceUpdate = useAppSelector(
    (state) => state.tokens.priceUpdates[token.id]
  );
  const isPositive = token.priceChange24h >= 0;
  const [animationKey, setAnimationKey] = React.useState(0);

  // Use updated price if available, otherwise use token price
  const priceDirection = priceUpdate?.direction;

  // Retrigger animation on price direction change
  React.useEffect(() => {
    if (priceDirection) {
      setAnimationKey((prev) => prev + 1);
    }
  }, [priceDirection]);

  // Random percentage values for indicators
  const percentages = {
    p1: Math.floor(Math.random() * 70),
    p2: Math.floor(Math.random() * 30),
    p3: Math.floor(Math.random() * 90),
    p4: Math.floor(Math.random() * 90),
    p5: Math.floor(Math.random() * 30),
  };

  // Dynamic status badges with pill styling (reduced to 4 for better mobile performance)
  const statusBadges = [
    {
      label: `${percentages.p1}%`,
      color: percentages.p1 > 30 ? 'text-red-500' : 'text-emerald-500',
      tooltip: 'Top Holder %',
      icon: 0,
    },
    {
      label: `${percentages.p2}%`,
      color: percentages.p2 > 15 ? 'text-emerald-500' : 'text-red-500',
      tooltip: 'Liquidity Score',
      icon: 1,
    },
    {
      label: 'DS',
      color: 'text-blue-400',
      tooltip: 'Developer Status',
      icon: -1,
    },
    {
      label: `${percentages.p3}%`,
      color: percentages.p3 > 40 ? 'text-emerald-500' : 'text-red-500',
      tooltip: 'Holder Distribution',
      icon: 3,
    },
  ];

  return (
    <div className="bg-[#111111] border-b border-r border-[#1f2937]/50 hover:bg-[#151515] active:bg-[#1a1a1a] transition-all px-2 sm:px-4 py-2 flex gap-2 sm:gap-2.5 group card-shimmer">
      {/* Left Column: Image + Username (takes full height) */}
      <div className="shrink-0 flex flex-col justify-between">
        <Popover
          content={
            <div className="p-2">
              <img
                src={token.image}
                alt={token.symbol}
                className="w-[200px] h-[200px] rounded-lg object-cover"
              />
              <p className="text-white text-sm font-semibold mt-2 text-center">
                {token.symbol}
              </p>
            </div>
          }
        >
          <div className="relative cursor-pointer">
            <img
              src={token.image}
              alt={token.symbol}
              width="76"
              height="76"
              loading="lazy"
              decoding="async"
              className={`w-[60px] h-[60px] sm:w-[76px] sm:h-[76px] rounded-md object-cover border-2 hover:border-green-300 transition-colors ${
                isPositive ? 'border-green-500' : 'border-red-500 hover:border-red-300'
              }`}
            />
            <Tooltip content="Verified Token">
              <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-green-600 rounded-full border-2 border-[#111111] flex items-center justify-center">
                <Music2 className="w-2.5 h-2.5 text-white" />
              </div>
            </Tooltip>
          </div>
        </Popover>
        <div className="text-gray-500 text-[11px] text-center mt-0.5">
          {token.symbol.slice(0, 4)}...pump
        </div>
      </div>

      {/* Right Content: Token Info + Stats + Badges */}
      <div className="flex-1 min-w-0 flex flex-col justify-between">
        {/* Top Row: Name/Details | Stats */}
        <div className="flex items-start justify-between gap-2 mb-1">
          {/* Token Info */}
          <div className="flex-1 min-w-0">
            {/* Symbol + Full Name */}
            <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
              <h3 className="font-bold text-white text-[17px] hover:text-blue-400 transition-colors">
                {token.symbol}
              </h3>
              <span className="text-gray-500 text-[15px] truncate font-semibold">
                {token.name}
              </span>
              {token.badges.some((b) => b.type === 'verified') && (
                <Tooltip content="Verified Token">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-500" />
                </Tooltip>
              )}
            </div>

            {/* Age + Icons Row - Simplified for performance */}
            <div className="flex items-center gap-2.5 text-xs">
              <Tooltip content="Token Age">
                <span className="text-teal-400 font-semibold text-[13px]">
                  {token.age}
                </span>
              </Tooltip>
              <Tooltip content="Social Links">
                <button className="hover:opacity-80 transition-opacity">
                  <Users className="w-4 h-4 text-blue-400 hover:text-gray-400" />
                </button>
              </Tooltip>
              <Tooltip content="Website">
                <button className="hover:opacity-80 transition-opacity">
                  <Globe className="w-4 h-4 text-white hover:text-gray-400" />
                </button>
              </Tooltip>
              <Tooltip content="Total Holders">
                <span className="text-white text-[13px] font-semibold">
                  {token.holders}
                </span>
              </Tooltip>
              <Tooltip content="Activity">
                <button className="hover:opacity-80 transition-opacity">
                  <Activity className="w-4 h-4 text-gray-400 hover:text-gray-400" />
                </button>
              </Tooltip>
              <Tooltip content="Total Transactions">
                <span className="text-white text-[13px] font-semibold">
                  {token.txns.buys + token.txns.sells}
                </span>
              </Tooltip>
            </div>
          </div>

          {/* Right: Stats Column */}
          <div className="text-right shrink-0 space-y-0">
            <Tooltip content="Market Cap">
              <div
                key={`mc-${animationKey}`}
                className={`flex items-center justify-end gap-1.5 transition-all duration-300 ${
                  priceDirection === 'up' || isPositive
                    ? 'price-flash-up'
                    : priceDirection === 'down' || !isPositive
                      ? 'price-flash-down'
                      : ''
                }`}
              >
                <span className="text-gray-600 text-[12px] font-bold">MC</span>
                <span
                  className={`font-bold text-[15px] transition-colors ${
                    priceDirection === 'up' || (priceDirection === undefined && isPositive)
                      ? 'text-green-500'
                      : priceDirection === 'down' || (priceDirection === undefined && !isPositive)
                        ? 'text-red-500'
                        : 'text-cyan-400'
                  }`}
                >
                  {formatCompactNumber(token.marketCap)}
                </span>
              </div>
            </Tooltip>
            <Tooltip content="24h Volume">
              <div className="flex items-center justify-end gap-1.5">
                <span className="text-gray-600 text-[11px] font-bold">V</span>
                <span className="text-white font-semibold text-[15px]">
                  {formatCompactNumber(token.volume24h)}
                </span>
              </div>
            </Tooltip>
            <Tooltip
              content={`F-Score: 1.563 | TX Count: ${token.txns.buys + token.txns.sells}`}
            >
              <div className="flex items-center gap-1.5 justify-end text-[10px] bg-[#0a0a0a] px-1.5 py-0.5 rounded">
                <span className="text-gray-600 text-[10px] font-bold">F</span>
                <svg className="w-3 h-3" viewBox="0 0 397.7 311.7">
                  <defs>
                    <linearGradient
                      id={`solGrad-${token.id}`}
                      x1="360.88"
                      y1="351.46"
                      x2="-263.33"
                      y2="-351.46"
                      gradientUnits="userSpaceOnUse"
                    >
                      <stop offset="0" stopColor="#00ffa3" />
                      <stop offset="1" stopColor="#dc1fff" />
                    </linearGradient>
                  </defs>
                  <path
                    fill={`url(#solGrad-${token.id})`}
                    d="M64.6 237.9c2.4-2.4 5.7-3.8 9.2-3.8h317.4c5.8 0 8.7 7 4.6 11.1l-62.7 62.7c-2.4 2.4-5.7 3.8-9.2 3.8H6.5c-5.8 0-8.7-7-4.6-11.1z"
                  />
                  <path
                    fill={`url(#solGrad-${token.id})`}
                    d="M64.6 3.8C67.1 1.4 70.4 0 73.8 0h317.4c5.8 0 8.7 7 4.6 11.1l-62.7 62.7c-2.4 2.4-5.7 3.8-9.2 3.8H6.5c-5.8 0-8.7-7-4.6-11.1z"
                  />
                  <path
                    fill={`url(#solGrad-${token.id})`}
                    d="M333.1 120.1c-2.4-2.4-5.7-3.8-9.2-3.8H6.5c-5.8 0-8.7 7-4.6 11.1l62.7 62.7c2.4 2.4 5.7 3.8 9.2 3.8h317.4c5.8 0 8.7-7 4.6-11.1z"
                  />
                </svg>
                <span className="text-white font-semibold text-[13px]">
                  1.563
                </span>
                <span className="text-gray-500 text-[10px] font-bold">TX</span>
                <span className="text-white text-[13px] font-semibold">
                  {' '}
                  {token.txns.buys + token.txns.sells}
                </span>
                <div className="w-8 h-0.5 bg-gray-800 rounded-full overflow-hidden flex">
                  <div
                    className="h-full bg-emerald-500"
                    style={{ width: '60%' }}
                  />
                  <div className="h-full bg-red-500" style={{ width: '40%' }} />
                </div>
              </div>
            </Tooltip>
          </div>
        </div>

        {/* Bottom Row: Status Badges | Button */}
        <div className="flex items-center justify-between gap-2 overflow-hidden mt-auto">
          {/* Status Badges Row - Pills */}
          <div className="flex items-center gap-1.5 text-xs font-semibold shrink min-w-0 overflow-x-hidden">
            {statusBadges.map((badge, idx) => (
              <Tooltip key={idx} content={badge.tooltip}>
                <div
                  className={`px-2 py-0.5 bg-black rounded-full flex items-center gap-1 ${badge.color} hover:bg-black/80 transition-all cursor-pointer shrink-0`}
                >
                  {badge.icon === 0 && <Users className="w-3 h-3" />}
                  {badge.icon === 1 && <Activity className="w-3 h-3" />}
                  {badge.icon === 3 && <TrendingDown className="w-3 h-3" />}
                  <span className="text-[11px]">{badge.label}</span>
                </div>
              </Tooltip>
            ))}
          </div>

          {/* Action Button */}
          <Tooltip content="Quick Trade">
            <button className="px-2.5 py-0.5 bg-blue-600 hover:bg-blue-400 text-white text-[13px] font-bold rounded-full flex items-center justify-center gap-1 transition-all shrink-0 hover:shadow-lg hover:shadow-blue-500/30">
              <Zap className="w-3.5 h-3.5 text-black" />
              <span className="whitespace-nowrap text-black">0 SOL</span>
            </button>
          </Tooltip>
        </div>
      </div>
    </div>
  );
});

TokenCard.displayName = 'TokenCard';
