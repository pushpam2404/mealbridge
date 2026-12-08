import { HttpError } from './httpError.js';

export const isOwner = (listing, user) => Boolean(user && listing.donor.equals(user._id));
export const isClaimer = (listing, user) => Boolean(user && listing.claimedBy?.equals(user._id));

const TRANSITIONS = {
  claim: {
    from: ['available'],
    authorize: (_listing, user) => user?.role === 'receiver',
    forbidden: 'Only receiver accounts can claim listings',
    conflict: (listing) => `This listing is already ${listing.status}`,
    patch: (_listing, user) => ({ status: 'claimed', claimedBy: user._id, claimedAt: new Date() }),
  },
  unclaim: {
    from: ['claimed'],
    authorize: (listing, user) => isClaimer(listing, user),
    forbiddenStatus: 409,
    forbidden: 'You have not claimed this listing',
    conflict: () => 'You have not claimed this listing',
    patch: (listing) => ({
      status: listing.expiresAt <= new Date() ? 'expired' : 'available',
      claimedBy: null,
      claimedAt: null,
    }),
  },
  complete: {
    from: ['claimed'],
    authorize: (listing, user) => isOwner(listing, user) || isClaimer(listing, user),
    forbidden: 'Only the donor or the receiver can confirm pickup',
    conflict: () => 'Only claimed listings can be marked as picked up',
    patch: () => ({ status: 'completed', completedAt: new Date() }),
  },
  cancel: {
    from: ['available', 'claimed'],
    authorize: (listing, user) => isOwner(listing, user),
    forbidden: 'You can only cancel your own listings',
    conflict: (listing) => `This listing is already ${listing.status}`,
    patch: () => ({ status: 'cancelled' }),
  },
};

// Validates role/ownership and status rules for a listing action and returns the fields to update.
export function transition(listing, action, user) {
  const rule = TRANSITIONS[action];
  if (!rule) { throw new Error(`Unknown listing action: ${action}`); }
  if (!rule.authorize(listing, user)) {
    throw new HttpError(rule.forbiddenStatus ?? 403, rule.forbidden);
  }
  if (!rule.from.includes(listing.status)) {
    throw new HttpError(409, rule.conflict(listing));
  }
  return rule.patch(listing, user);
}
