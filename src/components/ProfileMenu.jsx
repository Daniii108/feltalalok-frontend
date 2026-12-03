import React, { useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import avatar from '../../theme/assets/images/avatar.png';

export default function ProfileMenu({ user, busy, onLogout }) {
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  const trigger = useRef(null);
  const menu = useRef(null);
  const accountDialog = useRef(null);
  const admin = user.admim === true;
  const role = admin ? 'Adminisztrátor' : 'Olvasói fiók';

  useEffect(() => {
    if (!open) return;
    function closeOutside(event) {
      if (!root.current?.contains(event.target)) setOpen(false);
    }
    function closeOnEscape(event) {
      if (event.key === 'Escape') {
        setOpen(false);
        trigger.current?.focus();
      }
    }
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [open]);

  function moveFocus(event) {
    const items = [...menu.current.querySelectorAll('[role="menuitem"]')];
    const index = items.indexOf(document.activeElement);
    let next;
    if (event.key === 'ArrowDown') next = (index + 1) % items.length;
    if (event.key === 'ArrowUp') next = (index - 1 + items.length) % items.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = items.length - 1;
    if (next !== undefined) {
      event.preventDefault();
      items[next].focus();
    }
  }

  function openFromKeyboard(event) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setOpen(true);
      requestAnimationFrame(() => {
        const items = menu.current?.querySelectorAll('[role="menuitem"]');
        items?.[event.key === 'ArrowUp' ? items.length - 1 : 0]?.focus();
      });
    }
  }

  function showAccount() {
    setOpen(false);
    accountDialog.current.showModal();
  }

  return <div className="profile-menu" ref={root} onBlur={event => {
    if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  }}>
    <button
      type="button" className="profile-trigger" ref={trigger}
      aria-label={`${user.username} fiókmenüje`}
      aria-haspopup="menu" aria-expanded={open} aria-controls="profile-dropdown"
      disabled={busy} onClick={() => setOpen(!open)} onKeyDown={openFromKeyboard}
    >
      <img className="profile-image" src={avatar} alt="" />
      <span className="profile-name">{user.username}</span>
      <Icon name="chevron-down" className="profile-caret" />
    </button>
    {open && <div id="profile-dropdown" className="profile-dropdown" role="menu" aria-label="Fiók" ref={menu} onKeyDown={moveFocus}>
      <div className="profile-dropdown-header" role="presentation"><span>Üdvözlünk!</span><strong>{user.username}</strong><small>{role}</small></div>
      <button type="button" className="profile-menu-item" role="menuitem" onClick={showAccount}><Icon name="person" />Saját fiók</button>
      <hr className="profile-divider" role="separator" />
      <button type="button" className="profile-menu-item profile-logout" role="menuitem" disabled={busy} onClick={() => { setOpen(false); onLogout(); }}><Icon name="box-arrow-right" />Kijelentkezés</button>
    </div>}
    <dialog className="account-dialog" ref={accountDialog} aria-labelledby="account-title" onClose={() => trigger.current?.focus()} onClick={event => {
      if (event.target === event.currentTarget) accountDialog.current.close();
    }}>
      <div className="account-dialog-content">
        <div className="section-heading"><img className="profile-image" src={avatar} alt="" /><div><h2 id="account-title">Saját fiók</h2><p className="muted">Hozzáférésed a gyűjteményhez</p></div></div>
        <dl className="account-details"><div><dt>Felhasználónév</dt><dd>{user.username}</dd></div><div><dt>Szerepkör</dt><dd>{role}</dd></div><div><dt>Jogosultságok</dt><dd>{admin ? 'Rekordok és kapcsolatok megtekintése, hozzáadása, szerkesztése és törlése.' : 'Kutatók, találmányok és kapcsolataik megtekintése.'}</dd></div></dl>
        <form method="dialog" className="form-actions"><button className="button primary">Bezárás</button></form>
      </div>
    </dialog>
  </div>;
}
