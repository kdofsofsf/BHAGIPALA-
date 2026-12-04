import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  Coins,
  Plus,
  RefreshCw,
  ScanBarcode,
  Search,
} from 'lucide-react';
import { PRODUCT_CATEGORIES } from '../data/products';
import type {
  ActiveTab,
  Product,
  ProductCategory,
  RetailerQuote,
  UserHealthProfile,
} from '../types';
import { formatINR, getPriceComparison } from '../utils/commerce';
import {
  type DailyNutritionTotals,
  type EvaluatedAchievements,
  percentOfTarget,
} from '../utils/nutrition';
import { ProduceArtwork } from './ProduceArtwork';
import { VeggieSlashGame } from './VeggieSlashGame';

interface MarketplaceViewProps {
  products: Product[];
  healthProfile: UserHealthProfile;
  dailyTotals: DailyNutritionTotals;
  achievements: EvaluatedAchievements;
  bestVeggieScore: number;
  lastTickLabel: string;
  onRefreshPrices: () => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, quote: RetailerQuote, qty: number) => void;
  onNavigateTab: (tab: ActiveTab) => void;
  onVeggieRunFinished: (result: {
    score: number;
    maxCombo: number;
    slicedCount: number;
  }) => void;
}

type SortOption = 'savings' | 'price_asc' | 'protein_desc' | 'distance_asc';

export function MarketplaceView({
  products,
  healthProfile,
  dailyTotals,
  achievements,
  bestVeggieScore,
  lastTickLabel,
  onRefreshPrices,
  onSelectProduct,
  onAddToCart,
  onNavigateTab,
  onVeggieRunFinished,
}: MarketplaceViewProps) {
  const [selectedCategory, setSelectedCategory] =
    useState<ProductCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('savings');

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      const catOk =
        selectedCategory === 'All' || p.category === selectedCategory;
      const searchOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.farmLocation.toLowerCase().includes(q) ||
        p.barcode.includes(q);
      return catOk && searchOk;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price_asc') {
        return (
          getPriceComparison(a).lowestQuote.price -
          getPriceComparison(b).lowestQuote.price
        );
      }
      if (sortBy === 'protein_desc') {
        return b.nutrition.proteinG - a.nutrition.proteinG;
      }
      if (sortBy === 'distance_asc') {
        return a.distanceKm - b.distanceKm;
      }
      return (
        getPriceComparison(b).savingsPercent -
        getPriceComparison(a).savingsPercent
      );
    });
  }, [products, selectedCategory, searchQuery, sortBy]);

  const proteinPct = percentOfTarget(
    dailyTotals.proteinG,
    healthProfile.dailyTargets.proteinG
  );
  const caloriePct = percentOfTarget(
    dailyTotals.calories,
    healthProfile.dailyTargets.calories
  );

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-8 space-y-10">
      {/* Storefront Hero Section */}
      <section className="rounded-2xl bg-[#16422A] text-white p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-4">
          <p className="text-xs font-medium text-[#A7D7BA]">
            Direct Farm-to-Buyer Marketplace · Live Retailer Comparison · Nutrition Intelligence
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.1] text-balance">
            Fair farm-gate prices, compared live against top retailers.
          </h1>
          <p className="text-sm sm:text-base text-white/80 max-w-xl leading-relaxed">
            Compare Fasal Bazar Direct rates in real time with BigBasket, Blinkit, Reliance Fresh, and DMart Ready. Click any crop to inspect protein, carbohydrates, vitamins, minerals, and personalized health insights.
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <a
              href="#catalog-section"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-white text-[#16422A] rounded-lg hover:bg-[#EEF2EC] transition-colors whitespace-nowrap"
            >
              Browse Live Catalog
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={() => onNavigateTab('scanner')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white border border-white/30 rounded-lg hover:bg-white/10 transition-colors whitespace-nowrap cursor-pointer"
            >
              <ScanBarcode className="w-4 h-4" aria-hidden="true" />
              Scan In-Store Barcode
            </button>
          </div>
        </div>

        {/* Right Hero Proof Metrics (Quantitative Rigor, No Pill Spam) */}
        <div className="lg:col-span-5 grid grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-white/10 border border-white/15 space-y-1">
            <div className="text-xs text-[#A7D7BA]">Average Retail Savings</div>
            <div className="font-mono text-2xl sm:text-3xl font-semibold tabular-nums">
              18%–28%
            </div>
            <div className="text-xs text-white/70">
              Direct farm-gate pricing vs. 4 online grocers
            </div>
          </div>
          <div className="p-4 rounded-xl bg-white/10 border border-white/15 space-y-1">
            <div className="text-xs text-[#A7D7BA]">Verified Harvests</div>
            <div className="font-mono text-2xl sm:text-3xl font-semibold tabular-nums">
              {products.length} Crops
            </div>
            <div className="text-xs text-white/70">
              Full macros, vitamins &amp; minerals per item
            </div>
          </div>
          <div className="p-4 rounded-xl bg-white/10 border border-white/15 space-y-1">
            <div className="text-xs text-[#A7D7BA]">Active Logistics</div>
            <div className="font-mono text-2xl sm:text-3xl font-semibold tabular-nums">
              5 Fleets
            </div>
            <div className="text-xs text-white/70">
              Mini-trucks, cold vans &amp; farm pickup
            </div>
          </div>
          <div className="p-4 rounded-xl bg-white/10 border border-white/15 space-y-1">
            <div className="text-xs text-[#A7D7BA]">Live Rate Sync</div>
            <div className="font-mono text-lg sm:text-xl font-semibold tabular-nums pt-1">
              {lastTickLabel}
            </div>
            <button
              type="button"
              onClick={onRefreshPrices}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#FDE68A] hover:underline cursor-pointer pt-0.5"
            >
              <RefreshCw className="w-3 h-3" aria-hidden="true" />
              Refresh live quotes
            </button>
          </div>
        </div>
      </section>

      {/* Main Split: Left 8/9 Cols Storefront Catalog | Right 4/3 Cols Wellness + Side Veggie Slash Game */}
      <div
        id="catalog-section"
        className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start"
      >
        {/* Left Main Marketplace Column */}
        <div className="xl:col-span-8 space-y-6">
          {/* Category Filter Strip */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#141E17]">
                  Live Farm &amp; Retailer Price Comparison
                </h2>
                <p className="text-xs text-[#506055]">
                  Click any product card for full protein, carbohydrate, vitamin, and mineral nutrition profiles.
                </p>
              </div>
              <button
                type="button"
                onClick={onRefreshPrices}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#16422A] bg-white border border-[#DAE2D8] rounded-lg hover:bg-[#EEF2EC] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                Update Live Prices
              </button>
            </div>

            <div
              role="tablist"
              aria-label="Product categories"
              className="flex flex-wrap gap-1.5 p-1.5 bg-[#EEF2EC] rounded-xl"
            >
              {PRODUCT_CATEGORIES.map((category) => {
                const isActive = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedCategory(category)}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-white text-[#16422A] shadow-xs'
                        : 'text-[#506055] hover:text-[#141E17]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            {/* Search & Sort Row */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search
                  className="w-4 h-4 text-[#506055] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label="Search crops, categories, farms, or barcodes"
                  placeholder="Search tomatoes, spinach, quinoa, Nashik, or barcode..."
                  className="w-full h-10 pl-10 pr-3 text-sm bg-white border border-[#DAE2D8] rounded-lg text-[#141E17] focus:outline-2 focus:outline-[#16422A]"
                />
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <label
                  htmlFor="catalog-sort"
                  className="text-xs font-medium text-[#506055] whitespace-nowrap"
                >
                  Sort by
                </label>
                <select
                  id="catalog-sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="h-10 px-3 text-xs font-medium bg-white border border-[#DAE2D8] rounded-lg text-[#141E17]"
                >
                  <option value="savings">Highest Savings %</option>
                  <option value="price_asc">Lowest Live Price</option>
                  <option value="protein_desc">Highest Protein</option>
                  <option value="distance_asc">Closest Farm</option>
                </select>
              </div>
            </div>
          </div>

          {/* Product Grid */}
          {filteredProducts.length === 0 ? (
            <div className="bg-white border border-[#DAE2D8] rounded-xl py-14 px-6 text-center space-y-3">
              <p className="font-display text-xl font-semibold text-[#141E17]">
                No produce matched &ldquo;{searchQuery}&rdquo;
              </p>
              <p className="text-sm text-[#506055]">
                Try clearing your search filter or switching back to All categories.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                }}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#16422A] rounded-lg cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div
              data-testid="product-grid"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
            >
              {filteredProducts.map((product) => {
                const cmp = getPriceComparison(product);
                const topCompetitors = cmp.sortedQuotes
                  .filter((q) => q.retailerId !== cmp.lowestQuote.retailerId && q.inStock)
                  .slice(0, 2);

                return (
                  <article
                    key={product.id}
                    className="group bg-white border border-[#DAE2D8] rounded-xl overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div>
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        className="block w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#16422A]"
                      >
                        <div className="aspect-[4/3] w-full overflow-hidden bg-[#F6F8F5] border-b border-[#DAE2D8]">
                          <ProduceArtwork artwork={product.artwork} />
                        </div>
                        <div className="p-4 pb-3 space-y-1.5">
                          <p className="text-xs text-[#506055] truncate">
                            {product.category} · {product.unitLabel} ·{' '}
                            {product.distanceKm} km
                          </p>
                          <h3 className="text-base font-semibold text-[#141E17] group-hover:text-[#16422A] transition-colors leading-snug">
                            {product.name}
                          </h3>
                          <p className="text-xs font-mono tabular-nums text-[#506055]">
                            {product.nutrition.proteinG}g Protein ·{' '}
                            {product.nutrition.carbsG}g Carbs ·{' '}
                            {product.nutrition.calories} kcal
                          </p>
                        </div>
                      </button>

                      {/* Real-time Price Comparison Mini-Table */}
                      <div className="px-4 pb-3 space-y-1">
                        <div className="flex items-baseline justify-between">
                          <span className="text-xs font-semibold text-[#16422A]">
                            {cmp.lowestQuote.retailerName}
                          </span>
                          <span className="font-mono text-base font-semibold tabular-nums text-[#141E17]">
                            {formatINR(cmp.lowestQuote.price)}
                          </span>
                        </div>
                        {topCompetitors.map((comp) => (
                          <div
                            key={comp.retailerId}
                            className="flex items-baseline justify-between text-xs text-[#506055]"
                          >
                            <span className="truncate">{comp.retailerName}</span>
                            <span className="font-mono tabular-nums line-through">
                              {formatINR(comp.price)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Card Footer Actions */}
                    <div className="px-4 py-3 border-t border-[#DAE2D8] bg-[#FAFBF9] flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        className="text-xs font-semibold text-[#16422A] hover:underline whitespace-nowrap cursor-pointer"
                      >
                        Nutrition &amp; Prices
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onAddToCart(product, cmp.lowestQuote, 1)
                        }
                        aria-label={`Add ${product.name} to cart at ${formatINR(cmp.lowestQuote.price)}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-[#16422A] hover:bg-[#1E5637] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        Add · Save {cmp.savingsPercent}%
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Side Rail: Playable Veggie Slash Game on Side + Daily Nutrition & Wellness Progress */}
        <aside className="xl:col-span-4 space-y-6 xl:sticky xl:top-22">
          {/* Playable Side Mini-Game */}
          <div className="bg-white border border-[#DAE2D8] rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#141E17]">
                  Veggie Slash Mini-Game
                </h2>
                <p className="text-xs text-[#506055]">
                  Slice flying farm veggies to earn Fasal Coins &amp; XP.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('arcade')}
                className="text-xs font-semibold text-[#16422A] hover:underline whitespace-nowrap cursor-pointer"
              >
                Full Screen
              </button>
            </div>

            <VeggieSlashGame
              variant="dock"
              bestScore={bestVeggieScore}
              onExpandToFull={() => onNavigateTab('arcade')}
              onRunFinished={onVeggieRunFinished}
            />
          </div>

          {/* Daily Nutrition & Gamified Wellness Snapshot */}
          <div className="bg-white border border-[#DAE2D8] rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#141E17]">
                  Daily Wellness Tracker
                </h2>
                <p className="text-xs text-[#506055]">
                  Level {achievements.level} · {achievements.levelTitle}
                </p>
              </div>
              <div className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-[#B45309] tabular-nums">
                <Coins className="w-4 h-4" aria-hidden="true" />
                {achievements.availableCoins} Coins
              </div>
            </div>

            <div className="space-y-3">
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-[#141E17]">Protein Today</span>
                  <span className="font-mono tabular-nums text-[#506055]">
                    {dailyTotals.proteinG}g / {healthProfile.dailyTargets.proteinG}g
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[#EEF2EC] overflow-hidden">
                  <div
                    className="h-full bg-[#16422A] rounded-full"
                    style={{ width: `${Math.min(100, proteinPct)}%` }}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-[#141E17]">Calories Today</span>
                  <span className="font-mono tabular-nums text-[#506055]">
                    {dailyTotals.calories} / {healthProfile.dailyTargets.calories} kcal
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[#EEF2EC] overflow-hidden">
                  <div
                    className="h-full bg-[#B45309] rounded-full"
                    style={{ width: `${Math.min(100, caloriePct)}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[#DAE2D8] flex items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 text-[#506055]">
                <Award className="w-4 h-4 text-[#B45309]" aria-hidden="true" />
                {achievements.unlocked.length} /{' '}
                {achievements.unlocked.length + achievements.locked.length}{' '}
                Achievements
              </span>
              <button
                type="button"
                onClick={() => onNavigateTab('nutrition')}
                className="font-semibold text-[#16422A] hover:underline whitespace-nowrap cursor-pointer"
              >
                Open Nutrition Hub
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
