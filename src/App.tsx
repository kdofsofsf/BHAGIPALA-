import { useEffect, useMemo, useRef, useState } from 'react';
import { Award, X } from 'lucide-react';
import { BarcodeScannerView } from './components/BarcodeScannerView';
import { CartCheckoutDrawer } from './components/CartCheckoutDrawer';
import { Header } from './components/Header';
import { LogisticsView } from './components/LogisticsView';
import { MarketplaceView } from './components/MarketplaceView';
import { NutritionHubView } from './components/NutritionHubView';
import { ProductDetailModal } from './components/ProductDetailModal';
import { VeggieSlashGame } from './components/VeggieSlashGame';
import { DEFAULT_HEALTH_PROFILE } from './data/achievements';
import { TRANSPORT_FLEET } from './data/logistics';
import { INITIAL_PRODUCTS } from './data/products';
import type {
  ActiveTab,
  CartItem,
  IntakeLogEntry,
  OrderRecord,
  Product,
  RetailerQuote,
  UserHealthProfile,
  UserProgressStats,
} from './types';
import { tickLiveRetailerPrices } from './utils/commerce';
import {
  aggregateDailyIntake,
  createIntakeEntry,
  evaluateAchievements,
} from './utils/nutrition';

const STORAGE_KEY = 'fasal_bazar_state_v1';

interface PersistedState {
  cart: CartItem[];
  healthProfile: UserHealthProfile;
  intakeLog: IntakeLogEntry[];
  orders: OrderRecord[];
  stats: UserProgressStats;
  selectedTransportId: string;
  customProducts: Product[];
}

const DEFAULT_STATS: UserProgressStats = {
  inspectedProductIds: [],
  scannedBarcodes: [],
  cartAdditions: 0,
  ordersCompleted: 0,
  servingsLogged: 0,
  bestVeggieScore: 0,
  bestVeggieCombo: 0,
  totalVeggiesSliced: 0,
  redeemedCoins: 0,
};

function loadPersisted(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) throw new Error('empty');
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      cart: Array.isArray(parsed.cart) ? parsed.cart : [],
      healthProfile: parsed.healthProfile ?? DEFAULT_HEALTH_PROFILE,
      intakeLog: Array.isArray(parsed.intakeLog) ? parsed.intakeLog : [],
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      stats: { ...DEFAULT_STATS, ...(parsed.stats ?? {}) },
      selectedTransportId:
        parsed.selectedTransportId ?? TRANSPORT_FLEET[0].id,
      customProducts: Array.isArray(parsed.customProducts)
        ? parsed.customProducts
        : [],
    };
  } catch {
    return {
      cart: [],
      healthProfile: DEFAULT_HEALTH_PROFILE,
      intakeLog: [],
      orders: [],
      stats: DEFAULT_STATS,
      selectedTransportId: TRANSPORT_FLEET[0].id,
      customProducts: [],
    };
  }
}

export default function App() {
  const initialPersisted = useMemo(() => loadPersisted(), []);
  const urlParams = useMemo(() => {
    if (typeof window === 'undefined') return new URLSearchParams();
    return new URLSearchParams(window.location.search);
  }, []);
  const autoStartGame = urlParams.get('autostart') === '1';

  const [activeTab, setActiveTab] = useState<ActiveTab>(
    autoStartGame ? 'arcade' : 'marketplace'
  );
  const [products, setProducts] = useState<Product[]>(() => [
    ...initialPersisted.customProducts,
    ...INITIAL_PRODUCTS,
  ]);
  const [customProducts, setCustomProducts] = useState<Product[]>(
    initialPersisted.customProducts
  );
  const [cart, setCart] = useState<CartItem[]>(initialPersisted.cart);
  const [healthProfile, setHealthProfile] = useState<UserHealthProfile>(
    initialPersisted.healthProfile
  );
  const [intakeLog, setIntakeLog] = useState<IntakeLogEntry[]>(
    initialPersisted.intakeLog
  );
  const [orders, setOrders] = useState<OrderRecord[]>(initialPersisted.orders);
  const [stats, setStats] = useState<UserProgressStats>(initialPersisted.stats);
  const [selectedTransportId, setSelectedTransportId] = useState<string>(
    initialPersisted.selectedTransportId
  );

  const [selectedProductId, setSelectedProductId] = useState<string | null>(
    null
  );
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [priceTickSeed, setPriceTickSeed] = useState(1);
  const [lastTickLabel, setLastTickLabel] = useState('Just synced');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const dailyTotals = useMemo(
    () => aggregateDailyIntake(intakeLog),
    [intakeLog]
  );
  const achievements = useMemo(() => evaluateAchievements(stats), [stats]);
  const prevUnlockedCountRef = useRef(achievements.unlocked.length);

  // Persist app state cleanly to localStorage
  useEffect(() => {
    try {
      const payload: PersistedState = {
        cart,
        healthProfile,
        intakeLog,
        orders,
        stats,
        selectedTransportId,
        customProducts,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    cart,
    healthProfile,
    intakeLog,
    orders,
    stats,
    selectedTransportId,
    customProducts,
  ]);

  // Show subtle toast whenever a new wellness achievement unlocks
  useEffect(() => {
    if (achievements.unlocked.length > prevUnlockedCountRef.current) {
      const newest =
        achievements.unlocked[achievements.unlocked.length - 1];
      setToastMessage(
        `Achievement Unlocked: ${newest.title} (+${newest.xpReward} XP · +${newest.coinReward} Coins)`
      );
    }
    prevUnlockedCountRef.current = achievements.unlocked.length;
  }, [achievements.unlocked]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [activeTab]);

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 4200);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  // Real-time retailer price comparison ticker (updates every 18s)
  useEffect(() => {
    const id = window.setInterval(() => {
      setPriceTickSeed((seed) => {
        const nextSeed = seed + 1;
        setProducts((prev) => tickLiveRetailerPrices(prev, nextSeed));
        setLastTickLabel(
          new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          })
        );
        return nextSeed;
      });
    }, 18000);
    return () => window.clearInterval(id);
  }, []);

  const handleManualPriceRefresh = () => {
    const nextSeed = priceTickSeed + 1;
    setPriceTickSeed(nextSeed);
    setProducts((prev) => tickLiveRetailerPrices(prev, nextSeed));
    setLastTickLabel(
      new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    );
  };

  const handleSelectProduct = (product: Product) => {
    setSelectedProductId(product.id);
    setStats((prev) => {
      if (prev.inspectedProductIds.includes(product.id)) return prev;
      return {
        ...prev,
        inspectedProductIds: [...prev.inspectedProductIds, product.id],
      };
    });
  };

  const handleAddToCart = (
    product: Product,
    quote: RetailerQuote,
    qty: number
  ) => {
    setCart((prev) => {
      const existing = prev.find(
        (c) =>
          c.productId === product.id && c.retailerId === quote.retailerId
      );
      if (existing) {
        return prev.map((c) =>
          c.productId === product.id && c.retailerId === quote.retailerId
            ? { ...c, quantity: c.quantity + qty, unitPrice: quote.price }
            : c
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          retailerId: quote.retailerId,
          retailerName: quote.retailerName,
          unitPrice: quote.price,
          quantity: qty,
        },
      ];
    });
    setStats((prev) => ({ ...prev, cartAdditions: prev.cartAdditions + 1 }));
    setToastMessage(`Added ${qty}× ${product.name} (${quote.retailerName}) to cart.`);
  };

  const handleUpdateCartQty = (
    productId: string,
    retailerId: string,
    delta: number
  ) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId && item.retailerId === retailerId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (productId: string, retailerId: string) => {
    setCart((prev) =>
      prev.filter(
        (item) =>
          !(item.productId === productId && item.retailerId === retailerId)
      )
    );
  };

  const handleLogIntake = (product: Product, servings: number) => {
    const entry = createIntakeEntry(product, servings);
    setIntakeLog((prev) => [entry, ...prev]);
    setStats((prev) => ({ ...prev, servingsLogged: prev.servingsLogged + 1 }));
  };

  const handleScanResolved = (barcode: string) => {
    setStats((prev) => {
      if (prev.scannedBarcodes.includes(barcode)) return prev;
      return {
        ...prev,
        scannedBarcodes: [...prev.scannedBarcodes, barcode],
      };
    });
  };

  const handleCompleteOrder = (order: OrderRecord, coinsRedeemed: number) => {
    setOrders((prev) => [order, ...prev]);
    setCart([]);
    setStats((prev) => ({
      ...prev,
      ordersCompleted: prev.ordersCompleted + 1,
      redeemedCoins: prev.redeemedCoins + coinsRedeemed,
    }));
  };

  const handleVeggieRunFinished = (result: {
    score: number;
    maxCombo: number;
    slicedCount: number;
  }) => {
    setStats((prev) => ({
      ...prev,
      bestVeggieScore: Math.max(prev.bestVeggieScore, result.score),
      bestVeggieCombo: Math.max(prev.bestVeggieCombo, result.maxCombo),
      totalVeggiesSliced: prev.totalVeggiesSliced + result.slicedCount,
    }));
  };

  const handleAddFarmerListing = (newProduct: Product) => {
    setCustomProducts((prev) => [newProduct, ...prev]);
    setProducts((prev) => [newProduct, ...prev]);
    setToastMessage(`Published "${newProduct.name}" to the live Marketplace.`);
  };

  const selectedProduct = useMemo(
    () => products.find((p) => p.id === selectedProductId) ?? null,
    [products, selectedProductId]
  );

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8F5] text-[#141E17]">
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        cartCount={totalCartItems}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <main className="flex-1">
        {activeTab === 'marketplace' && (
          <MarketplaceView
            products={products}
            healthProfile={healthProfile}
            dailyTotals={dailyTotals}
            achievements={achievements}
            bestVeggieScore={stats.bestVeggieScore}
            lastTickLabel={lastTickLabel}
            onRefreshPrices={handleManualPriceRefresh}
            onSelectProduct={handleSelectProduct}
            onAddToCart={handleAddToCart}
            onNavigateTab={setActiveTab}
            onVeggieRunFinished={handleVeggieRunFinished}
          />
        )}

        {activeTab === 'nutrition' && (
          <NutritionHubView
            healthProfile={healthProfile}
            onUpdateProfile={setHealthProfile}
            intakeLog={intakeLog}
            dailyTotals={dailyTotals}
            onRemoveLogEntry={(id) =>
              setIntakeLog((prev) => prev.filter((e) => e.id !== id))
            }
            onClearLog={() => setIntakeLog([])}
            onLogProduct={handleLogIntake}
            onSelectProduct={handleSelectProduct}
            products={products}
            achievements={achievements}
          />
        )}

        {activeTab === 'scanner' && (
          <BarcodeScannerView
            products={products}
            healthProfile={healthProfile}
            dailyTotals={dailyTotals}
            onScanResolved={handleScanResolved}
            onSelectProduct={handleSelectProduct}
            onAddToCart={handleAddToCart}
            onLogIntake={handleLogIntake}
          />
        )}

        {activeTab === 'logistics' && (
          <LogisticsView
            selectedTransportId={selectedTransportId}
            onSelectTransport={setSelectedTransportId}
            onAddFarmerListing={handleAddFarmerListing}
          />
        )}

        {activeTab === 'arcade' && (
          <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-8 space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#16422A]">
                  Harvest Arcade · Earn Wellness XP &amp; Checkout Coins
                </p>
                <h1 className="font-display text-3xl font-semibold text-[#141E17]">
                  Veggie Slash Arena
                </h1>
              </div>
              <div className="text-xs font-mono tabular-nums text-[#506055]">
                Best Score: <strong className="text-[#141E17]">{stats.bestVeggieScore}</strong> · Max Combo:{' '}
                <strong className="text-[#141E17]">{stats.bestVeggieCombo}x</strong> · Available Coins:{' '}
                <strong className="text-[#B45309]">{achievements.availableCoins}</strong>
              </div>
            </div>

            <VeggieSlashGame
              variant="full"
              bestScore={stats.bestVeggieScore}
              autoStart={autoStartGame}
              onRunFinished={handleVeggieRunFinished}
            />
          </div>
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[#DAE2D8] bg-white mt-12">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#506055]">
          <div>
            <span className="font-display font-semibold text-[#16422A]">
              FASAL BAZAR
            </span>{' '}
            · Direct Farm-to-Buyer Marketplace, Real-Time Price Discovery &amp; Integrated Logistics
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setActiveTab('marketplace')}
              className="hover:text-[#141E17] cursor-pointer"
            >
              Marketplace
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('nutrition')}
              className="hover:text-[#141E17] cursor-pointer"
            >
              Nutrition Hub
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('scanner')}
              className="hover:text-[#141E17] cursor-pointer"
            >
              Barcode Scanner
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('logistics')}
              className="hover:text-[#141E17] cursor-pointer"
            >
              Farm Logistics
            </button>
          </div>
        </div>
      </footer>

      {/* Product Detail, Retailer Price Comparison & Nutrition Studio Modal */}
      {selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          healthProfile={healthProfile}
          dailyTotals={dailyTotals}
          onClose={() => setSelectedProductId(null)}
          onAddToCart={handleAddToCart}
          onLogIntake={handleLogIntake}
          onRefreshPrices={handleManualPriceRefresh}
        />
      )}

      {/* Slide-Over Cart & Secure Checkout Drawer */}
      <CartCheckoutDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        products={products}
        selectedTransportId={selectedTransportId}
        onSelectTransport={setSelectedTransportId}
        availableCoins={achievements.availableCoins}
        orders={orders}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onCompleteOrder={handleCompleteOrder}
      />

      {/* Non-intrusive Feedback / Achievement Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-40 max-w-sm bg-[#16422A] text-white px-4 py-3 rounded-xl shadow-lg border border-white/15 flex items-center gap-3 text-xs font-medium"
        >
          <Award className="w-4 h-4 text-[#FDE68A] shrink-0" aria-hidden="true" />
          <span className="flex-1">{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Dismiss notification"
            className="text-white/75 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
