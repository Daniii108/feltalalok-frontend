import React from 'react';
import Icon from './Icon';

export default function HomePage() {
  return <div className="home-page">
    <section className="home-welcome" aria-labelledby="home-title">
      <span className="home-mark"><Icon name="asterisk" /></span>
      <span className="eyebrow">Magyar találmányok és alkotóik</span>
      <h1 id="home-title">Üdvözlünk a Feltalálók oldalán!</h1>
      <p>Ismerd meg a magyar kutatókat, fedezd fel találmányaikat, és nézd meg, hogyan kapcsolódnak egymáshoz.</p>
    </section>
    <section className="home-topics" aria-label="A gyűjteményről">
      <article className="panel"><span className="section-icon"><Icon name="people" /></span><h2>Kutatók</h2><p>Ismerd meg a felfedezések alkotóit, életük fontosabb adatait és a hozzájuk kapcsolódó találmányokat.</p></article>
      <article className="panel"><span className="section-icon"><Icon name="lightbulb" /></span><h2>Találmányok</h2><p>Fedezd fel a magyar találmányokat és műszaki alkotásokat, valamint az azokhoz kapcsolódó kutatókat.</p></article>
      <article className="panel"><span className="section-icon"><Icon name="diagram-3" /></span><h2>Kapcsolatok</h2><p>Egy találmánynak több alkotója is lehet, és egy kutatóhoz több találmány is kapcsolódhat. Fedezd fel ezeket az összefüggéseket a gyűjteményben.</p></article>
    </section>
    <p className="home-guide"><Icon name="arrow-left" />A böngészéshez válaszd a Kutatók vagy a Találmányok menüpontot.</p>
  </div>;
}
