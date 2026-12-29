import { useState } from 'react';
import { ArrowRight, Shield, Users, Mic2, Trophy, Menu, X, Swords, Lock, Zap } from 'lucide-react';

type View = 'home' | 'rooms';
const API = import.meta.env.VITE_API_URL;
type Room = { id:string; title:string; visibility:string; status:string; playerCount:number; maxPlayers:number };

export default function App() {
  const [view,setView] = useState<View>('home');
  const [mobileMenu,setMobileMenu] = useState(false);
  const [rooms,setRooms] = useState<Room[]>([]);
  const [loading,setLoading] = useState(false);
  const [notice,setNotice] = useState('');
  async function openRooms() {
    setView('rooms'); setMobileMenu(false); setNotice('');
    if (!API) { setNotice('O‘yin serveri hali ulanmagan. Saytning dizayn va sahifalari tayyor.'); return; }
    setLoading(true);
    try { const response=await fetch(API+'/api/v1/rooms'); if(!response.ok) throw new Error('Xonalarni yuklab bo‘lmadi'); setRooms(await response.json()); }
    catch { setNotice('Server bilan aloqa yo‘q. Keyinroq qayta urinib ko‘ring.'); }
    finally { setLoading(false); }
  }
  function goHome(){setView('home');setMobileMenu(false);window.scrollTo({top:0,behavior:'smooth'});}
  return <main className="site">
    <header className="topbar">
      <button className="brand" onClick={goHome} aria-label="Mafia Platform bosh sahifa"><span className="brand-mark">M</span><span>MAFIA<span className="brand-light"> PLATFORM</span></span></button>
      <nav className={mobileMenu?'nav-links open':'nav-links'}>
        <button onClick={goHome}>Bosh sahifa</button><a href="#features" onClick={()=>setMobileMenu(false)}>Imkoniyatlar</a><a href="#how" onClick={()=>setMobileMenu(false)}>Qanday o‘ynaladi</a>
        <button className="nav-cta" onClick={()=>void openRooms()}>O‘yinga kirish <ArrowRight size={16}/></button>
      </nav>
      <button className="menu-toggle" onClick={()=>setMobileMenu(!mobileMenu)} aria-label="Menyuni ochish">{mobileMenu?<X/>:<Menu/>}</button>
    </header>

    {view==='home' ? <>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span className="live-dot"/> ONLAYN MAFIA JAMOASI</div>
          <h1>Haqiqatni top.<br/><em>Yolg‘onni fosh et.</em></h1>
          <p className="hero-text">Do‘stlaring bilan birga o‘yna, rollarni sir saqla va kimga ishonishni o‘zing hal qil.</p>
          <div className="hero-actions"><button className="button-primary" onClick={()=>void openRooms()}><Swords size={18}/> O‘yinni boshlash <ArrowRight size={17}/></button><a className="button-quiet" href="#how">Qanday o‘ynaladi <ArrowRight size={16}/></a></div>
          <div className="hero-meta"><span><Users size={15}/> 6–20 o‘yinchi</span><span><Shield size={15}/> Maxfiy rollar</span><span><Zap size={15}/> Strategiya</span></div>
        </div>
        <div className="hero-art" aria-label="Mafia Platform o‘yin kartasi">
          <div className="orbit orbit-one"/><div className="orbit orbit-two"/>
          <div className="game-card">
            <div className="card-top"><span>MAFIA NIGHT</span><span className="card-status"><i/> LIVE GAME</span></div>
            <div className="card-emblem"><span>♠</span></div>
            <div className="card-title">ISHONCH —<br/><b>ENG KATTA QUROL.</b></div>
            <div className="card-bottom"><span>ROOM #001</span><span>06 / 20 PLAYERS</span></div>
          </div>
          <div className="floating-tag tag-top"><span className="tag-icon">♟</span><span><b>Maxfiy rol</b><small>Faqat sizga ko‘rinadi</small></span></div>
          <div className="floating-tag tag-bottom"><span className="tag-icon red">☾</span><span><b>Tun boshlandi</b><small>Harakat qilish vaqti</small></span></div>
        </div>
      </section>

      <section className="trust-strip"><span>STRATEGIYA</span><i/><span>PSIXOLOGIYA</span><i/><span>JAMOA</span><i/><span>RAQOBAT</span></section>

      <section className="section" id="features">
        <div className="section-heading"><div><div className="eyebrow">PLATFORM IMKONIYATLARI</div><h2>O‘yin bundan <em>kattaroq.</em></h2></div><p>Oddiy xona emas — o‘yin, do‘stlar va raqobat bir joyda.</p></div>
        <div className="feature-grid">
          <article className="feature-card"><div className="feature-icon"><Users/></div><h3>Jamoaviy o‘yin</h3><p>6 dan 20 nafargacha o‘yinchi bilan bitta xonada uchrashing.</p><span>01 / MULTIPLAYER</span></article>
          <article className="feature-card"><div className="feature-icon"><Shield/></div><h3>Maxfiy rollar</h3><p>Mafiya, doktor, detektiv va boshqa rollar bilan strategiya tuzing.</p><span>02 / ROLES</span></article>
          <article className="feature-card"><div className="feature-icon"><Trophy/></div><h3>Reyting va yutuqlar</h3><p>G‘alabalaringizni jamlang va eng kuchli o‘yinchilar qatoriga chiqing.</p><span>03 / RANKING</span></article>
          <article className="feature-card"><div className="feature-icon"><Mic2/></div><h3>Ovozli muloqot</h3><p>Jamoa bilan gaplashing va muhokamada o‘z fikringizni himoya qiling.</p><span>04 / VOICE</span></article>
        </div>
      </section>

      <section className="characters-section" id="characters">
        <div className="section-heading"><div><div className="eyebrow">O‘YIN QAHRAMONLARI</div><h2>Har birining <em>o‘z siri bor.</em></h2></div><p>Rollarni tanib ol. Ammo kimning kimligini hech qachon oldindan bilmaysan.</p></div>
        <div className="character-grid">
          <article className="character-card character-mafia"><div className="character-art"><div className="character-halo"/><div className="character-body"/><div className="character-head"><i className="character-hat"/><i className="character-face"/><i className="character-mask"/></div><span className="character-mark">♠</span></div><div className="character-info"><span>01 / QORONG‘U TOMON</span><h3>Mafiya</h3><p>Tunda yashirin harakat qiladi.</p></div></article>
          <article className="character-card character-detective"><div className="character-art"><div className="character-halo"/><div className="character-body"/><div className="character-head"><i className="character-hat"/><i className="character-face"/><i className="character-mask"/></div><span className="character-mark">⌕</span></div><div className="character-info"><span>02 / IZQUVAR</span><h3>Detektiv</h3><p>Shubhali o‘yinchilarni tekshiradi.</p></div></article>
          <article className="character-card character-doctor"><div className="character-art"><div className="character-halo"/><div className="character-body"/><div className="character-head"><i className="character-hat"/><i className="character-face"/><i className="character-mask"/></div><span className="character-mark">＋</span></div><div className="character-info"><span>03 / HIMOYA</span><h3>Doktor</h3><p>Bir o‘yinchini xavfdan saqlaydi.</p></div></article>
          <article className="character-card character-citizen"><div className="character-art"><div className="character-halo"/><div className="character-body"/><div className="character-head"><i className="character-hat"/><i className="character-face"/><i className="character-mask"/></div><span className="character-mark">✦</span></div><div className="character-info"><span>04 / SHAHAR</span><h3>Fuqaro</h3><p>Muhokama va ovoz bilan haqiqatni izlaydi.</p></div></article>
        </div>
      </section>

      <section className="how-section" id="how"><div className="how-copy"><div className="eyebrow">O‘YIN QOIDASI</div><h2>Bir tun.<br/><em>Ming gumon.</em></h2><p>Har bir o‘yinchi maxfiy rol oladi. Tun payti maxsus rollar harakat qiladi, kunduz esa hamma muhokama qilib, ovoz beradi.</p><button className="button-primary" onClick={()=>void openRooms()}>Xonalarni ko‘rish <ArrowRight size={17}/></button></div><div className="steps"><div className="step"><b>01</b><div><h3>Xonaga qo‘shil</h3><p>Do‘stlaring bilan xona tanla yoki yangisini yarat.</p></div></div><div className="step"><b>02</b><div><h3>Rolingni sir saqla</h3><p>Har bir rolning o‘z vazifasi va maxsus harakati bor.</p></div></div><div className="step"><b>03</b><div><h3>Ovoz ber va g‘alaba qil</h3><p>Shubhalan, tahlil qil va jamoangni g‘alabaga olib bor.</p></div></div></div></section>

      <section className="final-cta"><div><div className="eyebrow">SENING NAVBATING</div><h2>Kimga <em>ishonasan?</em></h2><p>O‘yin boshlanishiga bir qadam qoldi.</p></div><button className="button-primary" onClick={()=>void openRooms()}>O‘yinga qo‘shilish <ArrowRight size={17}/></button></section>
    </> : <section className="rooms-page"><button className="back-link" onClick={goHome}>← Bosh sahifaga</button><div className="eyebrow">MAFIA PLATFORM / LOBBY</div><h1>O‘yin <em>xonalari</em></h1><p className="rooms-intro">Ochiq xonalarni tanlang va o‘yinga qo‘shiling.</p>{notice&&<div className="notice">{notice}</div>}{loading&&<div className="empty-state">Xonalar yuklanmoqda...</div>}{!loading&&rooms.length===0&&<div className="empty-state"><Lock size={26}/><b>Hozircha ochiq xonalar ko‘rinmayapti</b><span>O‘yin serveri ulangach, faol xonalar shu yerda chiqadi.</span></div>}{rooms.map(room=><article className="room-card" key={room.id}><div><span className="room-label">{room.visibility==='PUBLIC'?'OCHIQ XONA':'YOPIQ XONA'}</span><h3>{room.title}</h3><p>{room.playerCount} / {room.maxPlayers} o‘yinchi · {room.status==='WAITING'?'Kutmoqda':'O‘yin davom etmoqda'}</p></div><button disabled={room.status!=='WAITING'} onClick={()=>setNotice('Xonaga kirish avtorizatsiya integratsiyasidan keyin yoqiladi.')}>Kirish <ArrowRight size={15}/></button></article>)}</section>}

    <footer className="footer"><button className="brand" onClick={goHome}><span className="brand-mark">M</span><span>MAFIA<span className="brand-light"> PLATFORM</span></span></button><span>STRATEGIYA · ISHONCH · PSIXOLOGIYA</span><small>© 2026 MAFIA PLATFORM</small></footer>
  </main>;
}
