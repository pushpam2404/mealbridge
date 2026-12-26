export const STAGES = [
  {
    id: 'posted',
    label: 'Posted',
    heading: 'A kitchen posts the food',
    body: 'They fill in what it is, how many people it feeds, the pickup time and when it has to be eaten by.',
    range: [0.16, 0.33],
    anchor: 0.245,
  },
  {
    id: 'rail',
    label: 'Sorted',
    heading: 'Food that expires soonest comes first',
    body: 'On Find food, the listing with the least time left is at the front.',
    range: [0.33, 0.51],
    anchor: 0.42,
  },
  {
    id: 'claimed',
    label: 'Claimed',
    heading: 'An NGO claims it and gets a code',
    body: 'Nobody else can claim it after that. The kitchen gets the same six-character code, and the two of them can see each other’s contact details.',
    range: [0.51, 0.69],
    anchor: 0.60,
  },
  {
    id: 'shelter',
    label: 'On the way',
    heading: 'The NGO goes to collect it',
    body: 'They show the code at the kitchen. If they can’t make it, they release the claim and someone else can take the food.',
    range: [0.69, 0.85],
    anchor: 0.77,
  },
  {
    id: 'collected',
    label: 'Collected',
    heading: 'Either side marks it picked up',
    body: 'That closes the listing and adds its meals to the total on the Impact page.',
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
