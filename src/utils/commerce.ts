import type {
  CartItem,
  CheckoutFormData,
  Product,
  RetailerQuote,
  TransportVehicle,
} from '../types';

export interface PriceComparisonSummary {
  lowestQuote: RetailerQuote;
  highestPrice: number;
  averageRetailPrice: number;
  savingsAmount: number;
  savingsPercent: number;
  sortedQuotes: RetailerQuote[];
}

export function getPriceComparison(product: Product): PriceComparisonSummary {
  const inStockQuotes = product.retailers.filter((q) => q.inStock);
  const pool = inStockQuotes.length > 0 ? inStockQuotes : product.retailers;
  const sortedQuotes = [...product.retailers].sort((a, b) => {
    if (a.inStock !== b.inStock) return a.inStock ? -1 : 1;
    return a.price - b.price;
  });

  const lowestQuote = [...pool].sort((a, b) => a.price - b.price)[0];
  const highestPrice = Math.max(...pool.map((q) => q.price));
  const nonDirect = pool.filter((q) => !q.isDirectFarm);
  const avgPool = nonDirect.length > 0 ? nonDirect : pool;
  const averageRetailPrice = Math.round(
    avgPool.reduce((sum, q) => sum + q.price, 0) / avgPool.length
  );
  const savingsAmount = Math.max(0, averageRetailPrice - lowestQuote.price);
  const savingsPercent =
    averageRetailPrice > 0
      ? Math.round((savingsAmount / averageRetailPrice) * 100)
      : 0;

  return {
    lowestQuote,
    highestPrice,
    averageRetailPrice,
    savingsAmount,
    savingsPercent,
    sortedQuotes,
  };
}

/**
 * Simulates real-time market ticker updates across competing retailers
 * while keeping prices bounded within realistic ±6% of baseline.
 */
export function tickLiveRetailerPrices(
  products: Product[],
  seed: number
): Product[] {
  return products.map((product, pIdx) => {
    const directBase =
      product.retailers.find((r) => r.isDirectFarm)?.price ?? product.mspBenchmark;
    return {
      ...product,
      retailers: product.retailers.map((quote, rIdx) => {
        if (!quote.inStock) {
          return { ...quote, lastUpdatedSecAgo: quote.lastUpdatedSecAgo + 5 };
        }
        // Deterministic pseudo-random wave so updates look natural and testable
        const hash = Math.sin((seed + 1) * 12.9898 + pIdx * 78.233 + rIdx * 37.719);
        const delta = quote.isDirectFarm
          ? Math.abs(hash) > 0.85
            ? hash > 0
              ? 1
              : -1
            : 0
          : Math.round(hash * 2);

        const minFloor = quote.isDirectFarm
          ? Math.max(15, product.mspBenchmark)
          : Math.max(directBase + 3, Math.round(product.mspBenchmark * 1.1));
        const maxCeil = Math.round(product.mspBenchmark * 2.15);
        const nextPrice = Math.min(maxCeil, Math.max(minFloor, quote.price + delta));

        return {
          ...quote,
          price: nextPrice,
          lastUpdatedSecAgo: Math.max(1, ((pIdx + rIdx + seed) % 9) + 1),
        };
      }),
    };
  });
}

export interface CartTotals {
  itemCount: number;
  totalWeightKg: number;
  subtotal: number;
  transportFee: number;
  coinDiscount: number;
  totalPayable: number;
  savingsVsRetail: number;
}

export function calculateTransportFee(
  vehicle: TransportVehicle | undefined,
  totalWeightKg: number,
  subtotal: number
): number {
  if (!vehicle || vehicle.vehicleType === 'Self-Pickup') return 0;
  // Free standard delivery for small shared van orders over Rs 600
  if (subtotal >= 600 && vehicle.vehicleType === 'Pickup Van') return 0;
  const estDistanceKm = 8;
  const weightSurcharge = totalWeightKg > 15 ? Math.round((totalWeightKg - 15) * 2) : 0;
  return vehicle.baseFee + vehicle.ratePerKm * estDistanceKm + weightSurcharge;
}

export function calculateCartTotals(
  cart: CartItem[],
  products: Product[],
  vehicle: TransportVehicle | undefined,
  availableCoins: number,
  redeemCoins: boolean
): CartTotals {
  let itemCount = 0;
  let totalWeightKg = 0;
  let subtotal = 0;
  let savingsVsRetail = 0;

  for (const item of cart) {
    const product = products.find((p) => p.id === item.productId);
    if (!product) continue;
    itemCount += item.quantity;
    totalWeightKg += product.weightKg * item.quantity;
    subtotal += item.unitPrice * item.quantity;

    const comparison = getPriceComparison(product);
    const savedPerUnit = Math.max(0, comparison.averageRetailPrice - item.unitPrice);
    savingsVsRetail += savedPerUnit * item.quantity;
  }

  const transportFee =
    cart.length === 0 ? 0 : calculateTransportFee(vehicle, totalWeightKg, subtotal);

  // 1 Fasal Coin = ₹1 discount, capped at 25% of subtotal
  const maxCoinRedeem = Math.floor(subtotal * 0.25);
  const coinDiscount =
    redeemCoins && cart.length > 0
      ? Math.min(availableCoins, maxCoinRedeem)
      : 0;

  const totalPayable = Math.max(0, subtotal + transportFee - coinDiscount);

  return {
    itemCount,
    totalWeightKg: Math.round(totalWeightKg * 100) / 100,
    subtotal,
    transportFee,
    coinDiscount,
    totalPayable,
    savingsVsRetail,
  };
}

export function luhnCheck(cardDigits: string): boolean {
  const digits = cardDigits.replace(/\D/g, '');
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = parseInt(digits[i], 10);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

export function validateCheckoutForm(
  form: CheckoutFormData
): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!form.fullName.trim() || form.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name.';
  }
  const phoneDigits = form.phone.replace(/\D/g, '');
  if (phoneDigits.length !== 10) {
    errors.phone = 'Enter a valid 10-digit mobile number.';
  }
  if (!form.address.trim() || form.address.trim().length < 6) {
    errors.address = 'Enter a complete street address or farm gate drop point.';
  }
  if (!form.city.trim()) {
    errors.city = 'Enter your city or taluka.';
  }
  if (!/^\d{6}$/.test(form.postalCode.trim())) {
    errors.postalCode = 'Enter a valid 6-digit PIN code.';
  }
  if (!form.transportId) {
    errors.transportId = 'Select a transport option.';
  }

  if (form.paymentMethod === 'upi') {
    if (!/^[\w.-]{2,}@[a-zA-Z]{2,}$/.test(form.upiId.trim())) {
      errors.upiId = 'Enter a valid UPI ID (e.g. name@okaxis or mobile@upi).';
    }
  } else if (form.paymentMethod === 'card') {
    const cleanNum = form.cardNumber.replace(/\D/g, '');
    if (!luhnCheck(cleanNum)) {
      errors.cardNumber = 'Enter a valid card number.';
    }
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(form.cardExpiry.trim())) {
      errors.cardExpiry = 'Use MM/YY format.';
    }
    if (!/^\d{3,4}$/.test(form.cardCvv.trim())) {
      errors.cardCvv = 'Enter a 3 or 4 digit CVV.';
    }
    if (!form.cardHolder.trim() || form.cardHolder.trim().length < 2) {
      errors.cardHolder = 'Enter the name printed on the card.';
    }
  } else if (form.paymentMethod === 'netbanking') {
    if (!form.bankName.trim()) {
      errors.bankName = 'Choose your bank for net banking.';
    }
  }

  return errors;
}

export function formatCardNumber(input: string): string {
  const digits = input.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}
