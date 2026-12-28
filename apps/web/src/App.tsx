import { useState } from 'react';
import { Users, Trophy, Crown, Plus, Swords } from 'lucide-react';

type Tab = 'home' | 'rooms' | 'profile';
export default function App() {
  const [tab, setTab] = useState<Tab>('home');
  return <main className="shell">
    <header><div className="logo">M</div><div><small>MAFIA PLATFORM</small><b>O‘yinni boshlang</b></div><div className="avatar">DR</div></header>
    <section className="hero"><small>STRATEGIYA · ISHONCH · PSIXOLOGIYA</small><h1>Kimga<br/><em>ishonasiz?</em></h1><p>Do‘stlaringiz bilan o‘ynang yoki yangi raqiblar toping.</p><button className="primary" onClick={() => setTab('rooms')}><Swords size={18}/> O‘yinga qo‘shilish</button></section>
    <section className="stats"><div><b>—</b><span>O‘yinlar</span></div><div><b>—</b><span>G‘alabalar</span></div><div><b>—</b><span>Reyting</span></div></section>
    {tab === 'home' && <section><h2>Tezkor kirish</h2><div className="grid"><button onClick={() => setTab('rooms')}><Users/><b>Ochiq xonalar</b><span>O‘yinchilarni toping</span></button><button onClick={() => setTab('rooms')}><Plus/><b>Xona yaratish</b><span>Do‘stlaringizni taklif qiling</span></button><button onClick={() => setTab('profile')}><Trophy/><b>Reyting</b><span>Kuchli o‘yinchilar</span></button><button className="pro"><Crown/><b>PRO imkoniyatlar</b><span>Yangi darajani oching</span></button></div></section>}
    {tab === 'rooms' && <section className="empty"><h2>O‘yin xonalari</h2><b>Hozircha demo</b><p>Xona yaratish va unga qo‘shilish keyingi bosqichda API bilan ulanadi.</p></section>}
    {tab === 'profile' && <section className="empty"><h2>Profil</h2><b>Telegram profilingiz</b><p>Telegram orqali kirish keyingi bosqichda ulanadi.</p></section>}
    <nav><button className={tab==='home'?'selected':''} onClick={()=>setTab('home')}>Bosh sahifa</button><button className={tab==='rooms'?'selected':''} onClick={()=>setTab('rooms')}>Xonalar</button><button className={tab==='profile'?'selected':''} onClick={()=>setTab('profile')}>Profil</button></nav>
    <footer>MAFIA PLATFORM <span>V0.1.0 · DEMO</span></footer>
  </main>;
}
