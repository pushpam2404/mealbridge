import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { Button } from './ui';

const FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

function Modal({ open, onClose, title, children, footer }) {
  const titleId = useId();
  const panel = useRef(null);
  const returnTo = useRef(null);
  const close = useRef(onClose);

  useEffect(() => {
    close.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) { return; }
    returnTo.current = document.activeElement;
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    html.style.overflow = 'hidden';

    const onKey = (e) => {
      if (e.key === 'Escape') { close.current(); }
      if (e.key === 'Tab' && panel.current) {
        const items = [...panel.current.querySelectorAll(FOCUSABLE)];
        if (!items.length) { return; }
        const first = items[0];
        const last = items.at(-1);
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    requestAnimationFrame(() => panel.current?.querySelector('[data-autofocus]')?.focus() ?? panel.current?.focus());

    return () => {
      html.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKey);
      returnTo.current?.focus?.();
    };
  }, [open]);

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 grid items-end p-0 sm:place-items-center sm:p-4">
          <motion.div
            className="absolute inset-0 bg-black/65"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.14 } }}
          />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            className="ticket relative w-full rounded-t-xl rounded-b-none p-6 text-ticket-ink outline-none sm:max-w-md sm:rounded-md"
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97, transition: { duration: 0.14 } }}
            transition={{ type: 'spring', bounce: 0.12, visualDuration: 0.26 }}
          >
            <div className="mb-3 flex items-start justify-between gap-4">
              <h2 id={titleId} className="display-mid text-3xl text-ticket-ink">
                {title}
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="-m-2 grid size-10 place-items-center rounded-md text-ticket-soft hover:bg-ticket-2 hover:text-ticket-ink"
                aria-label="Close"
              >
                <X className="size-5" />
              </button>
            </div>
            <div className="text-ticket-soft">{children}</div>
            {footer && <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">{footer}</div>}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

export function ConfirmDialog({ open, onClose, onConfirm, title, children, confirmLabel, tone = 'primary', loading }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Not now
          </Button>
          <Button variant={tone} onClick={onConfirm} loading={loading} data-autofocus>
            {confirmLabel}
          </Button>
        </>
      }
    >
      {children}
    </Modal>
  );
}
