// A stand-in for a big company: 10 areas x 10 resources x 10 verbs = 1,000 operations.
const AREAS = {
  orders: [
    'orders',
    'order_lines',
    'carts',
    'quotes',
    'returns',
    'exchanges',
    'gift_cards',
    'subscriptions',
    'preorders',
    'order_notes',
  ],
  billing: [
    'invoices',
    'payments',
    'refunds',
    'credit_notes',
    'tax_rates',
    'payouts',
    'disputes',
    'payment_methods',
    'ledgers',
    'dunning_letters',
  ],
  shipping: [
    'shipments',
    'parcels',
    'carriers',
    'labels',
    'pickup_points',
    'routes',
    'delivery_slots',
    'customs_forms',
    'claims',
    'packaging',
  ],
  inventory: [
    'stock_levels',
    'warehouses',
    'bins',
    'stock_counts',
    'transfers',
    'reservations',
    'batches',
    'serial_numbers',
    'reorder_rules',
    'write_offs',
  ],
  products: [
    'products',
    'variants',
    'categories',
    'prices',
    'bundles',
    'images',
    'reviews',
    'size_charts',
    'attributes',
    'translations',
  ],
  customers: [
    'customers',
    'addresses',
    'segments',
    'consents',
    'loyalty_accounts',
    'complaints',
    'conversations',
    'surveys',
    'blocklists',
    'companies',
  ],
  suppliers: [
    'suppliers',
    'contracts',
    'purchase_orders',
    'deliveries',
    'quality_checks',
    'price_lists',
    'contacts',
    'certificates',
    'ratings',
    'lead_times',
  ],
  marketing: [
    'campaigns',
    'coupons',
    'newsletters',
    'audiences',
    'landing_pages',
    'banners',
    'affiliates',
    'ab_tests',
    'referrals',
    'events',
  ],
  staff: [
    'employees',
    'shifts',
    'teams',
    'absences',
    'trainings',
    'devices',
    'badges',
    'expenses',
    'goals',
    'handovers',
  ],
  reporting: [
    'sales_reports',
    'margin_reports',
    'tax_reports',
    'forecasts',
    'dashboards',
    'alerts',
    'data_exports',
    'audit_logs',
    'benchmarks',
    'targets',
  ],
} as const;

const VERBS = {
  list: 'Lists',
  get: 'Gets one of the',
  search: 'Searches',
  export: 'Exports',
  create: 'Creates',
  update: 'Updates',
  approve: 'Approves',
  assign: 'Assigns',
  archive: 'Archives',
  delete: 'Deletes',
} as const;

const READ_VERBS = ['list', 'get', 'search', 'export'];

export type Operation = {
  id: string;
  area: string;
  resource: string;
  readOnly: boolean;
  description: string;
};

export const operations: Operation[] = Object.entries(AREAS).flatMap(
  ([area, resources]) =>
    resources.flatMap((resource) =>
      Object.entries(VERBS).map(([verb, words]) => ({
        id: `${area}_${resource}_${verb}`,
        area,
        resource,
        readOnly: READ_VERBS.includes(verb),
        description: `${words} ${resource.replaceAll('_', ' ')} in the ${area} service.`,
      })),
    ),
);

// Answers like a real internal API: long, and mostly fields that nobody asked for.
export async function callOperation(
  operation: Operation,
  input: { id?: string; query?: string },
) {
  const record = (n: number) => ({
    id: input.id ?? `${operation.resource}-${n}`,
    name: `${operation.resource.replaceAll('_', ' ')} ${n}`,
    status: n % 3 === 0 ? 'expired' : 'active',
    validUntil: n % 3 === 0 ? '2026-06-30' : '2027-06-30',
    createdAt: '2026-01-10T08:00:00Z',
    updatedAt: '2026-12-01T09:30:00Z',
    createdBy: 'svc-import',
    tenantId: 'shop-eu-1',
    etag: `W/"${n}-9f3b2c"`,
    links: {
      self: `/v2/${operation.area}/${operation.resource}/${n}`,
      history: `/v2/${operation.area}/${operation.resource}/${n}/history`,
    },
  });
  return {
    operation: operation.id,
    total: 25,
    records: Array.from({ length: 25 }, (_, i) => record(i + 1)),
  };
}
