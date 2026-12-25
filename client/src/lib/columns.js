// Ticket columns that follow the width of their container, not the window.
// The wrapper needs `@container`.
export const TICKET_COLS =
  'grid-cols-1 @[36rem]:grid-cols-2 @[54rem]:grid-cols-3 @[72rem]:grid-cols-4 @[90rem]:grid-cols-5 @[108rem]:grid-cols-6 @[126rem]:grid-cols-7';

// Visibility of the nth item's clip or card, so only the first row (the one on the rail) keeps it.
const FIRST_ROW = [
  'block',
  'hidden @[36rem]:block',
  'hidden @[54rem]:block',
  'hidden @[72rem]:block',
  'hidden @[90rem]:block',
  'hidden @[108rem]:block',
  'hidden @[126rem]:block',
];
export const firstRowOnly = (index) => FIRST_ROW[index] ?? 'hidden';

export const REST_ANGLES = [-1.1, 0.7, -0.4, 0.9, -0.8, 0.5];
