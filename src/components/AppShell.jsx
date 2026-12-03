import React, { useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import ProfileMenu from './ProfileMenu';
import { sections, canAccessSection } from '../navigation';

function AccountPlaceholder({ sidebar = false }) {
  return <div className={`account-placeholder ${sidebar ? 'sidebar-account-placeholder' : ''}`} role="status" aria-label="Fiók betöltése…">
    <span className="account-placeholder-avatar" aria-hidden="true" />
    <span className="account-placeholder-name" aria-hidden="true" />
  </div>;
}

export default function AppShell({ user, checking = false, data, countsReady = false, tab, busy, onNavigate, onLogout, children }) {
  const admin = user?.admim === true;
  const [mobile, setMobile] = useState(() => window.matchMedia('(max-width: 850px)').matches);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuTrigger = useRef(null);
  const sidebar = useRef(null);
  const closeButton = useRef(null);
  const drawerOpen = mobile && menuOpen;
  const current = sections.find(section => section.key === tab);
  const category = current?.group === 'crud' ? 'CRUD' : current?.group === 'database' ? 'Adatbázis' : 'Feltalálók';

  useEffect(() => {
    const media = window.matchMedia('(max-width: 850px)');
    function updateLayout() {
      setMobile(media.matches);
      setMenuOpen(false);
    }
    media.addEventListener('change', updateLayout);
    return () => media.removeEventListener('change', updateLayout);
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButton.current?.focus();
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        setMenuOpen(false);
      }
      if (event.key === 'Tab') {
        const items = [...sidebar.current.querySelectorAll('a[href], button:not(:disabled)')];
        const first = items[0];
        const last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
      if (menuTrigger.current?.getClientRects().length) menuTrigger.current.focus();
    };
  }, [drawerOpen]);

  function navigate(section) {
    onNavigate(section);
    setMenuOpen(false);
  }

  function navigationGroup(group, label, className) {
    const items = sections.filter(section => section.group === group && canAccessSection(section.key, user));
    if (!items.length) return null;
    return <nav className={className} aria-label={label || 'Áttekintés'}>
      {label && <p className="sidebar-label">{label}</p>}
      {items.map(section => <button
        key={section.key} type="button" className={`sidebar-link ${tab === section.key ? 'active' : ''}`}
        aria-pressed={tab === section.key} disabled={busy} onClick={() => navigate(section.key)}
      ><Icon name={section.icon} /><span>{section.title}</span>{section.collection && <span className="sidebar-count">{countsReady ? data[section.collection].length : '—'}</span>}</button>)}
    </nav>;
  }

  return <div className="app-shell site-shell">
    <a className="skip-link" href="#main-content" inert={drawerOpen}>Ugrás a tartalomhoz</a>
      <div className={`sidebar-backdrop ${drawerOpen ? 'visible' : ''}`} aria-hidden="true" onClick={() => setMenuOpen(false)} />
      <aside
        id="sidebar-navigation" ref={sidebar} className={`sidebar ${drawerOpen ? 'open' : ''}`}
        role={drawerOpen ? 'dialog' : undefined} aria-modal={drawerOpen ? true : undefined}
        aria-label="Főmenü" inert={mobile && !drawerOpen}
      >
        <div className="sidebar-header">
          <a className="sidebar-brand" href="/"><Icon name="asterisk" /><span>Feltalálók<span className="brand-caption">Magyar találmányok gyűjteménye</span></span></a>
          <button type="button" className="sidebar-close" ref={closeButton} aria-label="Menü bezárása" onClick={() => setMenuOpen(false)}><Icon name="x-lg" /></button>
        </div>
        {navigationGroup('home', null, 'sidebar-home')}
        {navigationGroup('database', 'Adatbázis', 'sidebar-navigation')}
        {navigationGroup('crud', 'CRUD', 'sidebar-secondary')}
        <nav className="sidebar-secondary" aria-label="Kapcsolattartás">
          {sections.filter(section => section.group === 'contact' && canAccessSection(section.key, user)).map(section => <button
            key={section.key} type="button" className={`sidebar-link ${tab === section.key ? 'active' : ''}`}
            aria-pressed={tab === section.key} disabled={busy} onClick={() => navigate(section.key)}
          ><Icon name={section.icon} /><span>{section.title}</span></button>)}
        </nav>
        <div className="sidebar-note"><Icon name="diagram-3" /><h2>Felfedezések összekötve.</h2><p>Ismerd meg a kutatókat, találmányaikat és a közöttük lévő kapcsolatokat.</p></div>
        {checking && !user ? <AccountPlaceholder sidebar /> : user ? <div className="sidebar-profile"><span className="profile-avatar">{user.username.slice(0, 1).toUpperCase()}</span><div><strong>{user.username}</strong><span>{admin ? 'Adminisztrátor' : 'Olvasói fiók'}</span></div><Icon name={admin ? 'shield-check' : 'eye'} /></div>
          : navigationGroup('account', 'Fiók', 'sidebar-secondary')}
      </aside>
      <header className="topbar" inert={drawerOpen}>
        <div className="topbar-navigation">
          <button type="button" className="menu-toggle" ref={menuTrigger} aria-label="Menü megnyitása" aria-expanded={drawerOpen} aria-controls="sidebar-navigation" aria-haspopup="dialog" onClick={() => setMenuOpen(true)}><Icon name="list" /></button>
          <div className="breadcrumb"><span>{category}</span><Icon name="chevron-right" /><strong>{current?.title || 'Kezdőlap'}</strong></div>
        </div>
        {checking && !user ? <AccountPlaceholder /> : user ? <ProfileMenu user={user} busy={busy} onLogout={onLogout} />
          : <button type="button" className="button secondary" disabled={busy} onClick={() => navigate('login')}>Bejelentkezés</button>}
      </header>
    <main id="main-content" tabIndex={-1} className={tab === 'login' ? 'login-layout' : 'dashboard'} inert={drawerOpen}>{children}</main>
    <footer className="app-footer" inert={drawerOpen}><span>Feltalálók <span aria-hidden="true">·</span> Magyar kutatók és találmányok</span><span>Készítette: Lakatos István, Sulyok Dániel <span aria-hidden="true">·</span> Neptun-kód: LBOXUJ, WNX5EN </span></footer>
  </div>;
}
