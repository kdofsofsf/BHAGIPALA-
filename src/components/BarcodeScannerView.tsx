import { useEffect, useRef, useState } from 'react';
import { Camera, CameraOff, Plus, ScanBarcode, Search } from 'lucide-react';
import type { Product, RetailerQuote, UserHealthProfile } from '../types';
import { formatINR, getPriceComparison } from '../utils/commerce';
import {
  type DailyNutritionTotals,
  getPersonalizedHealthInsight,
} from '../utils/nutrition';
import { ProduceArtwork } from './ProduceArtwork';

interface BarcodeScannerViewProps {
  products: Product[];
  healthProfile: UserHealthProfile;
  dailyTotals: DailyNutritionTotals;
  onScanResolved: (barcode: string) => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, quote: RetailerQuote, qty: number) => void;
  onLogIntake: (product: Product, servings: number) => void;
}

/** Deterministic SVG barcode visual generated from EAN-13 digits */
function BarcodeStripes({ code }: { code: string }) {
  const digits = code.replace(/\D/g, '').padEnd(13, '0').slice(0, 13);
  const bars: Array<{ x: number; w: number }> = [];
  let cursor = 6;
  // Guard bars
  bars.push({ x: cursor, w: 2 }, { x: cursor + 4, w: 2 });
  cursor += 9;
  for (let i = 0; i < digits.length; i++) {
    const d = parseInt(digits[i], 10);
    const w1 = (d % 3) + 1.5;
    const gap = ((d + 1) % 3) + 1.5;
    const w2 = ((d + 2) % 2) + 1.5;
    bars.push({ x: cursor, w: w1 });
    cursor += w1 + gap;
    bars.push({ x: cursor, w: w2 });
    cursor += w2 + 2.2;
  }
  bars.push({ x: cursor + 2, w: 2 }, { x: cursor + 6, w: 2 });

  return (
    <svg
      viewBox={`0 0 ${Math.ceil(cursor + 14)} 48`}
      className="w-full h-11"
      aria-hidden="true"
    >
      <rect width="100%" height="48" fill="#FFFFFF" />
      {bars.map((b, idx) => (
        <rect
          key={idx}
          x={b.x}
          y={4}
          width={b.w}
          height={32}
          fill="#141E17"
        />
      ))}
      <text
        x="50%"
        y="45"
        textAnchor="middle"
        fill="#141E17"
        fontSize="8.5"
        fontFamily="IBM Plex Mono, monospace"
      >
        {digits}
      </text>
    </svg>
  );
}

export function BarcodeScannerView({
  products,
  healthProfile,
  dailyTotals,
  onScanResolved,
  onSelectProduct,
  onAddToCart,
  onLogIntake,
}: BarcodeScannerViewProps) {
  const [manualCode, setManualCode] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [scannedProduct, setScannedProduct] = useState<Product | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraStatus, setCameraStatus] = useState('');
  const [loggedNote, setLoggedNote] = useState('');

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scanTimerRef = useRef<number | null>(null);

  const stopCamera = () => {
    if (scanTimerRef.current !== null) {
      window.clearInterval(scanTimerRef.current);
      scanTimerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const resolveBarcode = (rawCode: string) => {
    const clean = rawCode.trim();
    if (!clean) {
      setErrorMsg('Enter a 13-digit EAN barcode or tap a shelf item below.');
      return;
    }
    const found = products.find((p) => p.barcode === clean);
    if (!found) {
      setErrorMsg(
        `No Fasal Bazar item matched barcode "${clean}". Try one of the shelf barcodes below.`
      );
      setScannedProduct(null);
      return;
    }
    setErrorMsg('');
    setManualCode(clean);
    setScannedProduct(found);
    setLoggedNote('');
    onScanResolved(clean);
  };

  const startCamera = async () => {
    setErrorMsg('');
    setCameraStatus('Requesting camera access...');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraStatus('');
      setErrorMsg(
        'Live camera is not available in this browser. Use manual barcode entry or tap an in-store shelf barcode below.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      setCameraActive(true);
      setCameraStatus('Camera active — hold an EAN-13 produce label inside the frame.');
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }

      // Use native BarcodeDetector API when supported by Chromium
      const DetectorCtor = (
        window as unknown as {
          BarcodeDetector?: new (opts: { formats: string[] }) => {
            detect: (
              source: HTMLVideoElement
            ) => Promise<Array<{ rawValue: string }>>;
          };
        }
      ).BarcodeDetector;

      if (DetectorCtor && videoRef.current) {
        const detector = new DetectorCtor({
          formats: ['ean_13', 'ean_8', 'upc_a', 'code_128'],
        });
        scanTimerRef.current = window.setInterval(async () => {
          if (!videoRef.current || videoRef.current.readyState < 2) return;
          try {
            const detected = await detector.detect(videoRef.current);
            if (detected.length > 0 && detected[0].rawValue) {
              resolveBarcode(detected[0].rawValue);
              stopCamera();
              setCameraStatus(`Detected barcode ${detected[0].rawValue}`);
            }
          } catch {
            // Ignore transient frame decode errors
          }
        }, 450);
      } else {
        setCameraStatus(
          'Camera preview active. Native BarcodeDetector is unavailable in this browser — enter the code below or tap a shelf barcode.'
        );
      }
    } catch {
      stopCamera();
      setCameraStatus('');
      setErrorMsg(
        'Camera permission was declined or no camera was found. You can still type any EAN-13 barcode or tap a shelf tag below.'
      );
    }
  };

  const comparison = scannedProduct ? getPriceComparison(scannedProduct) : null;
  const insight = scannedProduct
    ? getPersonalizedHealthInsight(scannedProduct, healthProfile, dailyTotals)
    : null;

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="border-b border-[#DAE2D8] pb-6 space-y-2 max-w-2xl">
        <p className="text-xs font-medium text-[#16422A]">
          In-Store Companion · Instant Price Check &amp; Nutrition Lookup
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#141E17] text-balance">
          In-Store Barcode Scanner
        </h1>
        <p className="text-sm text-[#506055] leading-relaxed">
          Scan any produce barcode while shopping in a supermarket to compare live prices against Fasal Bazar Direct and inspect protein, carbohydrates, vitamins, and minerals instantly.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left 5 cols: Camera Viewport & Manual EAN-13 Lookup */}
        <div className="lg:col-span-5 bg-white border border-[#DAE2D8] rounded-xl p-5 space-y-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-lg font-semibold text-[#141E17]">
              Optical Scanner
            </h2>
            {cameraActive ? (
              <button
                type="button"
                onClick={stopCamera}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#B91C1C] border border-[#FECACA] bg-[#FEF2F2] rounded-lg cursor-pointer"
              >
                <CameraOff className="w-3.5 h-3.5" aria-hidden="true" />
                Stop Camera
              </button>
            ) : (
              <button
                type="button"
                onClick={startCamera}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#16422A] hover:bg-[#1E5637] rounded-lg cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" aria-hidden="true" />
                Start Camera Scan
              </button>
            )}
          </div>

          {/* Viewfinder */}
          <div className="relative aspect-[16/10] w-full rounded-lg overflow-hidden bg-[#141E17] flex items-center justify-center">
            <video
              ref={videoRef}
              playsInline
              muted
              className={`w-full h-full object-cover ${cameraActive ? 'block' : 'hidden'}`}
            />
            {!cameraActive && (
              <div className="text-center px-6 space-y-2">
                <ScanBarcode
                  className="w-10 h-10 text-white/75 mx-auto"
                  aria-hidden="true"
                />
                <p className="text-sm font-medium text-white">
                  Ready for In-Store Scan
                </p>
                <p className="text-xs text-white/70">
                  Launch camera above, type an EAN-13 code, or tap a shelf barcode to test immediately.
                </p>
              </div>
            )}
            {/* Subtle corner alignment reticle */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-6 border border-white/25 rounded-md"
            >
              <div className="absolute left-4 right-4 top-1/2 h-0.5 bg-[#4ADE80]/80" />
            </div>
          </div>

          {cameraStatus && (
            <p className="text-xs text-[#16422A] font-medium">{cameraStatus}</p>
          )}

          {/* Manual EAN-13 Lookup Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              resolveBarcode(manualCode);
            }}
            className="space-y-2"
          >
            <label
              htmlFor="barcode-input"
              className="block text-xs font-semibold text-[#141E17]"
            >
              Manual EAN-13 Barcode Entry
            </label>
            <div className="flex gap-2">
              <input
                id="barcode-input"
                type="text"
                inputMode="numeric"
                value={manualCode}
                onChange={(e) => setManualCode(e.target.value)}
                placeholder="e.g. 8906124001021"
                className="flex-1 h-10 px-3 font-mono text-sm border border-[#DAE2D8] rounded-lg bg-[#F6F8F5] text-[#141E17] focus:bg-white focus:outline-2 focus:outline-[#16422A]"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 h-10 text-sm font-semibold text-white bg-[#16422A] hover:bg-[#1E5637] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Search className="w-4 h-4" aria-hidden="true" />
                Lookup
              </button>
            </div>
            {errorMsg && (
              <p role="alert" className="text-xs font-medium text-[#B91C1C]">
                {errorMsg}
              </p>
            )}
          </form>
        </div>

        {/* Right 7 cols: Instant Scan Result Panel */}
        <div className="lg:col-span-7 bg-white border border-[#DAE2D8] rounded-xl p-6">
          {!scannedProduct || !comparison || !insight ? (
            <div className="py-12 text-center space-y-3">
              <p className="font-display text-xl font-semibold text-[#141E17]">
                No Barcode Scanned Yet
              </p>
              <p className="text-sm text-[#506055] max-w-md mx-auto">
                Tap any of the in-store shelf barcode labels below or type an EAN-13 number to compare live supermarket prices and inspect full macro, vitamin, and mineral facts.
              </p>
            </div>
          ) : (
            <div className="space-y-6" data-testid="scan-result">
              <div className="flex flex-col sm:flex-row gap-5 items-start">
                <div className="w-full sm:w-44 aspect-[4/3] rounded-lg overflow-hidden border border-[#DAE2D8] shrink-0">
                  <ProduceArtwork artwork={scannedProduct.artwork} />
                </div>
                <div className="flex-1 min-w-0 space-y-2">
                  <p className="text-xs text-[#506055] font-mono">
                    EAN-13: {scannedProduct.barcode} · {scannedProduct.category}
                  </p>
                  <h2 className="font-display text-2xl font-semibold text-[#141E17]">
                    {scannedProduct.name}
                  </h2>
                  <p className="text-sm text-[#506055]">
                    Lowest Live Price:{' '}
                    <span className="font-mono font-semibold text-[#16422A] text-base">
                      {formatINR(comparison.lowestQuote.price)}
                    </span>{' '}
                    via {comparison.lowestQuote.retailerName} (Avg. supermarket{' '}
                    <span className="font-mono line-through">
                      {formatINR(comparison.averageRetailPrice)}
                    </span>{' '}
                    · Save {comparison.savingsPercent}%)
                  </p>
                  <div className="flex flex-wrap gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        onAddToCart(scannedProduct, comparison.lowestQuote, 1)
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#16422A] hover:bg-[#1E5637] rounded-lg cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      Add to Cart ({formatINR(comparison.lowestQuote.price)})
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onLogIntake(scannedProduct, 1);
                        setLoggedNote('Logged 1 serving to your daily tracker.');
                      }}
                      className="px-4 py-2 text-xs font-semibold text-[#16422A] border border-[#16422A] rounded-lg hover:bg-[#F2F7F3] cursor-pointer"
                    >
                      Log 1 Serving
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectProduct(scannedProduct)}
                      className="px-4 py-2 text-xs font-semibold text-[#141E17] border border-[#DAE2D8] rounded-lg hover:bg-[#EEF2EC] cursor-pointer"
                    >
                      Full Comparison &amp; Nutrition
                    </button>
                  </div>
                  {loggedNote && (
                    <p className="text-xs font-medium text-[#16422A]">
                      {loggedNote}
                    </p>
                  )}
                </div>
              </div>

              {/* Quick Macros + Vitamins + Minerals */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-[#DAE2D8]">
                <div className="p-3 rounded-lg bg-[#F6F8F5] border border-[#DAE2D8]">
                  <div className="text-xs text-[#506055]">Protein</div>
                  <div className="font-mono text-lg font-semibold tabular-nums text-[#141E17]">
                    {scannedProduct.nutrition.proteinG}g
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-[#F6F8F5] border border-[#DAE2D8]">
                  <div className="text-xs text-[#506055]">Carbohydrates</div>
                  <div className="font-mono text-lg font-semibold tabular-nums text-[#141E17]">
                    {scannedProduct.nutrition.carbsG}g
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-[#F6F8F5] border border-[#DAE2D8]">
                  <div className="text-xs text-[#506055]">Top Vitamin</div>
                  <div className="text-sm font-semibold text-[#141E17] mt-0.5 truncate">
                    {scannedProduct.nutrition.vitamins[0]?.name} (
                    {scannedProduct.nutrition.vitamins[0]?.dailyValuePercent}% DV)
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-[#F6F8F5] border border-[#DAE2D8]">
                  <div className="text-xs text-[#506055]">Top Mineral</div>
                  <div className="text-sm font-semibold text-[#141E17] mt-0.5 truncate">
                    {scannedProduct.nutrition.minerals[0]?.name} (
                    {scannedProduct.nutrition.minerals[0]?.dailyValuePercent}% DV)
                  </div>
                </div>
              </div>

              {/* Health Insight Banner */}
              <div className="p-4 rounded-lg bg-[#F2F7F3] border border-[#DAE2D8] space-y-1">
                <div className="text-xs font-semibold text-[#16422A]">
                  Personalized Health Verdict · {insight.matchLabel}
                </div>
                <p className="text-sm font-medium text-[#141E17]">
                  {insight.headline} — {insight.reasons[0]}
                </p>
                <p className="text-xs text-[#506055]">
                  {insight.dailyGapContribution} {insight.smartPairing}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Quick In-Store Shelf Barcodes (1-click instant scan) */}
      <section aria-labelledby="shelf-barcodes-heading" className="space-y-4">
        <div>
          <h2
            id="shelf-barcodes-heading"
            className="font-display text-xl font-semibold text-[#141E17]"
          >
            Sample In-Store Shelf Barcodes (Tap to Scan)
          </h2>
          <p className="text-xs text-[#506055]">
            Simulate scanning any physical supermarket shelf label to compare live Fasal Bazar farm rates and inspect its nutrition profile.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {products.slice(0, 8).map((item) => {
            const active = scannedProduct?.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => resolveBarcode(item.barcode)}
                className={`text-left p-4 rounded-xl border transition-colors cursor-pointer space-y-2.5 ${
                  active
                    ? 'bg-[#F2F7F3] border-[#16422A]'
                    : 'bg-white border-[#DAE2D8] hover:border-[#16422A]'
                }`}
              >
                <div className="text-sm font-semibold text-[#141E17] truncate">
                  {item.name}
                </div>
                <div className="text-xs text-[#506055]">
                  {item.category} · {item.unitLabel}
                </div>
                <div className="rounded-md overflow-hidden border border-[#DAE2D8] bg-white p-1">
                  <BarcodeStripes code={item.barcode} />
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
