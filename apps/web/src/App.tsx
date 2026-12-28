import { useEffect, useState } from 'react';
import { Users, Trophy, Crown, Plus, Swords, RefreshCw } from 'lucide-react';

const API=import.meta.env.VITE_API_URL??'http://localhost:3000';
type Room={id:string;title:string;visibility:string;status:string;playerCount:number;maxPlayers:number;hostId:string};
type Tab='home'|'rooms'|'profile'|'leaderboard'|'pro';
export default function App(){
 const [tab,setTab]=useState<Tab>('home');const [rooms,setRooms]=useState<Room[]>([]);const [message,setMessage]=useState('');const [busy,setBusy]=useState(false);const [gameId,setGameId]=useState('');const [game,setGame]=useState<any>(null);const [wallet,setWallet]=useState(100);
 const userId='u_demo';
 async function loadRooms(){try{const r=await fetch(API+'/api/v1/rooms');if(r.ok)setRooms(await r.json());}catch{setMessage('API ulanmagan. Backendni ishga tushiring.');}}
 async function loadProfile(){try{const r=await fetch(API+'/api/v1/profile/'+userId);if(r.ok){const d=await r.json();setWallet(d.wallet);}}catch{}}
 useEffect(()=>{void loadRooms();void loadProfile();},[]);
 async function act(path:string,body?:any){setBusy(true);setMessage('');try{const r=await fetch(API+path,{method:body?'POST':'GET',headers:{'content-type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});const d=await r.json();if(!r.ok)throw new Error(d.message??d.error??'Xatolik');return d;}catch(e){setMessage(e instanceof Error?e.message:'Server xatosi');return null;}finally{setBusy(false);}}
 async function createRoom(){const title=window.prompt('Xona nomi','Mening Mafia xonam');if(!title)return;const d=await act('/api/v1/rooms',{title,visibility:'PUBLIC',maxPlayers:10,userId});if(d){setMessage('Xona yaratildi');await loadRooms();setTab('rooms');}}
 async function joinRoom(room:Room){const d=await act('/api/v1/rooms/'+room.id+'/join',{userId});if(d){setMessage('Xonaga qo‘shildingiz');await loadRooms();}}
 async function startGame(room:Room){const d=await act('/api/v1/rooms/'+room.id+'/start',{userId});if(d){setGameId(d.id);setGame(d);setTab('game' as Tab);}}
 async function refreshGame(){if(!gameId)return;const d=await act('/api/v1/games/'+gameId);if(d)setGame(d);}
 const nav=(next:Tab,label:string)=><button className={tab===next?'selected':''} onClick={()=>setTab(next)}>{label}</button>;
 return <main className="shell">
 <header><div className="logo">M</div><div><small>MAFIA PLATFORM</small><b>O‘yinni boshlang</b></div><div className="avatar">DR</div></header>
 <section className="hero"><small>STRATEGIYA · ISHONCH · PSIXOLOGIYA</small><h1>Kimga<br/><em>ishonasiz?</em></h1><p>Do‘stlaringiz bilan o‘ynang yoki yangi raqiblar toping.</p><button className="primary" onClick={()=>setTab('rooms')}><Swords size={18}/> O‘yinga qo‘shilish</button></section>
 <section className="stats"><div><b>{rooms.length}</b><span>Xonalar</span></div><div><b>{wallet}</b><span>Tangalar</span></div><div><b>PRO</b><span>Tarif</span></div></section>
 {message&&<div className="notice">{message}</div>}
 {tab==='home'&&<section><h2>Tezkor kirish</h2><div className="grid"><button onClick={()=>setTab('rooms')}><Users/><b>Ochiq xonalar</b><span>O‘yinchilarni toping</span></button><button onClick={()=>void createRoom()}><Plus/><b>Xona yaratish</b><span>Yangi o‘yin oching</span></button><button onClick={()=>setTab('leaderboard')}><Trophy/><b>Reyting</b><span>Kuchli o‘yinchilar</span></button><button className="pro" onClick={()=>setTab('pro')}><Crown/><b>PRO imkoniyatlar</b><span>Tarif va imkoniyatlar</span></button></div></section>}
 {tab==='rooms'&&<section><div className="sectionhead"><h2>O‘yin xonalari</h2><button onClick={()=>void loadRooms()}><RefreshCw size={15}/> Yangilash</button><button onClick={()=>void createRoom()}><Plus size={15}/> Xona</button></div>{rooms.length===0?<div className="empty">Hozircha xona yo‘q. Birinchi xonani yarating.</div>:rooms.map(r=><div className="room" key={r.id}><div><b>{r.title}</b><small>{r.visibility} · {r.playerCount}/{r.maxPlayers} · {r.status}</small></div><div className="roomactions"><button onClick={()=>void joinRoom(r)}>Kirish</button>{r.hostId===userId&&r.status==='WAITING'&&<button className="primary small" onClick={()=>void startGame(r)}>Boshlash</button>}</div></div>)}</section>}
 {tab==='game'&&<section><h2>O‘yin maydoni</h2>{game?.winner?<div className="empty">G‘olib: {game.winner}</div>:<><p>Bosqich: {game?.phase??'NIGHT'} · Kun: {game?.day??1}</p><button onClick={()=>void refreshGame()}>Holatni yangilash</button><div className="roomlist">{game?.players?.map((p:any)=><div className="room" key={p.userId}><b>{p.name??p.userId}</b><span>{p.alive?'Tirik':'Chiqarilgan'} {p.role?'· '+p.role:''}</span></div>)}</div></>}<p className="muted">Demo: o‘yinni boshlash uchun kamida 6 o‘yinchi kerak. Harakatlar API orqali tekshiriladi.</p></section>}
 {tab==='profile'&&<section className="empty"><h2>Profil</h2><b>Demo Player</b><p>Telegram autentifikatsiyasi keyingi bosqichda ulanadi.</p><p>Tangalar: {wallet}</p></section>}
 {tab==='leaderboard'&&<section className="empty"><h2>Reyting</h2><p>Reyting API mavjud. Natijalar o‘yin statistikasi to‘liq yozilgach hisoblanadi.</p></section>}
 {tab==='pro'&&<section className="empty"><h2>PRO imkoniyatlar</h2><p>Yopiq xonalar, maxsus rollar va turnirlar admin sozlamasiga qarab PRO bo‘lishi mumkin.</p><p>Demo to‘lov tizimi ulanmagan.</p></section>}
 <nav>{nav('home','Bosh sahifa')}{nav('rooms','Xonalar')}{nav('profile','Profil')}{nav('leaderboard','Reyting')}</nav><footer>MAFIA PLATFORM <span>V0.1.0 · DEMO</span></footer>
 </main>;
}
