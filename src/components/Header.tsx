import { ShoppingBag } from 'lucide-react';
import type { ActiveTab } from '../types';

interface HeaderProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  cartCount: number;
  onOpenCart: () => void;
}

const NAV_ITEMS: Array<{ id: ActiveTab; label: string }> = [
  { id: 'marketplace', label: 'Marketplace' },
  { id: 'nutrition', label: 'Nutrition Hub' },
  { id: 'scanner', label: 'Barcode Scan' },
  { id: 'logistics', label: 'Logistics' },
  { id: 'arcade', label: 'Veggie Slash' },
];

export function Header({
  activeTab,
  onSelectTab,
  cartCount,
  onOpenCart,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 bg-[#F6F8F5] border-b border-[#DAE2D8]">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('marketplace')}
          className="font-display text-xl font-bold tracking-tight text-[#16422A] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#16422A]"
        >
          FASAL BAZAR
        </button>

        {/* Zone 2: 5 clean single-line text nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#16422A] ${
                  isActive
                    ? 'border-[#16422A] text-[#16422A] font-semibold'
                    : 'border-transparent text-[#506055] hover:text-[#141E17] hover:border-[#DAE2D8]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary CTA action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open shopping cart with ${cartCount} items`}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#16422A] rounded-lg hover:bg-[#1E5637] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16422A]"
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span className="tabular-nums">Cart ({cartCount})</span>
          </button>
        </div>
      </div>

      {/* Compact single-row mobile navigation strip */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden border-t border-[#DAE2D8] bg-white overflow-x-auto"
      >
        <div className="flex items-center gap-1 px-3 py-1.5 min-w-max">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`px-3 py-2 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'bg-[#16422A] text-white'
                    : 'text-[#506055] hover:bg-[#EEF2EC]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
