import { useState } from 'react';
import { Check, MapPin, Plus, Truck } from 'lucide-react';
import { TRANSPORT_FLEET } from '../data/logistics';
import type { ArtworkKey, Product, ProductCategory } from '../types';
import { formatINR } from '../utils/commerce';

interface LogisticsViewProps {
  selectedTransportId: string;
  onSelectTransport: (id: string) => void;
  onAddFarmerListing: (newProduct: Product) => void;
}

const LISTING_CATEGORIES: Array<{
  category: Exclude<ProductCategory, 'All'>;
  artwork: ArtworkKey;
}> = [
  { category: 'Fresh Vegetables', artwork: 'tomato' },
  { category: 'Leafy Greens', artwork: 'spinach' },
  { category: 'Seasonal Fruits', artwork: 'mango' },
  { category: 'Grains & Pulses', artwork: 'moong_dal' },
  { category: 'Organic Spices', artwork: 'turmeric' },
  { category: 'Dairy & A2', artwork: 'a2_milk' },
  { category: 'Dry Fruits & Seeds', artwork: 'almonds' },
];

export function LogisticsView({
  selectedTransportId,
  onSelectTransport,
  onAddFarmerListing,
}: LogisticsViewProps) {
  const [cropName, setCropName] = useState('');
  const [farmerName, setFarmerName] = useState('');
  const [farmLocation, setFarmLocation] = useState('');
  const [category, setCategory] =
    useState<Exclude<ProductCategory, 'All'>>('Fresh Vegetables');
  const [unitLabel, setUnitLabel] = useState('1 kg');
  const [askingPrice, setAskingPrice] = useState('');
  const [proteinG, setProteinG] = useState('2.4');
  const [carbsG, setCarbsG] = useState('8.5');
  const [formError, setFormError] = useState('');
  const [publishedNote, setPublishedNote] = useState('');

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    const priceNum = Number(askingPrice);
    if (!cropName.trim() || !farmerName.trim() || !farmLocation.trim()) {
      setFormError('Please fill in crop name, farmer name, and farm location.');
      return;
    }
    if (!Number.isFinite(priceNum) || priceNum < 10) {
      setFormError('Enter a valid fair asking price (minimum ₹10).');
      return;
    }

    const artwork =
      LISTING_CATEGORIES.find((c) => c.category === category)?.artwork ??
      'tomato';
    const randomSuffix = String(Math.floor(100000 + Math.random() * 899999));
    const newProduct: Product = {
      id: `fb-farmer-${Date.now()}`,
      barcode: `8906124${randomSuffix}`,
      name: cropName.trim(),
      category,
      unitLabel: unitLabel.trim() || '1 kg',
      weightKg: 1,
      artwork,
      farmerName: farmerName.trim(),
      farmLocation: farmLocation.trim(),
      distanceKm: 22,
      harvestDate: 'Just Listed · Farm Gate Ready',
      qualityGrade: 'Grade A+',
      mspBenchmark: Math.max(10, Math.round(priceNum * 0.85)),
      description: `Directly listed by ${farmerName.trim()} from ${farmLocation.trim()} with transparent fair-trade pricing and live local transport support.`,
      healthTags: ['Direct Farm', 'Fresh Harvest'],
      retailers: [
        {
          retailerId: 'fasal_direct',
          retailerName: 'Fasal Bazar Direct',
          price: Math.round(priceNum),
          deliveryTime: 'Same-day farm van',
          inStock: true,
          lastUpdatedSecAgo: 1,
          isDirectFarm: true,
        },
        {
          retailerId: 'dmart_ready',
          retailerName: 'DMart Ready',
          price: Math.round(priceNum * 1.18),
          deliveryTime: 'Next-day slot',
          inStock: true,
          lastUpdatedSecAgo: 9,
        },
        {
          retailerId: 'reliance_fresh',
          retailerName: 'Reliance Fresh',
          price: Math.round(priceNum * 1.24),
          deliveryTime: '3 hrs',
          inStock: true,
          lastUpdatedSecAgo: 14,
        },
        {
          retailerId: 'bigbasket',
          retailerName: 'BigBasket',
          price: Math.round(priceNum * 1.28),
          deliveryTime: '2 hrs',
          inStock: true,
          lastUpdatedSecAgo: 11,
        },
        {
          retailerId: 'blinkit',
          retailerName: 'Blinkit',
          price: Math.round(priceNum * 1.35),
          deliveryTime: '15 mins',
          inStock: true,
          lastUpdatedSecAgo: 6,
        },
      ],
      nutrition: {
        servingSizeLabel: '100g fresh',
        servingGrams: 100,
        calories: 48,
        proteinG: Math.max(0.5, Number(proteinG) || 2.0),
        carbsG: Math.max(1, Number(carbsG) || 8.0),
        fiberG: 2.6,
        fatG: 0.4,
        sugarG: 2.1,
        glycemicIndex: 'Low',
        vitamins: [
          {
            name: 'Vitamin C',
            amount: 22,
            unit: 'mg',
            dailyValuePercent: 24,
            benefit: 'Freshly harvested antioxidant strength',
          },
          {
            name: 'Folate (B9)',
            amount: 42,
            unit: 'mcg',
            dailyValuePercent: 11,
            benefit: 'Supports cellular wellness',
          },
        ],
        minerals: [
          {
            name: 'Potassium',
            amount: 290,
            unit: 'mg',
            dailyValuePercent: 6,
            benefit: 'Natural electrolyte balance',
          },
          {
            name: 'Iron',
            amount: 1.4,
            unit: 'mg',
            dailyValuePercent: 8,
            benefit: 'Supports daily energy',
          },
        ],
      },
    };

    onAddFarmerListing(newProduct);
    setFormError('');
    setPublishedNote(
      `"${newProduct.name}" is now live in the Marketplace with barcode ${newProduct.barcode}.`
    );
    setCropName('');
    setFarmerName('');
    setFarmLocation('');
    setAskingPrice('');
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-8 space-y-10">
      <div className="border-b border-[#DAE2D8] pb-6 space-y-2 max-w-3xl">
        <p className="text-xs font-medium text-[#16422A]">
          Direct Farm-to-Buyer Supply Chain · Live Vehicle Dispatch &amp; Farmer Portal
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#141E17] text-balance">
          Integrated Farm Logistics &amp; Crop Listing
        </h1>
        <p className="text-sm text-[#506055] leading-relaxed">
          Eliminate middleman markups and post-harvest transit delays. Buyers can pre-select local cargo vehicles for checkout, and farmers can publish verified harvests directly to the live price comparison catalog.
        </p>
      </div>

      {/* Live Local Transporter Directory */}
      <section aria-labelledby="fleet-heading" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2
            id="fleet-heading"
            className="font-display text-2xl font-semibold text-[#141E17]"
          >
            Available Local Transport Fleet
          </h2>
          <p className="text-xs text-[#506055]">
            Select your preferred vehicle here — it syncs automatically with your Checkout freight calculation.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {TRANSPORT_FLEET.map((vehicle) => {
            const isSelected = vehicle.id === selectedTransportId;
            return (
              <div
                key={vehicle.id}
                className={`p-5 rounded-xl border bg-white flex flex-col justify-between space-y-4 ${
                  isSelected ? 'border-[#16422A] ring-1 ring-[#16422A]' : 'border-[#DAE2D8]'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#506055]">
                      {vehicle.vehicleType} · Rating {vehicle.rating}
                    </span>
                    <Truck className="w-4 h-4 text-[#16422A]" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-lg font-semibold text-[#141E17]">
                    {vehicle.name}
                  </h3>
                  <p className="text-xs text-[#506055] flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    {vehicle.hubLocation}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#DAE2D8] text-xs">
                  <div>
                    <span className="block text-[#506055]">Payload</span>
                    <span className="font-mono font-semibold tabular-nums text-[#141E17]">
                      {vehicle.payloadKg} kg
                    </span>
                  </div>
                  <div>
                    <span className="block text-[#506055]">Rate</span>
                    <span className="font-mono font-semibold tabular-nums text-[#141E17]">
                      {vehicle.ratePerKm === 0
                        ? 'Free'
                        : `${formatINR(vehicle.ratePerKm)}/km`}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[#506055]">Dispatch ETA</span>
                    <span className="font-mono font-semibold tabular-nums text-[#141E17]">
                      {vehicle.etaMinutes === 0
                        ? 'Instant'
                        : `${vehicle.etaMinutes} min`}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs text-[#506055]">
                    Driver: {vehicle.driverName}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectTransport(vehicle.id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                      isSelected
                        ? 'bg-[#16422A] text-white'
                        : 'border border-[#DAE2D8] text-[#141E17] hover:bg-[#EEF2EC]'
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                    {isSelected ? 'Selected for Checkout' : 'Select Vehicle'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Farmer Portal: Publish Harvested Crop Directly to Marketplace */}
      <section
        aria-labelledby="farmer-portal-heading"
        className="bg-white border border-[#DAE2D8] rounded-xl p-6 sm:p-8"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-3">
            <p className="text-xs font-medium text-[#16422A]">
              Farmer Module · Fair Price Discovery
            </p>
            <h2
              id="farmer-portal-heading"
              className="font-display text-2xl font-semibold text-[#141E17]"
            >
              List Your Harvested Crop Directly
            </h2>
            <p className="text-sm text-[#506055] leading-relaxed">
              Publish farm-gate crops with transparent pricing and baseline nutrition values. Listings appear immediately in the Fasal Bazar Marketplace alongside live supermarket comparisons.
            </p>
            <ol className="pt-2 space-y-2 text-xs text-[#506055] list-decimal pl-4">
              <li>Enter crop variety, category, and fair farm-gate rate.</li>
              <li>System benchmarks regional retail prices and generates an EAN-13 label.</li>
              <li>Buyers order directly and book one of the verified local transport vans above.</li>
            </ol>
          </div>

          <form onSubmit={handlePublish} className="lg:col-span-7 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label
                  htmlFor="crop-name"
                  className="block text-xs font-semibold text-[#141E17]"
                >
                  Crop Name *
                </label>
                <input
                  id="crop-name"
                  type="text"
                  value={cropName}
                  onChange={(e) => setCropName(e.target.value)}
                  placeholder="e.g. Organic Indapur Drumsticks"
                  className="w-full h-10 px-3 text-sm border border-[#DAE2D8] rounded-lg bg-[#F6F8F5] focus:bg-white focus:outline-2 focus:outline-[#16422A]"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="crop-category"
                  className="block text-xs font-semibold text-[#141E17]"
                >
                  Category
                </label>
                <select
                  id="crop-category"
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as Exclude<ProductCategory, 'All'>)
                  }
                  className="w-full h-10 px-3 text-sm border border-[#DAE2D8] rounded-lg bg-[#F6F8F5] focus:bg-white focus:outline-2 focus:outline-[#16422A]"
                >
                  {LISTING_CATEGORIES.map((c) => (
                    <option key={c.category} value={c.category}>
                      {c.category}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="farmer-name"
                  className="block text-xs font-semibold text-[#141E17]"
                >
                  Farmer / Co-op Name *
                </label>
                <input
                  id="farmer-name"
                  type="text"
                  value={farmerName}
                  onChange={(e) => setFarmerName(e.target.value)}
                  placeholder="e.g. Arjun Ghadage"
                  className="w-full h-10 px-3 text-sm border border-[#DAE2D8] rounded-lg bg-[#F6F8F5] focus:bg-white focus:outline-2 focus:outline-[#16422A]"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="farm-location"
                  className="block text-xs font-semibold text-[#141E17]"
                >
                  Farm Location *
                </label>
                <input
                  id="farm-location"
                  type="text"
                  value={farmLocation}
                  onChange={(e) => setFarmLocation(e.target.value)}
                  placeholder="e.g. Parandwadi, Pune"
                  className="w-full h-10 px-3 text-sm border border-[#DAE2D8] rounded-lg bg-[#F6F8F5] focus:bg-white focus:outline-2 focus:outline-[#16422A]"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="asking-price"
                  className="block text-xs font-semibold text-[#141E17]"
                >
                  Fair Asking Price (₹) *
                </label>
                <input
                  id="asking-price"
                  type="number"
                  min={10}
                  value={askingPrice}
                  onChange={(e) => setAskingPrice(e.target.value)}
                  placeholder="e.g. 55"
                  className="w-full h-10 px-3 font-mono text-sm border border-[#DAE2D8] rounded-lg bg-[#F6F8F5] focus:bg-white focus:outline-2 focus:outline-[#16422A]"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="unit-label"
                  className="block text-xs font-semibold text-[#141E17]"
                >
                  Unit Size
                </label>
                <input
                  id="unit-label"
                  type="text"
                  value={unitLabel}
                  onChange={(e) => setUnitLabel(e.target.value)}
                  placeholder="1 kg"
                  className="w-full h-10 px-3 text-sm border border-[#DAE2D8] rounded-lg bg-[#F6F8F5] focus:bg-white focus:outline-2 focus:outline-[#16422A]"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="protein-g"
                  className="block text-xs font-semibold text-[#141E17]"
                >
                  Est. Protein (g / 100g)
                </label>
                <input
                  id="protein-g"
                  type="number"
                  step="0.1"
                  value={proteinG}
                  onChange={(e) => setProteinG(e.target.value)}
                  className="w-full h-10 px-3 font-mono text-sm border border-[#DAE2D8] rounded-lg bg-[#F6F8F5] focus:bg-white focus:outline-2 focus:outline-[#16422A]"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="carbs-g"
                  className="block text-xs font-semibold text-[#141E17]"
                >
                  Est. Carbs (g / 100g)
                </label>
                <input
                  id="carbs-g"
                  type="number"
                  step="0.1"
                  value={carbsG}
                  onChange={(e) => setCarbsG(e.target.value)}
                  className="w-full h-10 px-3 font-mono text-sm border border-[#DAE2D8] rounded-lg bg-[#F6F8F5] focus:bg-white focus:outline-2 focus:outline-[#16422A]"
                />
              </div>
            </div>

            {formError && (
              <p role="alert" className="text-xs font-medium text-[#B91C1C]">
                {formError}
              </p>
            )}
            {publishedNote && (
              <p className="text-xs font-medium text-[#16422A] bg-[#F2F7F3] border border-[#DAE2D8] rounded-lg px-3 py-2">
                {publishedNote}
              </p>
            )}

            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#16422A] hover:bg-[#1E5637] rounded-lg transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Publish Crop to Marketplace
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
