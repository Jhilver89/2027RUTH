import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

// CAMBIA SOLO ESTA FECHA cuando quieras modificar el desbloqueo.
// Formato: YYYY-MM-DDTHH:mm:ss-05:00 (hora de Perú).
const UNLOCK_AT = '2026-12-31T18:00:00-05:00';
// Para desbloquear el 4 de enero de 2027 al mediodía, usa:
// const UNLOCK_AT = '2027-01-04T12:00:00-05:00';

function getRemaining() {
  const ms = Math.max(0, new Date(UNLOCK_AT).getTime() - Date.now());
  return { days: Math.floor(ms / 86400000), hours: Math.floor(ms / 3600000) % 24,
    minutes: Math.floor(ms / 60000) % 60, seconds: Math.floor(ms / 1000) % 60, ready: ms === 0 };
}

export default function App() {
  const [remaining, setRemaining] = useState(getRemaining);
  const [letterOpen, setLetterOpen] = useState(false);
  const [musicOn, setMusicOn] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setInterval(() => setRemaining(getRemaining()), 1000);
    return () => clearInterval(timer);
  }, []);

  return <main className="page">
    <div className="glow glow-one"/><div className="glow glow-two"/>
    <div className="stars" aria-hidden="true">✦　·　✧　　 ·　✦　　♡　　✧　·　✦</div>
    <header className="top"><span className="tiny-heart">♥</span><span>UN NUEVO AÑO, UNA NUEVA HISTORIA</span><span className="tiny-heart">♥</span></header>

    {!remaining.ready ? <section className="waiting">
      <div className="orb">♡</div>
      <p className="eyebrow">UNA SORPRESA ESTÁ POR LLEGAR</p>
      <h1>Ruth, algo bonito<br/><em>te está esperando...</em></h1>
      <p className="sub">He preparado este pequeño rincón para ti.<br/>Vuelve cuando llegue el momento.</p>
      <div className="countdown">{[[remaining.days,'DÍAS'],[remaining.hours,'HORAS'],[remaining.minutes,'MIN'],[remaining.seconds,'SEG']].map(([n,l])=><div className="time" key={l}><strong>{String(n).padStart(2,'0')}</strong><span>{l}</span></div>)}</div>
      <p className="date-note">Se abrirá el 31 de diciembre a las 6:00 p. m. · Hora de Perú</p>
    </section> : <section className="unlocked">
      <div className="sparkle">✧　♡　✧</div>
      <p className="eyebrow">PARA LA PERSONA QUE HACE ESPECIAL MI VIDA</p>
      <h1>¡Feliz Año Nuevo,<br/><em>Ruth!</em></h1>
      <p className="sub">Mi deseo para este 2027 es seguir creando recuerdos contigo.</p>
      <div className="fireworks" aria-hidden="true"><span>✷</span><span>✧</span><span>✷</span><span>✦</span><span>✧</span></div>
      <button className="primary" onClick={() => setLetterOpen(true)}>Abrir tu carta <span>♡</span></button>
      <div className="memory"><span>01</span><div><b>Un año nuevo, nosotros</b><small>Que nunca nos falten motivos para sonreír.</small></div></div>
      <div className="memory"><span>02</span><div><b>Mis deseos para ti</b><small>Salud, tranquilidad, alegría y muchos sueños cumplidos.</small></div></div>
      <p className="signature">Con cariño, para ti. <span>♥</span></p>
      {letterOpen && <div className="overlay" role="dialog" aria-modal="true" aria-label="Carta para Ruth" onClick={() => setLetterOpen(false)}>
        <article className="letter" onClick={e => e.stopPropagation()}>
          <button className="close" onClick={() => setLetterOpen(false)} aria-label="Cerrar">×</button>
          <div className="letter-heart">♡</div><p className="eyebrow">UNA CARTA PARA TI</p>
          <h2>Querida Ruth</h2>
          <p>Quiero que este nuevo año nos encuentre con ilusión, paciencia y muchas ganas de seguir compartiendo momentos. Gracias por formar parte de mi vida y por hacer que los días tengan algo especial.</p>
          <p>Deseo que el 2027 te regale razones para sonreír, metas cumplidas y tranquilidad. Y ojalá podamos llenar este año de recuerdos bonitos, de esos que se quedan para siempre.</p>
          <p className="love">Feliz 2027. Te quiero. ♥</p>
          <button className="secondary" onClick={() => { setLetterOpen(false); navigate('/universo'); }}>Descubrir nuestro universo ✨</button>
        </article>
      </div>}
    </section>}
    <footer>HECHO CON CARIÑO <span>♥</span> PARA RUTH · 2027</footer>
  </main>;
}
