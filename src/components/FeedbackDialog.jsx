import React, { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import Icon from './Icon';

export default function FeedbackDialog({ title, kind = 'success', busy = false, onClose, onConfirm, children }) {
  const dialog = useRef(null);
  const backdropPress = useRef(false);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const element = dialog.current;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    element.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      element.close();
      document.body.style.overflow = previousOverflow;
      const target = previousFocus?.isConnected && !previousFocus.disabled
        && previousFocus.matches('button, a[href], input, select, textarea, [tabindex]')
        ? previousFocus : document.getElementById('main-content');
      target?.focus({ preventScroll: true });
    };
  }, []);

  function isOutside(event) {
    const bounds = event.currentTarget.getBoundingClientRect();
    return event.clientX < bounds.left || event.clientX > bounds.right
      || event.clientY < bounds.top || event.clientY > bounds.bottom;
  }

  return createPortal(<dialog
    ref={dialog} className={`feedback-dialog feedback-${kind}`}
    aria-labelledby={titleId} aria-describedby={descriptionId} aria-busy={busy}
    onCancel={event => { event.preventDefault(); if (!busy) onClose(); }}
    onPointerDown={event => { backdropPress.current = isOutside(event); }}
    onClick={event => {
      if (!busy && backdropPress.current && isOutside(event)) onClose();
      backdropPress.current = false;
    }}
  >
    <div className="feedback-dialog-content">
      <div className="section-heading">
        <span className="feedback-icon"><Icon name={kind === 'success' ? 'check-circle' : 'exclamation-triangle'} /></span>
        <h2 id={titleId}>{title}</h2>
      </div>
      <div id={descriptionId} className="feedback-description">{children}</div>
      <div className="form-actions">
        <button type="button" className={`button ${onConfirm ? 'secondary' : 'primary'}`} autoFocus disabled={busy} onClick={onClose}>{onConfirm ? 'Mégse' : 'Rendben'}</button>
        {onConfirm && <button type="button" className="button danger" disabled={busy} onClick={onConfirm}>{busy ? 'Törlés…' : 'Törlés megerősítése'}</button>}
      </div>
    </div>
  </dialog>, document.body);
}
