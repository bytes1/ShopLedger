'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');

const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

function item(name, price, qty, hsn, gstRate) {
  return { name, price, qty, hsn, gstRate };
}

function calculateBoth(items, coupon) {
  return {
    invoice: invoice.computeInvoiceFigures({ items, coupon }),
    pricing: pricing.computeTotals(items, coupon)
  };
}

function assertPricing(pricingResult, expected) {
  assert.deepEqual(
    {
      subtotal: pricingResult.subtotal,
      discount: pricingResult.discount,
      tax: pricingResult.tax,
      cgst: pricingResult.cgst,
      sgst: pricingResult.sgst,
      total: pricingResult.total
    },
    expected
  );
}

test('CURRENT BEHAVIOUR: order 1001 calculates mixed 5% and 12% items without a coupon', () => {
  const items = [
    item('Unpolished Toor Dal 1kg', 165, 2, '0713', 5),
    item('A2 Gir Cow Ghee 500ml', 450, 1, '0405', 12)
  ];
  const result = calculateBoth(items, '');

  assert.deepEqual(result.invoice, {
    subtotal: 780,
    discount: 0,
    tax: 70.5,
    cgst: 35.25,
    sgst: 35.25,
    total: 850.5,
    rows: [
      {
        name: 'Unpolished Toor Dal 1kg',
        sku: '-',
        hsn: '0713',
        qty: 2,
        price: 165,
        gstPercent: 5,
        line: 330,
        lineTax: 16.5
      },
      {
        name: 'A2 Gir Cow Ghee 500ml',
        sku: '-',
        hsn: '0405',
        qty: 1,
        price: 450,
        gstPercent: 12,
        line: 450,
        lineTax: 54
      }
    ]
  });
  assertPricing(result.pricing, {
    subtotal: 780,
    discount: 0,
    tax: 70.5,
    cgst: 35.25,
    sgst: 35.25,
    total: 850.5
  });
});

test('CURRENT BEHAVIOUR: order 1002 applies SAVE10 before HSN GST', () => {
  const items = [
    item('Indrayani Basmati Rice 5kg', 640, 1, '1006', 5),
    item('Cold-Pressed Sunflower Oil 1L', 190, 2, '1512', 5)
  ];
  const result = calculateBoth(items, 'SAVE10');

  assert.deepEqual(result.invoice, {
    subtotal: 1020,
    discount: 102,
    tax: 45.9,
    cgst: 22.95,
    sgst: 22.95,
    total: 963.9,
    rows: [
      {
        name: 'Indrayani Basmati Rice 5kg',
        sku: '-',
        hsn: '1006',
        qty: 1,
        price: 640,
        gstPercent: 5,
        line: 640,
        lineTax: 28.8
      },
      {
        name: 'Cold-Pressed Sunflower Oil 1L',
        sku: '-',
        hsn: '1512',
        qty: 2,
        price: 190,
        gstPercent: 5,
        line: 380,
        lineTax: 17.1
      }
    ]
  });
  assertPricing(result.pricing, {
    subtotal: 1020,
    discount: 102,
    tax: 45.9,
    cgst: 22.95,
    sgst: 22.95,
    total: 963.9
  });
});

test('CURRENT BEHAVIOUR: order 1004 applies the SAVE10 ₹150 cap before GST', () => {
  const items = [
    item('Cold-Pressed Groundnut Oil 5L', 1120, 2, '1508', 5)
  ];
  const result = calculateBoth(items, 'SAVE10');

  assert.deepEqual(result.invoice, {
    subtotal: 2240,
    discount: 150,
    tax: 104.5,
    cgst: 52.25,
    sgst: 52.25,
    total: 2194.5,
    rows: [
      {
        name: 'Cold-Pressed Groundnut Oil 5L',
        sku: '-',
        hsn: '1508',
        qty: 2,
        price: 1120,
        gstPercent: 5,
        line: 2240,
        lineTax: 104.5
      }
    ]
  });
  assertPricing(result.pricing, {
    subtotal: 2240,
    discount: 150,
    tax: 104.5,
    cgst: 52.25,
    sgst: 52.25,
    total: 2194.5
  });
});

test('CURRENT BEHAVIOUR: order 1008 calculates all 18% items without a coupon', () => {
  const items = [
    item('Assam CTC Masala Chai 250g', 140, 1, '0902', 18),
    item('Kokum Sherbet Concentrate 750ml', 180, 2, '2106', 18)
  ];
  const result = calculateBoth(items, '');

  assert.deepEqual(result.invoice, {
    subtotal: 500,
    discount: 0,
    tax: 90,
    cgst: 45,
    sgst: 45,
    total: 590,
    rows: [
      {
        name: 'Assam CTC Masala Chai 250g',
        sku: '-',
        hsn: '0902',
        qty: 1,
        price: 140,
        gstPercent: 18,
        line: 140,
        lineTax: 25.2
      },
      {
        name: 'Kokum Sherbet Concentrate 750ml',
        sku: '-',
        hsn: '2106',
        qty: 2,
        price: 180,
        gstPercent: 18,
        line: 360,
        lineTax: 64.8
      }
    ]
  });
  assertPricing(result.pricing, {
    subtotal: 500,
    discount: 0,
    tax: 90,
    cgst: 45,
    sgst: 45,
    total: 590
  });
});



test('CURRENT BEHAVIOUR: invoice applies the capped coupon before HSN GST like checkout', () => {
  const items = [
    item('Cold-Pressed Groundnut Oil 5L', 1120, 1, '1508'),
    item('A2 Gir Cow Ghee 500ml', 900, 1, '0405'),
    item('Indrayani Basmati Rice 5kg', 220, 1, '1006')
  ];
  const result = calculateBoth(items, 'SAVE10');

  assert.deepEqual(result.invoice, {
    subtotal: 2240,
    discount: 150,
    tax: 163.28,
    cgst: 81.64,
    sgst: 81.64,
    total: 2253.28,
    rows: [
      {
        name: 'Cold-Pressed Groundnut Oil 5L',
        sku: '-',
        hsn: '1508',
        qty: 1,
        price: 1120,
        gstPercent: 5,
        line: 1120,
        lineTax: 52.25
      },
      {
        name: 'A2 Gir Cow Ghee 500ml',
        sku: '-',
        hsn: '0405',
        qty: 1,
        price: 900,
        gstPercent: 12,
        line: 900,
        lineTax: 100.77
      },
      {
        name: 'Indrayani Basmati Rice 5kg',
        sku: '-',
        hsn: '1006',
        qty: 1,
        price: 220,
        gstPercent: 5,
        line: 220,
        lineTax: 10.26
      }
    ]
  });
  assertPricing(result.pricing, {
    subtotal: 2240,
    discount: 150,
    tax: 163.28,
    cgst: 81.64,
    sgst: 81.64,
    total: 2253.28
  });
});

