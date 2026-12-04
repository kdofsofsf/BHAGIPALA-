import { useState } from 'react';
import { Check, Plus, RefreshCw, ShieldCheck, X } from 'lucide-react';
import type {
  Product,
  RetailerQuote,
  UserHealthProfile,
} from '../types';
import { formatINR, getPriceComparison } from '../utils/commerce';
import {
  type DailyNutritionTotals,
  getPersonalizedHealthInsight,
} from '../utils/nutrition';
import { ProduceArtwork } from './ProduceArtwork';

interface ProductDetailModalProps {
  product: Product;
  healthProfile: UserHealthProfile;
  dailyTotals: DailyNutritionTotals;
  onClose: () => void;
  onAddToCart: (product: Product, quote: RetailerQuote, qty: number) => void;
  onLogIntake: (product: Product, servings: number) => void;
  onRefreshPrices: () => void;
}

export function ProductDetailModal({
  product,
  healthProfile,
  dailyTotals,
  onClose,
  onAddToCart,
  onLogIntake,
  onRefreshPrices,
}: ProductDetailModalProps) {
  const comparison = getPriceComparison(product);
  const [selectedRetailerId, setSelectedRetailerId] = useState(
    comparison.lowestQuote.retailerId
  );
  const [quantity, setQuantity] = useState(1);
  const [servingsToLog, setServingsToLog] = useState(1);
  const [loggedConfirm, setLoggedConfirm] = useState(false);
  const [addedConfirm, setAddedConfirm] = useState(false);

  const selectedQuote =
    product.retailers.find((r) => r.retailerId === selectedRetailerId) ??
    comparison.lowestQuote;

  const insight = getPersonalizedHealthInsight(
    product,
    healthProfile,
    dailyTotals
  );

  const handleAdd = () => {
    onAddToCart(product, selectedQuote, quantity);
    setAddedConfirm(true);
    window.setTimeout(() => setAddedConfirm(false), 1800);
  };

  const handleLog = () => {
    onLogIntake(product, servingsToLog);
    setLoggedConfirm(true);
    window.setTimeout(() => setLoggedConfirm(false), 1800);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 sm:p-6 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-5xl bg-white border border-[#DAE2D8] rounded-xl shadow-2xl max-h-[92vh] overflow-y-auto">
        {/* Top bar inside dialog */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-6 py-4 bg-white border-b border-[#DAE2D8]">
          <div className="min-w-0">
            <p className="text-xs text-[#506055] truncate">
              {product.category} · {product.qualityGrade} · Barcode{' '}
              <span className="font-mono">{product.barcode}</span>
            </p>
            <h2
              id="pdp-title"
              className="font-display text-xl sm:text-2xl font-semibold text-[#141E17] truncate"
            >
              {product.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product details"
            className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-[#DAE2D8] text-[#141E17] hover:bg-[#EEF2EC] transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 space-y-8">
          {/* Upper split: Left Imagery & Farm Provenance | Right Contiguous Purchase & Live Retailer Comparison */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-4">
              <div className="aspect-[4/3] w-full rounded-lg overflow-hidden border border-[#DAE2D8] bg-[#F6F8F5]">
                <ProduceArtwork artwork={product.artwork} />
              </div>

              <div className="space-y-2 text-sm">
                <p className="text-[#141E17] leading-relaxed">
                  {product.description}
                </p>
                <div className="pt-2 border-t border-[#DAE2D8] grid grid-cols-2 gap-3 text-xs text-[#506055]">
                  <div>
                    <span className="block text-[#141E17] font-semibold">
                      Verified Farmer
                    </span>
                    {product.farmerName}
                  </div>
                  <div>
                    <span className="block text-[#141E17] font-semibold">
                      Origin &amp; Distance
                    </span>
                    {product.farmLocation} · {product.distanceKm} km
                  </div>
                  <div>
                    <span className="block text-[#141E17] font-semibold">
                      Harvest Status
                    </span>
                    {product.harvestDate}
                  </div>
                  <div>
                    <span className="block text-[#141E17] font-semibold">
                      MSP Benchmark
                    </span>
                    <span className="font-mono tabular-nums">
                      {formatINR(product.mspBenchmark)} / {product.unitLabel}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Real-Time Retailer Comparison & Add to Cart */}
            <div className="lg:col-span-7 space-y-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h3 className="font-display text-lg font-semibold text-[#141E17]">
                    Live Retailer Price Comparison
                  </h3>
                  <p className="text-xs text-[#506055]">
                    Per {product.unitLabel} · Save up to{' '}
                    <span className="font-semibold text-[#16422A]">
                      {comparison.savingsPercent}% ({formatINR(comparison.savingsAmount)})
                    </span>{' '}
                    vs. average online retail
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onRefreshPrices}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#16422A] border border-[#DAE2D8] rounded-lg hover:bg-[#EEF2EC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                  Refresh Quotes
                </button>
              </div>

              <div className="border border-[#DAE2D8] rounded-lg overflow-hidden">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#F6F8F5] border-b border-[#DAE2D8] text-xs text-[#506055]">
                    <tr>
                      <th className="py-2.5 px-3 font-medium">Retailer</th>
                      <th className="py-2.5 px-3 font-medium">Delivery</th>
                      <th className="py-2.5 px-3 font-medium text-right">Price</th>
                      <th className="py-2.5 px-3 font-medium text-right">Select</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DAE2D8]">
                    {comparison.sortedQuotes.map((quote) => {
                      const isBest =
                        quote.retailerId === comparison.lowestQuote.retailerId;
                      const isSelected =
                        quote.retailerId === selectedQuote.retailerId;
                      return (
                        <tr
                          key={quote.retailerId}
                          className={
                            isSelected ? 'bg-[#F2F7F3]' : 'bg-white hover:bg-[#FAFBF9]'
                          }
                        >
                          <td className="py-2.5 px-3">
                            <div className="font-medium text-[#141E17]">
                              {quote.retailerName}
                            </div>
                            <div className="text-xs text-[#506055]">
                              {isBest ? 'Lowest live rate · ' : ''}
                              Updated {quote.lastUpdatedSecAgo}s ago
                            </div>
                          </td>
                          <td className="py-2.5 px-3 text-xs text-[#506055]">
                            {quote.inStock ? quote.deliveryTime : 'Out of stock'}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-semibold tabular-nums text-[#141E17]">
                            {formatINR(quote.price)}
                          </td>
                          <td className="py-2.5 px-3 text-right">
                            <button
                              type="button"
                              disabled={!quote.inStock}
                              onClick={() => setSelectedRetailerId(quote.retailerId)}
                              className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                                isSelected
                                  ? 'bg-[#16422A] text-white'
                                  : 'border border-[#DAE2D8] text-[#141E17] hover:bg-[#EEF2EC]'
                              }`}
                            >
                              {isSelected ? 'Selected' : 'Choose'}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Contiguous Purchase Controls */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <div>
                  <div className="text-xs text-[#506055]">
                    Selected: {selectedQuote.retailerName}
                  </div>
                  <div className="font-mono text-2xl font-semibold tabular-nums text-[#141E17]">
                    {formatINR(selectedQuote.price * quantity)}
                    <span className="text-xs font-sans font-normal text-[#506055] ml-1.5">
                      for {quantity} × {product.unitLabel}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="inline-flex items-center border border-[#DAE2D8] rounded-lg">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                      className="w-10 h-10 text-base font-semibold text-[#141E17] hover:bg-[#EEF2EC] cursor-pointer"
                    >
                      −
                    </button>
                    <span className="w-10 text-center font-mono text-sm font-semibold tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                      aria-label="Increase quantity"
                      className="w-10 h-10 text-base font-semibold text-[#141E17] hover:bg-[#EEF2EC] cursor-pointer"
                    >
                      +
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleAdd}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#16422A] rounded-lg hover:bg-[#1E5637] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {addedConfirm ? (
                      <>
                        <Check className="w-4 h-4" aria-hidden="true" />
                        Added to Cart
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4" aria-hidden="true" />
                        Add to Cart
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <hr className="border-[#DAE2D8]" />

          {/* Lower Section: Complete Nutrition Facts + Daily Intake Logging + Personalized Health Insights */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left 7 cols: Protein, Carbs, Fiber, Vitamins & Minerals */}
            <div className="lg:col-span-7 space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h3 className="font-display text-lg font-semibold text-[#141E17]">
                    Nutritional Profile
                  </h3>
                  <p className="text-xs text-[#506055]">
                    Per serving ({product.nutrition.servingSizeLabel}) · Glycemic Index:{' '}
                    <span className="font-semibold text-[#141E17]">
                      {product.nutrition.glycemicIndex}
                    </span>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <label htmlFor="pdp-servings" className="text-xs text-[#506055]">
                    Servings
                  </label>
                  <select
                    id="pdp-servings"
                    value={servingsToLog}
                    onChange={(e) => setServingsToLog(Number(e.target.value))}
                    className="h-9 px-2 text-xs font-mono border border-[#DAE2D8] rounded-lg bg-white"
                  >
                    <option value={0.5}>0.5×</option>
                    <option value={1}>1×</option>
                    <option value={1.5}>1.5×</option>
                    <option value={2}>2×</option>
                  </select>
                  <button
                    type="button"
                    onClick={handleLog}
                    className="h-9 px-3.5 text-xs font-semibold rounded-lg border border-[#16422A] text-[#16422A] hover:bg-[#16422A] hover:text-white transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {loggedConfirm ? 'Logged to Today' : 'Log to Daily Intake'}
                  </button>
                </div>
              </div>

              {/* Macronutrients Strip */}
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                {[
                  { label: 'Calories', value: `${product.nutrition.calories}`, unit: 'kcal' },
                  { label: 'Protein', value: `${product.nutrition.proteinG}`, unit: 'g' },
                  { label: 'Carbs', value: `${product.nutrition.carbsG}`, unit: 'g' },
                  { label: 'Fiber', value: `${product.nutrition.fiberG}`, unit: 'g' },
                  { label: 'Healthy Fat', value: `${product.nutrition.fatG}`, unit: 'g' },
                  { label: 'Sugars', value: `${product.nutrition.sugarG}`, unit: 'g' },
                ].map((macro) => (
                  <div
                    key={macro.label}
                    className="p-3 rounded-lg bg-[#F6F8F5] border border-[#DAE2D8]"
                  >
                    <div className="text-xs text-[#506055]">{macro.label}</div>
                    <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-[#141E17]">
                      {macro.value}
                      <span className="text-xs font-normal text-[#506055] ml-0.5">
                        {macro.unit}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Vitamins & Minerals 2-column breakdown */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h4 className="text-sm font-semibold text-[#141E17]">
                    Key Vitamins
                  </h4>
                  <div className="space-y-3">
                    {product.nutrition.vitamins.map((vit) => (
                      <div key={vit.name} className="space-y-1">
                        <div className="flex items-baseline justify-between text-xs">
                          <span className="font-medium text-[#141E17]">
                            {vit.name}
                          </span>
                          <span className="font-mono tabular-nums text-[#506055]">
                            {vit.amount} {vit.unit} · {vit.dailyValuePercent}% DV
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-[#EEF2EC] overflow-hidden">
                          <div
                            className="h-full bg-[#16422A] rounded-full"
                            style={{
                              width: `${Math.min(100, vit.dailyValuePercent)}%`,
                            }}
                          />
                        </div>
                        <p className="text-xs text-[#506055]">{vit.benefit}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="text-sm font-semibold text-[#141E17]">
                    Essential Minerals
                  </h4>
                  <div className="space-y-3">
                    {product.nutrition.minerals.map((min) => (
                      <div key={min.name} className="space-y-1">
                        <div className="flex items-baseline justify-between text-xs">
                          <span className="font-medium text-[#141E17]">
                            {min.name}
                          </span>
                          <span className="font-mono tabular-nums text-[#506055]">
                            {min.amount} {min.unit} · {min.dailyValuePercent}% DV
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-[#EEF2EC] overflow-hidden">
                          <div
                            className="h-full bg-[#B45309] rounded-full"
                            style={{
                              width: `${Math.min(100, min.dailyValuePercent)}%`,
                            }}
                          />
                        </div>
                        <p className="text-xs text-[#506055]">{min.benefit}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Right 5 cols: Personalized Health Insights */}
            <div className="lg:col-span-5 p-5 rounded-xl bg-[#F2F7F3] border border-[#DAE2D8] space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-[#16422A]">
                    Personalized Health Insight · {insight.matchLabel}
                  </p>
                  <h4 className="mt-1 font-display text-lg font-semibold text-[#141E17]">
                    {insight.headline}
                  </h4>
                </div>
                <ShieldCheck
                  className="w-5 h-5 text-[#16422A] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
              </div>

              <ul className="space-y-2 text-sm text-[#141E17] list-disc pl-4">
                {insight.reasons.map((reason, idx) => (
                  <li key={idx} className="leading-snug">
                    {reason}
                  </li>
                ))}
              </ul>

              <div className="pt-3 border-t border-[#DAE2D8] space-y-2.5 text-xs text-[#506055]">
                <div>
                  <span className="font-semibold text-[#141E17]">
                    Today&apos;s Nutrition Impact:{' '}
                  </span>
                  {insight.dailyGapContribution}
                </div>
                <div>
                  <span className="font-semibold text-[#141E17]">
                    Recommended Serving:{' '}
                  </span>
                  {insight.recommendedPortion}
                </div>
                <div>
                  <span className="font-semibold text-[#141E17]">
                    Smart Kitchen Pairing:{' '}
                  </span>
                  {insight.smartPairing}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
