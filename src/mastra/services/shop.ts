export type Role = 'viewer' | 'support' | 'manager';

// Fake data. Restarting the server puts everything back.
const orders = new Map([
  ['A-1001', { id: 'A-1001', email: 'mia@example.com', item: 'Desk lamp', totalCents: 4900, status: 'delivered', address: '1 Sample Street, Berlin', claimed: false }],
  ['A-1002', { id: 'A-1002', email: 'mia@example.com', item: 'Office chair', totalCents: 24900, status: 'delivered', address: '1 Sample Street, Berlin', claimed: false }],
  ['A-1003', { id: 'A-1003', email: 'noah@example.com', item: 'Notebook set', totalCents: 1800, status: 'packing', address: '2 Sample Street, Hamburg', claimed: false }],
]);
const refundedCents = new Map<string, number>();

// Each entry stands for one call to a separate service.
function call(service: string) {
  console.log(`    service: ${service}`);
}

export const euros = (cents: number) => `€${(cents / 100).toFixed(2)}`;

export async function getOrder(orderId: string) {
  call('orders.get');
  return orders.get(orderId);
}

export async function findOrders(email: string) {
  call('orders.search');
  return [...orders.values()].filter((order) => order.email === email.toLowerCase());
}

export async function getRefunded(orderId: string) {
  call('payments.get');
  return refundedCents.get(orderId) ?? 0;
}

// The permission rule lives here, so every tool and workflow gets it.
export function refundProblem(role: Role, amountCents: number) {
  call('policy.check');
  if (role === 'viewer') return 'This user may not give refunds or replacements.';
  if (role === 'support' && amountCents > 10_000) return 'Refunds and replacements above €100 need a manager.';
}

export async function refundOrder(role: Role, orderId: string, amountCents?: number) {
  const order = await getOrder(orderId);
  if (!order) return { ok: false, message: `Order ${orderId} does not exist.` };

  const left = order.totalCents - (await getRefunded(orderId));
  const amount = amountCents ?? left;
  if (amount <= 0 || amount > left) return { ok: false, message: `Only ${euros(left)} can still be refunded.` };

  const problem = refundProblem(role, amount);
  if (problem) return { ok: false, message: problem };

  refundedCents.set(orderId, order.totalCents - left + amount);
  call('payments.refund');
  call('accounting.book');
  call('email.send');
  return { ok: true, message: `Refunded ${euros(amount)} for order ${orderId}.` };
}

export async function changeAddress(role: Role, orderId: string, address: string) {
  if (role === 'viewer') return { ok: false, message: 'This user may not change orders.' };
  const order = await getOrder(orderId);
  if (!order) return { ok: false, message: `Order ${orderId} does not exist.` };
  if (order.status !== 'packing') return { ok: false, message: `Order ${orderId} has already left the warehouse.` };
  call('shipping.updateLabel');
  order.address = address;
  return { ok: true, message: `Order ${orderId} now goes to ${address}.` };
}

export async function openCarrierClaim(orderId: string) {
  const order = orders.get(orderId)!;
  call('carrier.openClaim');
  order.claimed = true;
  return `CLAIM-${orderId}`;
}

export async function sendReplacement(orderId: string) {
  call('warehouse.reserve');
  call('shipping.createLabel');
  return { ok: true, message: `A replacement for order ${orderId} is on its way.` };
}
