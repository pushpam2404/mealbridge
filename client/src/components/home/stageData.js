export const STAGES = [
  {
    id: 'posted',
    label: 'Posted',
    heading: 'A kitchen posts its surplus',
    body: 'What it is, how many people it feeds, when to collect it, and when it stops being safe to eat. It hits the rail right away.',
    range: [0.16, 0.33],
    anchor: 0.245,
  },
  {
    id: 'rail',
    label: 'On the rail',
    heading: 'Soonest-expiring hangs first',
    body: 'Food closer to its best-before time slides to the urgent end and wears shorter, so nearby NGOs can act before anything spoils.',
    range: [0.33, 0.51],
    anchor: 0.42,
  },
  {
    id: 'claimed',
    label: 'Claimed',
    heading: 'Claiming tears the stub',
    body: 'The first NGO to claim locks the pickup. A six-character code appears on both sides, and contact details are shared only between them.',
    range: [0.51, 0.69],
    anchor: 0.60,
  },
  {
    id: 'shelter',
    label: 'To the shelter',
    heading: 'On its way to a kitchen table',
    body: 'The torn stub leaves the rail with the collector during the pickup window. If plans change, they can release the claim back onto the rail.',
    range: [0.69, 0.85],
    anchor: 0.77,
  },
  {
    id: 'collected',
    label: 'Collected',
    heading: 'Marked done and counted',
    body: 'Either the kitchen or the collector can mark the pickup done. Once confirmed, it counts toward the totals across MealBridge.',
    range: [0.85, 1.0],
    anchor: 0.95,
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
