'use client';

import React from 'react';
import { Zap, Flame, CheckCircle2 } from 'lucide-react';
import { TokenColumn } from './TokenColumn';

interface TokenCardGridProps {
  tokens?: any[];
  isLoading?: boolean;
  globalSortBy?: 'mc' | 'volume' | 'price' | 'age';
  mobileTab?: 'new' | 'final-stretch' | 'migrated';
}

export const TokenCardGrid: React.FC<TokenCardGridProps> = ({
  tokens,
  isLoading,
  globalSortBy = 'mc',
  mobileTab = 'new',
}) => {
  const [activeTab, setActiveTab] = React.useState<
    'new' | 'final-stretch' | 'migrated'
  >('new');

  return (
    <div className="flex-1 overflow-hidden min-h-0 mb-6 flex flex-col">
      {/* Mobile/Tablet: Single Column (< lg - below 1024px) - tabs are in parent */}
      <div className="lg:hidden flex flex-col flex-1 overflow-hidden min-h-0">
        {mobileTab === 'new' && (
          <TokenColumn
            status="new"
            title="New Pairs"
            icon={<Zap className="w-4 h-4 text-yellow-400" />}
            globalSortBy={globalSortBy}
          />
        )}
        {mobileTab === 'final-stretch' && (
          <TokenColumn
            status="final-stretch"
            title="Final Stretch"
            icon={<Flame className="w-4 h-4 text-yellow-400" />}
            globalSortBy={globalSortBy}
          />
        )}
        {mobileTab === 'migrated' && (
          <TokenColumn
            status="migrated"
            title="Migrated"
            icon={<CheckCircle2 className="w-4 h-4 text-green-400" />}
            globalSortBy={globalSortBy}
          />
        )}
      </div>

      {/* Desktop: 3 Columns Side by Side with Progressive Loading (lg and above - 1024px+) */}
      <div className="hidden lg:grid grid-cols-3 gap-0 flex-1 overflow-hidden min-h-0 mb-6 rounded-lg">
        <TokenColumn
          status="new"
          title="New Pairs"
          icon={<Zap className="w-4 h-4 text-yellow-400" />}
          globalSortBy={globalSortBy}
        />
        <TokenColumn
          status="final-stretch"
          title="Final Stretch"
          icon={<Flame className="w-4 h-4 text-yellow-400" />}
          globalSortBy={globalSortBy}
        />
        <TokenColumn
          status="migrated"
          title="Migrated"
          icon={<CheckCircle2 className="w-4 h-4 text-green-400" />}
          globalSortBy={globalSortBy}
        />
      </div>
    </div>
  );
};

TokenCardGrid.displayName = 'TokenCardGrid';
