import React from 'react';
import Icon from './Icon';
import ProfileMenu from './ProfileMenu';

const sections = [
  { key: 'home', title: 'Kezdőlap', icon: 'house-door' },
  { key: 'kutato', title: 'Kutatók', icon: 'people' },
  { key: 'talalmany', title: 'Találmányok', icon: 'lightbulb' },
];

export default function AppShell({ user, data, countsReady = false, tab, busy, onNavigate, onLogout, children }) {
  const admin = user?.admim === true;

  return <div className={`app-shell ${user ? 'authenticated' : 'guest'}`}>
    <a className="skip-link" href="#main-content">Ugrás a tartalomhoz</a>
    {user && <>
      <aside className="sidebar">
        <a className="sidebar-brand" href="/"><Icon name="asterisk" /><span>Feltalálók<span className="brand-caption">Magyar találmányok gyűjteménye</span></span></a>
        <nav className="sidebar-home" aria-label="Kezdőlap">
          <button
            className={`sidebar-link ${tab === 'home' ? 'active' : ''}`}
            aria-pressed={tab === 'home'}
            disabled={busy}
            onClick={() => onNavigate('home')}
          ><Icon name="house-door" /><span>Kezdőlap</span></button>
        </nav>
        <nav className="sidebar-navigation" aria-label="Gyűjtemények">
          <p className="sidebar-label">Gyűjtemény</p>
          {sections.filter(section => section.key !== 'home').map(section => <button
            key={section.key}
            className={`sidebar-link ${tab === section.key ? 'active' : ''}`}
            aria-pressed={tab === section.key}
            disabled={busy}
            onClick={() => onNavigate(section.key)}
          ><Icon name={section.icon} /><span>{section.title}</span><span className="sidebar-count">{countsReady ? data[section.key].length : '—'}</span></button>)}
        </nav>
        <div className="sidebar-note"><Icon name="diagram-3" /><h2>Felfedezések összekötve.</h2><p>Ismerd meg a kutatókat, találmányaikat és a közöttük lévő kapcsolatokat.</p></div>
        <div className="sidebar-profile"><span className="profile-avatar">{user.username.slice(0, 1).toUpperCase()}</span><div><strong>{user.username}</strong><span>{admin ? 'Adminisztrátor' : 'Olvasói fiók'}</span></div><Icon name={admin ? 'shield-check' : 'eye'} /></div>
      </aside>
      <header className="topbar">
        <div className="breadcrumb"><span>{tab === 'home' ? 'Feltalálók' : 'Gyűjtemény'}</span><Icon name="chevron-right" /><strong>{sections.find(section => section.key === tab).title}</strong></div>
        <ProfileMenu user={user} busy={busy} onLogout={onLogout} />
      </header>
    </>}
    <main id="main-content" className={user ? 'dashboard' : 'login-layout'}>{children}</main>
    <footer className="app-footer"><span>Feltalálók <span aria-hidden="true">·</span> Magyar kutatók és találmányok</span><span>Ötletek és alkotóik egy helyen.</span></footer>
  </div>;
}
