import { useState } from 'react';
import {
  CheckCircle2,
  Coins,
  CreditCard,
  Lock,
  ShieldCheck,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { TRANSPORT_FLEET } from '../data/logistics';
import type {
  CartItem,
  CheckoutFormData,
  OrderRecord,
  PaymentMethod,
  Product,
} from '../types';
import {
  calculateCartTotals,
  formatCardNumber,
  formatINR,
  validateCheckoutForm,
} from '../utils/commerce';

interface CartCheckoutDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  products: Product[];
  selectedTransportId: string;
  onSelectTransport: (id: string) => void;
  availableCoins: number;
  orders: OrderRecord[];
  onUpdateQty: (productId: string, retailerId: string, delta: number) => void;
  onRemoveItem: (productId: string, retailerId: string) => void;
  onCompleteOrder: (order: OrderRecord, coinsRedeemed: number) => void;
}

type DrawerStep = 'cart' | 'checkout' | 'processing' | 'confirmed' | 'history';

const BANKS = [
  'State Bank of India',
  'HDFC Bank',
  'ICICI Bank',
  'Axis Bank',
  'Bank of Maharashtra',
];

export function CartCheckoutDrawer({
  isOpen,
  onClose,
  cart,
  products,
  selectedTransportId,
  onSelectTransport,
  availableCoins,
  orders,
  onUpdateQty,
  onRemoveItem,
  onCompleteOrder,
}: CartCheckoutDrawerProps) {
  const [step, setStep] = useState<DrawerStep>('cart');
  const [redeemCoins, setRedeemCoins] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [latestOrder, setLatestOrder] = useState<OrderRecord | null>(null);

  const [form, setForm] = useState<Omit<CheckoutFormData, 'transportId' | 'redeemCoins'>>({
    fullName: '',
    phone: '',
    address: '',
    city: 'Pune',
    postalCode: '',
    paymentMethod: 'upi',
    upiId: '',
    cardNumber: '',
    cardExpiry: '',
    cardCvv: '',
    cardHolder: '',
    bankName: BANKS[0],
  });

  if (!isOpen) return null;

  const selectedVehicle =
    TRANSPORT_FLEET.find((v) => v.id === selectedTransportId) ??
    TRANSPORT_FLEET[0];

  const totals = calculateCartTotals(
    cart,
    products,
    selectedVehicle,
    availableCoins,
    redeemCoins
  );

  const handleField = <K extends keyof typeof form>(
    key: K,
    value: (typeof form)[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const handlePaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const fullForm: CheckoutFormData = {
      ...form,
      transportId: selectedVehicle.id,
      redeemCoins,
    };
    const validationErrors = validateCheckoutForm(fullForm);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setStep('processing');

    window.setTimeout(() => {
      const orderId = `FB-${Math.floor(100000 + Math.random() * 900000)}`;
      const payPrefix =
        form.paymentMethod === 'upi'
          ? 'UPI'
          : form.paymentMethod === 'card'
            ? 'CARD'
            : form.paymentMethod === 'netbanking'
              ? 'NB'
              : 'COD';
      const orderRecord: OrderRecord = {
        orderId,
        createdAt: new Date().toISOString(),
        items: cart.map((c) => {
          const prod = products.find((p) => p.id === c.productId);
          return {
            productId: c.productId,
            productName: prod?.name ?? 'Farm Produce',
            retailerName: c.retailerName,
            quantity: c.quantity,
            unitPrice: c.unitPrice,
          };
        }),
        subtotal: totals.subtotal,
        transportName: selectedVehicle.name,
        transportFee: totals.transportFee,
        coinDiscount: totals.coinDiscount,
        totalPaid: totals.totalPayable,
        savingsVsRetail: totals.savingsVsRetail,
        paymentMethod: form.paymentMethod,
        paymentRef: `${payPrefix}-${Date.now().toString().slice(-6)}`,
        deliveryAddress: `${form.address.trim()}, ${form.city.trim()} - ${form.postalCode.trim()}`,
        status: 'Confirmed — Dispatch Scheduled',
      };

      setLatestOrder(orderRecord);
      onCompleteOrder(orderRecord, totals.coinDiscount);
      setRedeemCoins(false);
      setStep('confirmed');
    }, 900);
  };

  const closeAndReset = () => {
    if (step === 'confirmed') setStep('cart');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart and secure checkout"
      className="fixed inset-0 z-50 flex justify-end bg-black/50"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeAndReset();
      }}
    >
      <div className="w-full max-w-lg bg-white h-full flex flex-col border-l border-[#DAE2D8] shadow-2xl">
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-[#DAE2D8] flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#141E17]">
              {step === 'cart'
                ? `Harvest Cart (${totals.itemCount})`
                : step === 'checkout'
                  ? 'Secure Checkout & Payment'
                  : step === 'processing'
                    ? 'Verifying Payment'
                    : step === 'confirmed'
                      ? 'Order Confirmed'
                      : `Order History (${orders.length})`}
            </h2>
            {step === 'cart' && (
              <div className="flex items-center gap-3 mt-0.5 text-xs">
                <span className="text-[#506055]">
                  Direct farm pricing · {totals.totalWeightKg} kg total
                </span>
                {orders.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setStep('history')}
                    className="font-semibold text-[#16422A] hover:underline cursor-pointer"
                  >
                    Past Orders ({orders.length})
                  </button>
                )}
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={closeAndReset}
            aria-label="Close cart drawer"
            className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-[#DAE2D8] hover:bg-[#EEF2EC] cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {step === 'cart' && (
            <div className="space-y-6">
              {cart.length === 0 ? (
                <div className="py-12 text-center space-y-3">
                  <p className="font-display text-xl font-semibold text-[#141E17]">
                    Your Harvest Cart is Empty
                  </p>
                  <p className="text-sm text-[#506055]">
                    Browse fresh farm-direct produce, compare real-time supermarket prices, and add items to begin checkout.
                  </p>
                  {orders.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setStep('history')}
                      className="mt-2 px-4 py-2 text-xs font-semibold text-[#16422A] border border-[#16422A] rounded-lg hover:bg-[#F2F7F3] cursor-pointer"
                    >
                      View Past Orders ({orders.length})
                    </button>
                  )}
                </div>
              ) : (
                <>
                  <ul className="divide-y divide-[#DAE2D8]">
                    {cart.map((item) => {
                      const product = products.find((p) => p.id === item.productId);
                      if (!product) return null;
                      return (
                        <li
                          key={`${item.productId}-${item.retailerId}`}
                          className="py-4 flex items-start justify-between gap-4"
                        >
                          <div className="min-w-0 space-y-1">
                            <div className="text-sm font-semibold text-[#141E17]">
                              {product.name}
                            </div>
                            <div className="text-xs text-[#506055]">
                              {item.retailerName} · {product.unitLabel} ·{' '}
                              <span className="font-mono">
                                {formatINR(item.unitPrice)}
                              </span>{' '}
                              each
                            </div>
                            <div className="flex items-center gap-2 pt-1.5">
                              <div className="inline-flex items-center border border-[#DAE2D8] rounded-md">
                                <button
                                  type="button"
                                  onClick={() =>
                                    onUpdateQty(item.productId, item.retailerId, -1)
                                  }
                                  aria-label={`Decrease quantity of ${product.name}`}
                                  className="w-8 h-8 text-sm font-semibold hover:bg-[#EEF2EC] cursor-pointer"
                                >
                                  −
                                </button>
                                <span className="w-8 text-center font-mono text-xs font-semibold tabular-nums">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    onUpdateQty(item.productId, item.retailerId, 1)
                                  }
                                  aria-label={`Increase quantity of ${product.name}`}
                                  className="w-8 h-8 text-sm font-semibold hover:bg-[#EEF2EC] cursor-pointer"
                                >
                                  +
                                </button>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  onRemoveItem(item.productId, item.retailerId)
                                }
                                aria-label={`Remove ${product.name} from cart`}
                                className="p-1.5 text-[#506055] hover:text-[#B91C1C] cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" aria-hidden="true" />
                              </button>
                            </div>
                          </div>

                          <div className="font-mono text-sm font-semibold tabular-nums text-[#141E17] shrink-0">
                            {formatINR(item.unitPrice * item.quantity)}
                          </div>
                        </li>
                      );
                    })}
                  </ul>

                  {/* Logistics Selector */}
                  <div className="p-4 rounded-xl bg-[#F6F8F5] border border-[#DAE2D8] space-y-2.5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#141E17]">
                      <Truck className="w-4 h-4 text-[#16422A]" aria-hidden="true" />
                      Farm-to-Buyer Transport Option
                    </div>
                    <select
                      aria-label="Select farm transport vehicle"
                      value={selectedVehicle.id}
                      onChange={(e) => onSelectTransport(e.target.value)}
                      className="w-full h-10 px-3 text-xs border border-[#DAE2D8] rounded-lg bg-white text-[#141E17]"
                    >
                      {TRANSPORT_FLEET.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.name} ({v.vehicleType}) —{' '}
                          {v.baseFee === 0
                            ? 'Free'
                            : `Est. ${formatINR(v.baseFee + v.ratePerKm * 8)} · ${v.etaMinutes} min`}
                        </option>
                      ))}
                    </select>
                    <p className="text-xs text-[#506055]">
                      Orders ₹600+ qualify for free Shared Farm Express Van delivery.
                    </p>
                  </div>

                  {/* Fasal Coins Redemption */}
                  {availableCoins > 0 && (
                    <label className="flex items-center justify-between gap-3 p-4 rounded-xl bg-[#FAF6EC] border border-[#E7D8B6] cursor-pointer">
                      <div className="flex items-center gap-2.5">
                        <Coins
                          className="w-4 h-4 text-[#B45309] shrink-0"
                          aria-hidden="true"
                        />
                        <div className="text-xs">
                          <span className="font-semibold text-[#141E17] block">
                            Redeem Fasal Coins ({availableCoins} available)
                          </span>
                          <span className="text-[#506055]">
                            Save up to 25% of your basket subtotal
                          </span>
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={redeemCoins}
                        onChange={(e) => setRedeemCoins(e.target.checked)}
                        className="w-4 h-4 accent-[#16422A]"
                      />
                    </label>
                  )}
                </>
              )}
            </div>
          )}

          {step === 'checkout' && (
            <form
              id="checkout-payment-form"
              onSubmit={handlePaySubmit}
              className="space-y-6"
              noValidate
            >
              {/* Delivery Section */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-[#141E17]">
                  1. Delivery Details
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="co-name"
                      className="block text-xs font-medium text-[#141E17] mb-1"
                    >
                      Full Name *
                    </label>
                    <input
                      id="co-name"
                      type="text"
                      value={form.fullName}
                      onChange={(e) => handleField('fullName', e.target.value)}
                      placeholder="Pruthviraj Bodke"
                      className="w-full h-10 px-3 text-sm border border-[#DAE2D8] rounded-lg bg-[#F6F8F5] focus:bg-white focus:outline-2 focus:outline-[#16422A]"
                    />
                    {errors.fullName && (
                      <p role="alert" className="text-xs text-[#B91C1C] mt-1">
                        {errors.fullName}
                      </p>
                    )}
                  </div>
                  <div>
                    <label
                      htmlFor="co-phone"
                      className="block text-xs font-medium text-[#141E17] mb-1"
                    >
                      Mobile Number *
                    </label>
                    <input
                      id="co-phone"
                      type="tel"
                      value={form.phone}
                      onChange={(e) => handleField('phone', e.target.value)}
                      placeholder="9876543210"
                      className="w-full h-10 px-3 font-mono text-sm border border-[#DAE2D8] rounded-lg bg-[#F6F8F5] focus:bg-white focus:outline-2 focus:outline-[#16422A]"
                    />
                    {errors.phone && (
                      <p role="alert" className="text-xs text-[#B91C1C] mt-1">
                        {errors.phone}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="co-address"
                    className="block text-xs font-medium text-[#141E17] mb-1"
                  >
                    Street Address / Delivery Landmark *
                  </label>
                  <input
                    id="co-address"
                    type="text"
                    value={form.address}
                    onChange={(e) => handleField('address', e.target.value)}
                    placeholder="Indira Road, Parandwadi"
                    className="w-full h-10 px-3 text-sm border border-[#DAE2D8] rounded-lg bg-[#F6F8F5] focus:bg-white focus:outline-2 focus:outline-[#16422A]"
                  />
                  {errors.address && (
                    <p role="alert" className="text-xs text-[#B91C1C] mt-1">
                      {errors.address}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="co-city"
                      className="block text-xs font-medium text-[#141E17] mb-1"
                    >
                      City / Taluka *
                    </label>
                    <input
                      id="co-city"
                      type="text"
                      value={form.city}
                      onChange={(e) => handleField('city', e.target.value)}
                      className="w-full h-10 px-3 text-sm border border-[#DAE2D8] rounded-lg bg-[#F6F8F5] focus:bg-white focus:outline-2 focus:outline-[#16422A]"
                    />
                    {errors.city && (
                      <p role="alert" className="text-xs text-[#B91C1C] mt-1">
                        {errors.city}
                      </p>
                    )}
                  </div>
                  <div>
                    <label
                      htmlFor="co-pin"
                      className="block text-xs font-medium text-[#141E17] mb-1"
                    >
                      6-Digit PIN Code *
                    </label>
                    <input
                      id="co-pin"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={form.postalCode}
                      onChange={(e) => handleField('postalCode', e.target.value)}
                      placeholder="410506"
                      className="w-full h-10 px-3 font-mono text-sm border border-[#DAE2D8] rounded-lg bg-[#F6F8F5] focus:bg-white focus:outline-2 focus:outline-[#16422A]"
                    />
                    {errors.postalCode && (
                      <p role="alert" className="text-xs text-[#B91C1C] mt-1">
                        {errors.postalCode}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Secure Payment Gateway Section */}
              <div className="space-y-3 pt-4 border-t border-[#DAE2D8]">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-[#141E17]">
                    2. Secure Payment Gateway
                  </h3>
                  <span className="inline-flex items-center gap-1 text-xs text-[#16422A] font-medium">
                    <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                    256-bit TLS Encrypted
                  </span>
                </div>

                {/* Payment Method Segmented Selector */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(
                    [
                      { id: 'upi', label: 'UPI' },
                      { id: 'card', label: 'Card' },
                      { id: 'netbanking', label: 'NetBank' },
                      { id: 'cod', label: 'COD' },
                    ] as Array<{ id: PaymentMethod; label: string }>
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => handleField('paymentMethod', m.id)}
                      aria-pressed={form.paymentMethod === m.id}
                      className={`h-10 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                        form.paymentMethod === m.id
                          ? 'bg-[#16422A] text-white border-[#16422A]'
                          : 'bg-white text-[#141E17] border-[#DAE2D8] hover:bg-[#EEF2EC]'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                {form.paymentMethod === 'upi' && (
                  <div className="p-4 rounded-xl bg-[#F6F8F5] border border-[#DAE2D8] space-y-2">
                    <label
                      htmlFor="co-upi"
                      className="block text-xs font-semibold text-[#141E17]"
                    >
                      UPI Virtual Payment Address (VPA) *
                    </label>
                    <input
                      id="co-upi"
                      type="text"
                      value={form.upiId}
                      onChange={(e) => handleField('upiId', e.target.value)}
                      placeholder="yourname@okaxis"
                      className="w-full h-10 px-3 font-mono text-sm border border-[#DAE2D8] rounded-lg bg-white focus:outline-2 focus:outline-[#16422A]"
                    />
                    {errors.upiId && (
                      <p role="alert" className="text-xs text-[#B91C1C]">
                        {errors.upiId}
                      </p>
                    )}
                    <p className="text-xs text-[#506055]">
                      Supports GPay, PhonePe, Paytm, and BHIM instant farm settlement.
                    </p>
                  </div>
                )}

                {form.paymentMethod === 'card' && (
                  <div className="p-4 rounded-xl bg-[#F6F8F5] border border-[#DAE2D8] space-y-3">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#141E17]">
                      <CreditCard className="w-4 h-4 text-[#16422A]" aria-hidden="true" />
                      Credit / Debit Card (PCI-DSS Tokenized)
                    </div>
                    <div>
                      <label
                        htmlFor="co-card-num"
                        className="block text-xs font-medium text-[#141E17] mb-1"
                      >
                        Card Number *
                      </label>
                      <input
                        id="co-card-num"
                        type="text"
                        inputMode="numeric"
                        value={form.cardNumber}
                        onChange={(e) =>
                          handleField(
                            'cardNumber',
                            formatCardNumber(e.target.value)
                          )
                        }
                        placeholder="4242 4242 4242 4242"
                        className="w-full h-10 px-3 font-mono text-sm border border-[#DAE2D8] rounded-lg bg-white focus:outline-2 focus:outline-[#16422A]"
                      />
                      {errors.cardNumber && (
                        <p role="alert" className="text-xs text-[#B91C1C] mt-1">
                          {errors.cardNumber}
                        </p>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor="co-card-exp"
                          className="block text-xs font-medium text-[#141E17] mb-1"
                        >
                          Expiry (MM/YY) *
                        </label>
                        <input
                          id="co-card-exp"
                          type="text"
                          maxLength={5}
                          value={form.cardExpiry}
                          onChange={(e) =>
                            handleField('cardExpiry', e.target.value)
                          }
                          placeholder="08/29"
                          className="w-full h-10 px-3 font-mono text-sm border border-[#DAE2D8] rounded-lg bg-white"
                        />
                        {errors.cardExpiry && (
                          <p role="alert" className="text-xs text-[#B91C1C] mt-1">
                            {errors.cardExpiry}
                          </p>
                        )}
                      </div>
                      <div>
                        <label
                          htmlFor="co-card-cvv"
                          className="block text-xs font-medium text-[#141E17] mb-1"
                        >
                          CVV *
                        </label>
                        <input
                          id="co-card-cvv"
                          type="password"
                          inputMode="numeric"
                          maxLength={4}
                          value={form.cardCvv}
                          onChange={(e) => handleField('cardCvv', e.target.value)}
                          placeholder="123"
                          className="w-full h-10 px-3 font-mono text-sm border border-[#DAE2D8] rounded-lg bg-white"
                        />
                        {errors.cardCvv && (
                          <p role="alert" className="text-xs text-[#B91C1C] mt-1">
                            {errors.cardCvv}
                          </p>
                        )}
                      </div>
                    </div>
                    <div>
                      <label
                        htmlFor="co-card-holder"
                        className="block text-xs font-medium text-[#141E17] mb-1"
                      >
                        Cardholder Name *
                      </label>
                      <input
                        id="co-card-holder"
                        type="text"
                        value={form.cardHolder}
                        onChange={(e) =>
                          handleField('cardHolder', e.target.value)
                        }
                        placeholder="Name on card"
                        className="w-full h-10 px-3 text-sm border border-[#DAE2D8] rounded-lg bg-white"
                      />
                      {errors.cardHolder && (
                        <p role="alert" className="text-xs text-[#B91C1C] mt-1">
                          {errors.cardHolder}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {form.paymentMethod === 'netbanking' && (
                  <div className="p-4 rounded-xl bg-[#F6F8F5] border border-[#DAE2D8] space-y-2">
                    <label
                      htmlFor="co-bank"
                      className="block text-xs font-semibold text-[#141E17]"
                    >
                      Select Bank
                    </label>
                    <select
                      id="co-bank"
                      value={form.bankName}
                      onChange={(e) => handleField('bankName', e.target.value)}
                      className="w-full h-10 px-3 text-sm border border-[#DAE2D8] rounded-lg bg-white"
                    >
                      {BANKS.map((bank) => (
                        <option key={bank} value={bank}>
                          {bank}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {form.paymentMethod === 'cod' && (
                  <div className="p-4 rounded-xl bg-[#F6F8F5] border border-[#DAE2D8] text-xs text-[#506055] space-y-1">
                    <p className="font-semibold text-[#141E17]">
                      Pay Cash or Scan Driver UPI Upon Farm-Van Delivery
                    </p>
                    <p>
                      Total payable on arrival:{' '}
                      <span className="font-mono font-semibold text-[#141E17]">
                        {formatINR(totals.totalPayable)}
                      </span>
                      . Inspect produce grade before releasing payment.
                    </p>
                  </div>
                )}
              </div>
            </form>
          )}

          {step === 'processing' && (
            <div className="py-20 text-center space-y-4">
              <div className="w-12 h-12 rounded-full border-4 border-[#DAE2D8] border-t-[#16422A] animate-spin mx-auto" />
              <h3 className="font-display text-xl font-semibold text-[#141E17]">
                Authorizing Secure Payment...
              </h3>
              <p className="text-xs text-[#506055]">
                Tokenizing payment details and confirming dispatch slot with{' '}
                {selectedVehicle.name}.
              </p>
            </div>
          )}

          {step === 'confirmed' && latestOrder && (
            <div className="space-y-5" data-testid="order-confirmed">
              <div className="p-5 rounded-xl bg-[#F2F7F3] border border-[#16422A]/30 space-y-2">
                <div className="flex items-center gap-2 text-[#16422A] font-semibold text-sm">
                  <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                  Order #{latestOrder.orderId} Confirmed
                </div>
                <p className="text-xs text-[#506055]">
                  {latestOrder.status} · Payment Ref{' '}
                  <span className="font-mono font-medium text-[#141E17]">
                    {latestOrder.paymentRef}
                  </span>
                </p>
              </div>

              <div className="border border-[#DAE2D8] rounded-xl p-4 space-y-3 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#506055]">Dispatch Vehicle</span>
                  <span className="font-semibold text-[#141E17]">
                    {latestOrder.transportName}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#506055]">Delivery Address</span>
                  <span className="font-medium text-[#141E17] text-right max-w-[230px]">
                    {latestOrder.deliveryAddress}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#506055]">Total Paid</span>
                  <span className="font-mono font-semibold text-[#141E17]">
                    {formatINR(latestOrder.totalPaid)}
                  </span>
                </div>
                {latestOrder.savingsVsRetail > 0 && (
                  <div className="flex justify-between text-[#16422A] font-semibold">
                    <span>Saved vs. Average Retail</span>
                    <span className="font-mono">
                      {formatINR(latestOrder.savingsVsRetail)}
                    </span>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-[#141E17]">
                  Items Dispatched ({latestOrder.items.length})
                </h4>
                <ul className="divide-y divide-[#DAE2D8] border border-[#DAE2D8] rounded-lg text-xs">
                  {latestOrder.items.map((item, idx) => (
                    <li
                      key={idx}
                      className="px-3 py-2.5 flex items-center justify-between"
                    >
                      <div>
                        <span className="font-medium text-[#141E17]">
                          {item.quantity}× {item.productName}
                        </span>
                        <span className="block text-[#506055]">
                          {item.retailerName}
                        </span>
                      </div>
                      <span className="font-mono font-semibold tabular-nums">
                        {formatINR(item.unitPrice * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {step === 'history' && (
            <div className="space-y-4">
              {orders.length === 0 ? (
                <p className="text-sm text-[#506055] text-center py-10">
                  No orders completed yet.
                </p>
              ) : (
                orders.map((ord) => (
                  <div
                    key={ord.orderId}
                    className="p-4 rounded-xl border border-[#DAE2D8] space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-semibold text-[#141E17]">
                        #{ord.orderId}
                      </span>
                      <span className="font-semibold text-[#16422A]">
                        {formatINR(ord.totalPaid)}
                      </span>
                    </div>
                    <p className="text-[#506055]">
                      {ord.items.length} item(s) · {ord.transportName} ·{' '}
                      {ord.paymentRef}
                    </p>
                    <p className="text-[#506055]">{ord.deliveryAddress}</p>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        {(step === 'cart' || step === 'checkout') && cart.length > 0 && (
          <div className="px-6 py-4 border-t border-[#DAE2D8] bg-[#F6F8F5] space-y-3">
            <div className="space-y-1 text-xs">
              <div className="flex justify-between text-[#506055]">
                <span>Basket Subtotal</span>
                <span className="font-mono tabular-nums text-[#141E17]">
                  {formatINR(totals.subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-[#506055]">
                <span>Transport ({selectedVehicle.vehicleType})</span>
                <span className="font-mono tabular-nums text-[#141E17]">
                  {totals.transportFee === 0
                    ? 'Free'
                    : formatINR(totals.transportFee)}
                </span>
              </div>
              {totals.coinDiscount > 0 && (
                <div className="flex justify-between text-[#B45309] font-medium">
                  <span>Fasal Coins Discount</span>
                  <span className="font-mono tabular-nums">
                    −{formatINR(totals.coinDiscount)}
                  </span>
                </div>
              )}
              {totals.savingsVsRetail > 0 && (
                <div className="flex justify-between text-[#16422A] font-medium">
                  <span>Real-Time Retail Savings</span>
                  <span className="font-mono tabular-nums">
                    {formatINR(totals.savingsVsRetail)} saved
                  </span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t border-[#DAE2D8] text-sm font-semibold text-[#141E17]">
                <span>Total Payable</span>
                <span className="font-mono text-base tabular-nums">
                  {formatINR(totals.totalPayable)}
                </span>
              </div>
            </div>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full py-3 text-sm font-semibold text-white bg-[#16422A] hover:bg-[#1E5637] rounded-lg transition-colors cursor-pointer"
              >
                Proceed to Secure Checkout
              </button>
            ) : (
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setStep('cart')}
                  className="px-4 py-3 text-xs font-semibold text-[#141E17] border border-[#DAE2D8] bg-white rounded-lg hover:bg-[#EEF2EC] cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  form="checkout-payment-form"
                  className="flex-1 inline-flex items-center justify-center gap-2 py-3 text-sm font-semibold text-white bg-[#16422A] hover:bg-[#1E5637] rounded-lg transition-colors cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  Pay {formatINR(totals.totalPayable)} Securely
                </button>
              </div>
            )}
          </div>
        )}

        {(step === 'confirmed' || step === 'history') && (
          <div className="px-6 py-4 border-t border-[#DAE2D8] bg-[#F6F8F5]">
            <button
              type="button"
              onClick={() => {
                setStep('cart');
                onClose();
              }}
              className="w-full py-2.5 text-sm font-semibold text-white bg-[#16422A] hover:bg-[#1E5637] rounded-lg cursor-pointer"
            >
              Continue Shopping
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
