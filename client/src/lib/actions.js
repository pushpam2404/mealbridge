import { api } from './api';

// Copy and API call for each listing lifecycle action, shared by the detail page and dashboard.
export const ACTIONS = {
  claim: {
    run: api.claim,
    title: 'Claim this pickup?',
    body: 'You’ll need to collect it during the pickup time. The kitchen will see your contact details.',
    confirm: 'Claim pickup',
    done: 'Claimed. The kitchen’s contact details are on the ticket.',
  },
  unclaim: {
    run: api.unclaim,
    title: 'Release this claim?',
    body: 'The listing opens up again so another NGO can claim it.',
    confirm: 'Release claim',
    tone: 'danger',
    done: 'Claim released. The listing is open again.',
  },
  complete: {
    run: api.complete,
    title: 'Was the food picked up?',
    body: 'This closes the listing and adds its meals to the impact total.',
    confirm: 'Yes, picked up',
    done: 'Marked as picked up.',
  },
  cancel: {
    run: api.cancel,
    title: 'Cancel this listing?',
    body: 'It won’t show on Find food any more. If an NGO has claimed it, call them so they don’t make the trip.',
    confirm: 'Cancel listing',
    tone: 'danger',
    done: 'Listing cancelled.',
  },
  delete: {
    run: api.deleteListing,
    title: 'Delete this listing?',
    body: 'You can’t undo this.',
    confirm: 'Delete listing',
    tone: 'danger',
    done: 'Listing deleted.',
  },
};
