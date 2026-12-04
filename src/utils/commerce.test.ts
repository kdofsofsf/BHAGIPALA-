import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_PRODUCTS } from '../data/products';
import { TRANSPORT_FLEET } from '../data/logistics';
import {
  calculateCartTotals,
  getPriceComparison,
  luhnCheck,
  tickLiveRetailerPrices,
  validateCheckoutForm,
} from './commerce';
import type { CheckoutFormData } from '../types';

test('getPriceComparison identifies lowest in-stock retailer and computes savings', () => {
  const tomato = INITIAL_PRODUCTS[0];
  const summary = getPriceComparison(tomato);
  assert.equal(summary.lowestQuote.retailerId, 'fasal_direct');
  assert.equal(summary.lowestQuote.price, 38);
  assert.ok(summary.averageRetailPrice > summary.lowestQuote.price);
  assert.ok(summary.savingsAmount > 0);
  assert.ok(summary.savingsPercent > 0);
});

test('tickLiveRetailerPrices keeps updated prices within realistic MSP floors', () => {
  const next = tickLiveRetailerPrices(INITIAL_PRODUCTS, 7);
  assert.equal(next.length, INITIAL_PRODUCTS.length);
  for (const product of next) {
    for (const quote of product.retailers) {
      assert.ok(quote.price >= 15, `price fell below floor for ${product.name}`);
      assert.ok(
        quote.price <= Math.round(product.mspBenchmark * 2.15),
        `price exceeded ceiling for ${product.name}`
      );
    }
  }
});

test('calculateCartTotals computes subtotal, freight, coin cap, and savings accurately', () => {
  const tomato = INITIAL_PRODUCTS[0];
  const mango = INITIAL_PRODUCTS[5];
  const cart = [
    {
      productId: tomato.id,
      retailerId: 'fasal_direct' as const,
      retailerName: 'Fasal Bazar Direct',
      unitPrice: 38,
      quantity: 2,
    },
    {
      productId: mango.id,
      retailerId: 'fasal_direct' as const,
      retailerName: 'Fasal Bazar Direct',
      unitPrice: 360,
      quantity: 1,
    },
  ];
  const pickupVan = TRANSPORT_FLEET[0];
  const totals = calculateCartTotals(cart, INITIAL_PRODUCTS, pickupVan, 200, true);

  assert.equal(totals.itemCount, 3);
  assert.equal(totals.subtotal, 436);
  assert.equal(totals.transportFee, 57);
  assert.equal(totals.coinDiscount, 109);
  assert.equal(totals.totalPayable, 436 + 57 - 109);
  assert.ok(totals.savingsVsRetail > 0);

  const selfPickup = TRANSPORT_FLEET[4];
  const selfTotals = calculateCartTotals(cart, INITIAL_PRODUCTS, selfPickup, 0, false);
  assert.equal(selfTotals.transportFee, 0);
});

test('validateCheckoutForm rejects empty fields and invalid UPI/Card inputs', () => {
  const emptyForm: CheckoutFormData = {
    fullName: '',
    phone: '123',
    address: '',
    city: '',
    postalCode: '411',
    transportId: '',
    paymentMethod: 'upi',
    upiId: 'invalid-upi',
    cardNumber: '',
    cardExpiry: '',
    cardCvv: '',
    cardHolder: '',
    bankName: '',
    redeemCoins: false,
  };
  const errors = validateCheckoutForm(emptyForm);
  assert.ok(errors.fullName);
  assert.ok(errors.phone);
  assert.ok(errors.address);
  assert.ok(errors.city);
  assert.ok(errors.postalCode);
  assert.ok(errors.upiId);

  const validUpiForm: CheckoutFormData = {
    ...emptyForm,
    fullName: 'Pruthviraj Bodke',
    phone: '9876543210',
    address: 'Plot 14, Parandwadi Road',
    city: 'Pune',
    postalCode: '410506',
    transportId: TRANSPORT_FLEET[0].id,
    upiId: 'pruthvi@okaxis',
  };
  assert.deepEqual(validateCheckoutForm(validUpiForm), {});
});

test('luhnCheck validates genuine test card numbers and rejects invalid ones', () => {
  assert.equal(luhnCheck('4242424242424242'), true);
  assert.equal(luhnCheck('4242424242424243'), false);
  assert.equal(luhnCheck('1234'), false);
});
