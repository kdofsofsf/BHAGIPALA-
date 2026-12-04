export type ProductCategory =
  | 'All'
  | 'Fresh Vegetables'
  | 'Seasonal Fruits'
  | 'Grains & Pulses'
  | 'Leafy Greens'
  | 'Organic Spices'
  | 'Dairy & A2'
  | 'Dry Fruits & Seeds';

export type RetailerId =
  | 'fasal_direct'
  | 'bigbasket'
  | 'blinkit'
  | 'reliance_fresh'
  | 'dmart_ready';

export interface RetailerQuote {
  retailerId: RetailerId;
  retailerName: string;
  price: number; // INR per unit
  deliveryTime: string;
  inStock: boolean;
  lastUpdatedSecAgo: number;
  isDirectFarm?: boolean;
}

export interface NutrientItem {
  name: string;
  amount: number;
  unit: 'mg' | 'mcg';
  dailyValuePercent: number;
  benefit: string;
}

export interface NutritionProfile {
  servingSizeLabel: string; // e.g., "100g raw"
  servingGrams: number;
  calories: number;
  proteinG: number;
  carbsG: number;
  fiberG: number;
  fatG: number;
  sugarG: number;
  glycemicIndex: 'Low' | 'Medium' | 'High';
  vitamins: NutrientItem[];
  minerals: NutrientItem[];
}

export type ArtworkKey =
  | 'tomato'
  | 'spinach'
  | 'carrot'
  | 'broccoli'
  | 'onion'
  | 'mango'
  | 'pomegranate'
  | 'banana'
  | 'moong_dal'
  | 'basmati'
  | 'quinoa'
  | 'turmeric'
  | 'ginger'
  | 'a2_milk'
  | 'paneer'
  | 'almonds';

export interface Product {
  id: string;
  barcode: string; // EAN-13
  name: string;
  category: Exclude<ProductCategory, 'All'>;
  unitLabel: string; // e.g. "1 kg", "500 g", "1 L"
  weightKg: number;
  artwork: ArtworkKey;
  farmerName: string;
  farmLocation: string;
  distanceKm: number;
  harvestDate: string;
  qualityGrade: 'Grade A+' | 'Grade A' | 'Organic Certified';
  mspBenchmark: number; // INR
  description: string;
  retailers: RetailerQuote[];
  nutrition: NutritionProfile;
  healthTags: string[];
}

export type HealthGoal =
  | 'muscle'
  | 'weight'
  | 'immunity'
  | 'iron_energy'
  | 'balanced';

export type DietPreference =
  | 'standard'
  | 'high_protein'
  | 'low_gi'
  | 'plant_based';

export interface UserHealthProfile {
  goal: HealthGoal;
  diet: DietPreference;
  dailyTargets: {
    calories: number;
    proteinG: number;
    carbsG: number;
    fiberG: number;
    vitaminCMg: number;
    ironMg: number;
    calciumMg: number;
    potassiumMg: number;
  };
}

export interface IntakeLogEntry {
  id: string;
  productId: string;
  productName: string;
  servings: number;
  loggedAt: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fiberG: number;
  fatG: number;
  vitaminCMg: number;
  ironMg: number;
  calciumMg: number;
  potassiumMg: number;
}

export interface CartItem {
  productId: string;
  retailerId: RetailerId;
  retailerName: string;
  unitPrice: number;
  quantity: number;
}

export interface TransportVehicle {
  id: string;
  name: string;
  vehicleType: 'Mini-Truck' | 'Pickup Van' | 'Cold-Chain Van' | 'Tempo' | 'Self-Pickup';
  driverName: string;
  hubLocation: string;
  payloadKg: number;
  ratePerKm: number;
  baseFee: number;
  etaMinutes: number;
  availableNow: boolean;
  rating: number;
}

export type PaymentMethod = 'upi' | 'card' | 'netbanking' | 'cod';

export interface CheckoutFormData {
  fullName: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  transportId: string;
  paymentMethod: PaymentMethod;
  upiId: string;
  cardNumber: string;
  cardExpiry: string;
  cardCvv: string;
  cardHolder: string;
  bankName: string;
  redeemCoins: boolean;
}

export interface OrderRecord {
  orderId: string;
  createdAt: string;
  items: Array<{
    productId: string;
    productName: string;
    retailerName: string;
    quantity: number;
    unitPrice: number;
  }>;
  subtotal: number;
  transportName: string;
  transportFee: number;
  coinDiscount: number;
  totalPaid: number;
  savingsVsRetail: number;
  paymentMethod: PaymentMethod;
  paymentRef: string;
  deliveryAddress: string;
  status: 'Confirmed — Dispatch Scheduled';
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  xpReward: number;
  coinReward: number;
  category: 'Shopping' | 'Nutrition' | 'Scanner' | 'Arcade';
}

export interface UserProgressStats {
  inspectedProductIds: string[];
  scannedBarcodes: string[];
  cartAdditions: number;
  ordersCompleted: number;
  servingsLogged: number;
  bestVeggieScore: number;
  bestVeggieCombo: number;
  totalVeggiesSliced: number;
  redeemedCoins: number;
}

export type ActiveTab =
  | 'marketplace'
  | 'nutrition'
  | 'scanner'
  | 'logistics'
  | 'arcade';
