import { useState } from 'react';
import { toast } from 'sonner';
import { ACTIONS } from '../lib/actions';
import { COLLECTED_EVENT } from '../lib/events';

// Coordinates confirm -> API call -> toast -> post-success callback for listing lifecycle actions.
export function useListingActions({ onSuccess, onError } = {}) {
  const [pending, setPending] = useState(null);
  const [busy, setBusy] = useState(false);

  const action = pending ? ACTIONS[pending.type] : null;

  const request = (type, listing) => setPending({ type, listing });
  const close = () => {
    if (!busy) { setPending(null); }
  };

  const run = async (type, listing) => {
    const spec = ACTIONS[type];
    setBusy(true);
    try {
      await spec.run(listing._id);
      toast.success(spec.done);
      if (type === 'complete') { window.dispatchEvent(new CustomEvent(COLLECTED_EVENT, { detail: listing._id })); }
      await onSuccess?.(type, listing);
    } catch (error) {
      toast.error(error.message);
      onError?.(error, type, listing);
    } finally {
      setBusy(false);
      setPending(null);
    }
  };

  const confirm = () => (pending ? run(pending.type, pending.listing) : undefined);

  return {
    pending,
    action,
    busy,
    request,
    run,
    dialogProps: {
      open: Boolean(pending),
      onClose: close,
      onConfirm: confirm,
      loading: busy,
      title: action?.title,
      confirmLabel: action?.confirm,
      tone: action?.tone,
    },
  };
}
