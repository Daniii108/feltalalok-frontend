import React, { useCallback, useEffect, useState } from 'react';
import { login, request } from './api';
import AppShell from './components/AppShell';
import Icon from './components/Icon';
import HomePage from './components/HomePage';
import FeedbackDialog from './components/FeedbackDialog';
import ContactPage from './components/ContactPage';
import { sections, canAccessSection, canEditSection } from './navigation';

const definitions = {
  kutato: { title: 'Kutatók', listLabel: 'Összes kutató', addLabel: 'Kutató hozzáadása', editLabel: 'Kutató szerkesztése', key: 'fkod', label: 'nev', other: 'talalmany' },
  talalmany: { title: 'Találmányok', listLabel: 'Összes találmány', addLabel: 'Találmány hozzáadása', editLabel: 'Találmány szerkesztése', key: 'tkod', label: 'talnev', other: 'kutato' },
};
const emptyData = { kutato: [], talalmany: [], kapcsol: [] };

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [data, setData] = useState(emptyData);
  const [dataLoaded, setDataLoaded] = useState(false);
  const [tab, setTab] = useState('home');
  const [form, setForm] = useState(null);
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(false);
  const collection = sections.find(section => section.key === tab)?.collection;
  const editable = canEditSection(tab, user);
  const definition = definitions[collection];
  const other = definition ? definitions[definition.other] : null;

  const handleError = useCallback(err => {
    if (err.status === 401) {
      setUser(null); setForm(null); setDeleting(null);
    }
    setError(err.message);
  }, []);

  useEffect(() => {
    if (!checking && !canAccessSection(tab, user)) {
      setTab('home');
      setForm(null);
      setDeleting(null);
    }
  }, [checking, tab, user]);

  useEffect(() => {
    const controller = new AbortController();
    request('/me', { signal: controller.signal }).then(result => {
      if (!controller.signal.aborted) setUser(result.user);
    }).catch(err => {
      if (err.name !== 'AbortError' && err.status !== 401) setError(err.message);
    }).finally(() => { if (!controller.signal.aborted) setChecking(false); });
    return () => controller.abort();
  }, []);

  const refresh = useCallback(async signal => {
    setLoading(true);
    try {
      const result = await request('/feltalalok', { signal });
      if (signal?.aborted) return false;
      setData(result);
      setDataLoaded(true);
      return true;
    } catch (err) {
      if (err.name !== 'AbortError') handleError(err);
      return false;
    } finally { if (!signal?.aborted) setLoading(false); }
  }, [handleError]);

  useEffect(() => {
    const controller = new AbortController();
    refresh(controller.signal);
    return () => controller.abort();
  }, [refresh]);

  async function authenticate(event) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const result = await login(credentials.username, credentials.password);
      setTab('home'); setUser(result.user); setCredentials({ username: '', password: '' });
    } catch (err) { handleError(err); }
    finally { setBusy(false); }
  }

  async function logout() {
    setBusy(true); setError('');
    try {
      await request('/logout', { method: 'POST' });
      setUser(null); setTab('home'); setForm(null); setDeleting(null); setNotice('');
    } catch (err) { handleError(err); }
    finally { setBusy(false); }
  }

  function openForm(record) {
    if (!editable) return;
    setError(''); setNotice(''); setDeleting(null); setEditing(!!record);
    setForm(record ? {
      ...record, meghal: record.meghal ?? '',
      connections: data.kapcsol.filter(link => link[definition.key] === record[definition.key]).map(link => link[other.key]),
    } : { [definition.key]: '', [definition.label]: '', szul: '', meghal: '', connections: [] });
  }

  async function save(event) {
    event.preventDefault();
    if (!editable || busy) return;
    setBusy(true); setError(''); setNotice('');
    const body = {
      [definition.key]: Number(form[definition.key]), [definition.label]: form[definition.label], connections: form.connections,
      ...(collection === 'kutato' ? { szul: Number(form.szul), meghal: form.meghal === '' ? null : Number(form.meghal) } : {}),
    };
    try {
      await request(`/${collection}${editing ? `/${body[definition.key]}` : ''}`, { method: editing ? 'PUT' : 'POST', body });
      setForm(null);
      setNotice(editing ? 'A rekordot és a kapcsolatait módosítottuk.' : 'A rekordot és a kapcsolatait létrehoztuk.');
      await refresh();
    } catch (err) { handleError(err); }
    finally { setBusy(false); }
  }

  async function remove() {
    if (!editable || busy) return;
    setBusy(true); setError(''); setNotice('');
    try {
      await request(`/${collection}/${deleting[definition.key]}`, { method: 'DELETE' });
      setDeleting(null); setNotice('A rekordot és a kapcsolatait töröltük.');
      await refresh();
    } catch (err) { handleError(err); }
    finally { setBusy(false); }
  }

  function navigate(section) {
    if (!canAccessSection(section, user)) return;
    setError('');
    setTab(section);
    setForm(null);
    setDeleting(null);
    setSearch('');
    setNotice('');
  }

  const records = definition ? data[collection].filter(record => record[definition.label].toLocaleLowerCase('hu').includes(search.toLocaleLowerCase('hu'))) : [];
  return <AppShell user={user} checking={checking} data={data} countsReady={dataLoaded} tab={tab} busy={busy} onNavigate={navigate} onLogout={logout}>
      {checking && tab === 'login' ? <p role="status">Bejelentkezés ellenőrzése…</p>
        : !canAccessSection(tab, user) ? <p role="alert">Nincs jogosultságod az oldal megtekintéséhez.</p>
        : tab === 'contact' ? <ContactPage busy={busy} onBusyChange={setBusy} onError={handleError} onSuccess={setNotice} />
          : tab === 'login' ? <section className="login-card" aria-labelledby="login-title">
        <a className="login-brand" href="/"><Icon name="asterisk" /><span>Feltalálók</span></a>
        <h1 id="login-title">Üdvözlünk újra!</h1><p className="muted login-intro">Jelentkezz be a fiókod használatához.</p>
        {error && <p className="alert error" role="alert">{error}</p>}
        <form className="form" onSubmit={authenticate}>
          <label>Felhasználónév<span className="input-with-icon"><Icon name="person" /><input required autoComplete="username" placeholder="Add meg a felhasználóneved" maxLength={32} value={credentials.username} onChange={e => setCredentials({ ...credentials, username: e.target.value })} /></span></label>
          <label>Jelszó<span className="input-with-icon"><Icon name="shield-lock" /><input required type="password" autoComplete="current-password" placeholder="Add meg a jelszavad" maxLength={128} value={credentials.password} onChange={e => setCredentials({ ...credentials, password: e.target.value })} /></span></label>
          <button className="button primary login-submit" disabled={busy}>{busy ? 'Bejelentkezés…' : 'Bejelentkezés'}<Icon name="arrow-right" /></button>
        </form>
      </section> : tab === 'home' ? <HomePage />
        : <>
        <div className="page-heading"><div><span className="eyebrow">Feltalálók gyűjteménye</span><h1>{definition.title}</h1><p className="muted">{collection === 'kutato' ? 'Ismerd meg a magyar felfedezések alkotóit.' : 'Fedezd fel a magyar feltalálók alkotásait.'}</p></div>{editable && <button className="button primary" disabled={busy || loading} onClick={() => openForm()}><Icon name="plus-lg" />{definition.addLabel}</button>}</div>
        <section className="stats-grid" aria-label="A gyűjtemény áttekintése">
          <article className="stat-card"><div className="stat-top"><span>Kutatók</span><span className="stat-icon"><Icon name="people" /></span></div><strong className="stat-value">{!dataLoaded ? '—' : data.kutato.length}</strong><p>Kutatók a gyűjteményben</p></article>
          <article className="stat-card"><div className="stat-top"><span>Találmányok</span><span className="stat-icon"><Icon name="lightbulb" /></span></div><strong className="stat-value">{!dataLoaded ? '—' : data.talalmany.length}</strong><p>Találmányok a gyűjteményben</p></article>
          <article className="stat-card featured"><div className="stat-top"><span>Kapcsolatok</span><span className="stat-icon"><Icon name="diagram-3" /></span></div><strong className="stat-value">{!dataLoaded ? '—' : data.kapcsol.length}</strong><p>Kutatók és találmányok kapcsolatai</p></article>
        </section>

        {editable && form && <section className="panel" aria-labelledby="record-form-title"><div className="section-heading"><span className="section-icon"><Icon name={editing ? 'pencil-square' : 'plus-lg'} /></span><div><h2 id="record-form-title">{editing ? definition.editLabel : definition.addLabel}</h2><p className="muted">Add meg az adatokat, és jelöld ki a kapcsolódó rekordokat.</p></div></div>
          <form className="record-form" onSubmit={save}>
            <label>Azonosító ({definition.key})<input required type="number" min="1" step="1" disabled={editing || busy} value={form[definition.key]} onChange={e => setForm({ ...form, [definition.key]: e.target.value })} /></label>
            <label>{collection === 'kutato' ? 'Név' : 'A találmány neve'}<input required autoFocus maxLength={300} value={form[definition.label]} onChange={e => setForm({ ...form, [definition.label]: e.target.value })} /></label>
            {collection === 'kutato' && <><label>Születési év<input required type="number" min="1" max={new Date().getFullYear()} value={form.szul} onChange={e => setForm({ ...form, szul: e.target.value })} /></label><label>Halálozási év (nem kötelező)<input type="number" min={form.szul || 1} max={new Date().getFullYear()} value={form.meghal} onChange={e => setForm({ ...form, meghal: e.target.value })} /></label></>}
            <fieldset className="connection-picker"><legend>Kapcsolódó {other.title.toLowerCase()}</legend><p className="hint">Jelöld ki a kapcsolódó rekordokat. Kapcsolatok nélkül is menthetsz.</p><div className="connection-options">{data[definition.other].map(item => <label key={item[other.key]} className="check-option"><input type="checkbox" checked={form.connections.includes(item[other.key])} onChange={e => setForm({ ...form, connections: e.target.checked ? [...form.connections, item[other.key]] : form.connections.filter(code => code !== item[other.key]) })} /><span>{item[other.label]} <small>#{item[other.key]}</small></span></label>)}{!data[definition.other].length && <p className="hint">Kapcsolat létrehozásához előbb vegyél fel egy rekordot a másik gyűjteménybe.</p>}</div></fieldset>
            <div className="form-actions"><button type="button" className="button secondary" disabled={busy} onClick={() => setForm(null)}>Mégse</button><button className="button primary" disabled={busy || loading}>{busy ? 'Mentés…' : 'Adatok és kapcsolatok mentése'}</button></div>
          </form>
        </section>}
        <section className="catalog-section" aria-label={definition.title} aria-busy={loading}>
          <div className="list-heading"><div><h2>{definition.listLabel} <span className="count">{dataLoaded ? data[collection].length : '—'}</span></h2><p className="muted">{editable ? 'Böngészd, szerkeszd és kapcsold össze a rekordokat.' : 'Ismerd meg a rekordokat és kapcsolataikat.'}</p></div><button className="button secondary" disabled={loading || busy} onClick={() => { setError(''); refresh(); }}><Icon name="arrow-clockwise" />Frissítés</button></div>
          <label className="search input-with-icon"><span className="sr-only">Keresés a rekordok között</span><Icon name="search" /><input type="search" placeholder={(collection === 'kutato' ? 'Kutató keresése…' : 'Találmány keresése…')} value={search} onChange={e => setSearch(e.target.value)} /></label>
          {loading ? <p role="status" className="empty">A gyűjtemény betöltése…</p> : !records.length ? <p className="empty">{search ? 'Nincs találat.' : 'Még nincsenek rekordok.'}</p> : <ul className="record-grid">{records.map(item => {
            const codes = data.kapcsol.filter(link => link[definition.key] === item[definition.key]).map(link => link[other.key]);
            const linked = data[definition.other].filter(record => codes.includes(record[other.key]));
            return <li key={item[definition.key]} className="record-card"><div className="record-card-top"><span className="record-icon"><Icon name={collection === 'kutato' ? 'person' : 'lightbulb'} /></span><span className="record-code">#{item[definition.key]}</span></div><h3>{item[definition.label]}</h3>{collection === 'kutato' && <p className="muted">{item.szul} – {item.meghal ?? '—'}</p>}<h4><Icon name="link-45deg" />{other.title}<span className="link-count">{linked.length}</span></h4>{linked.length ? <ul className="linked-list">{linked.map(record => <li key={record[other.key]}>{record[other.label]}</li>)}</ul> : <p className="hint">Nincs rögzített kapcsolat.</p>}{editable && <div className="row-actions"><button className="button secondary" disabled={busy} onClick={() => openForm(item)}><Icon name="pencil" />Szerkesztés</button><button className="text-button delete-button" disabled={busy} onClick={() => { setError(''); setNotice(''); setDeleting(item); setForm(null); }}><Icon name="trash3" />Törlés</button></div>}</li>;
          })}</ul>}
        </section>
      </>}
      {tab !== 'login' && (editable && deleting && definition ? <FeedbackDialog
        title="Törlés megerősítése" kind="danger" busy={busy} onConfirm={remove}
        onClose={() => { setDeleting(null); setError(''); }}
      >
        <p>Biztosan törlöd a következő rekordot és minden kapcsolatát: <strong>{deleting[definition.label]}</strong>?</p>
        <p>A hozzá kapcsolódó rekordok megmaradnak. A törlés nem vonható vissza.</p>
        {error && <p className="alert error" role="alert">{error}</p>}
      </FeedbackDialog> : (error || notice) && <FeedbackDialog
        title={error ? 'A művelet nem sikerült' : 'Sikeres művelet'} kind={error ? 'danger' : 'success'} busy={busy}
        onClose={() => { setError(''); setNotice(''); }}
      >
        {notice && <p>{notice}</p>}
        {error && <p role="alert">{error}</p>}
      </FeedbackDialog>)}
  </AppShell>;
}
