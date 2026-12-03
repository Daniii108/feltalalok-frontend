import React, { useRef, useState } from 'react';
import { request } from '../api';
import Icon from './Icon';

export default function ContactPage({ busy, onBusyChange, onError, onSuccess }) {
  const [fields, setFields] = useState({ message: '' });
  const [errors, setErrors] = useState({});
  const pending = useRef(false);

  async function submit(event) {
    event.preventDefault();
    if (pending.current || busy) return;
    pending.current = true;
    onBusyChange(true);
    setErrors({});
    try {
      await request('/csrf-token');
      await request('/messages', { method: 'POST', body: fields });
      setFields({ message: '' });
      onSuccess('Az üzenet sikeresen elküldve!');
    } catch (error) {
      if (Object.keys(error.fields || {}).length) setErrors(error.fields);
      else onError(error);
    } finally {
      pending.current = false;
      onBusyChange(false);
    }
  }

  return <>
    <div className="page-heading"><div><span className="eyebrow">Feltalálók</span><h1>Kapcsolat</h1><p className="muted">Kérdésed vagy észrevételed van? Írj a weboldal tulajdonosának!</p></div></div>
    <section className="panel contact-panel" aria-labelledby="contact-title">
      <div className="section-heading"><span className="section-icon"><Icon name="envelope" /></span><div><h2 id="contact-title">Üzenet küldése</h2><p className="muted">Küldj üzenetet a weboldal tulajdonosának.</p></div></div>
      <form className="form contact-form" noValidate onSubmit={submit} aria-busy={busy}>
        <label htmlFor="contact-message">Üzenet
          <textarea id="contact-message" name="message" required maxLength={2000} rows={7} disabled={busy} value={fields.message} aria-invalid={Boolean(errors.message)} aria-describedby={`contact-message-hint${errors.message ? ' contact-message-error' : ''}`} onChange={event => setFields({ ...fields, message: event.target.value })} />
        </label>
        <p id="contact-message-hint" className="hint">Az üzenet megadása kötelező, és legfeljebb 2000 karakter lehet.</p>
        {errors.message && <p id="contact-message-error" className="field-error" role="alert">{errors.message}</p>}
        <div className="form-actions"><button type="submit" className="button primary" disabled={busy}><Icon name="send" />{busy ? 'Küldés…' : 'Üzenet küldése'}</button></div>
      </form>
    </section>
  </>;
}
