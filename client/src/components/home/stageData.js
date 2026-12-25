export const STAGES = [
  {
    id: 'posted',
    label: 'Posted',
    heading: 'A kitchen posts its surplus',
    body: 'What it is, how many people it feeds, when to collect it, and when it stops being safe to eat. It hits the rail right away.',
    range: [0.16, 0.34],
    anchor: 0.25,
  },
  {
    id: 'rail',
    label: 'On the rail',
    heading: 'Soonest-expiring hangs first',
    body: 'Food closer to its best-before time moves to the front and wears shorter, so nearby NGOs can act before anything spoils.',
    range: [0.34, 0.54],
    anchor: 0.44,
  },
  {
    id: 'claimed',
    label: 'Claimed',
    heading: 'Claiming tears the stub',
    body: 'The first NGO to claim locks the pickup. A six-character code appears on both sides, and contact details are shared only between them.',
    range: [0.54, 0.74],
    anchor: 0.64,
  },
  {
    id: 'shelter',
    label: 'To the shelter',
    heading: 'On its way to a kitchen table',
    body: 'The collector heads over during the pickup window with the code. If plans change, they can release the claim back onto the rail.',
    range: [0.74, 0.88],
    anchor: 0.81,
  },
  {
    id: 'collected',
    label: 'Collected',
    heading: 'Marked done and counted',
    body: 'Either the kitchen or the collector can mark the pickup done. Once confirmed, it counts toward the meals, weight, and emissions totals.',
    range: [0.88, 1.0],
    anchor: 0.96,
  },
];

export function fallbackTicket(now = Date.now()) {
  const MIN = 60 * 1000;
  return {
    _id: 'example000000000000MB42',
    title: 'Paneer butter masala with jeera rice',
    category: 'cooked',
    foodType: 'veg',
    quantity: 14,
    unit: 'kg',
    estServings: 45,
    allergens: ['dairy', 'nuts'],
    pickupAddress: 'Lane 6, Koregaon Park',
    city: 'Pune',
    donor: { organization: 'Example kitchen' },
    pickupStart: new Date(now + 15 * MIN).toISOString(),
    pickupEnd: new Date(now + 120 * MIN).toISOString(),
    expiresAt: new Date(now + 42 * MIN).toISOString(),
    status: 'available',
    isExample: true,
  };
}
