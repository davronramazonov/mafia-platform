import { useState } from 'react';
import MafiaCharacter3D, { type CharacterRole } from './MafiaCharacter3D';
const roles: { id: CharacterRole; name: string; description: string }[] = [
 { id:'don',name:'Don',description:'Oila boshlig‘i — yoshi katta, salobatli va sovuqqon.' },
 { id:'mafia',name:'Mafiya',description:'Qora kostyumdagi yashirin jinoiy guruh a’zosi.' },
 { id:'doctor',name:'Doktor',description:'Oq xalatli shifokor — tunda bir kishini saqlab qoladi.' },
 { id:'detective',name:'Izquvar',description:'Trench-coat kiygan kuzatuvchi va tergovchi.' },
 { id:'sheriff',name:'Mirshab',description:'Politsiya formasidagi tartib himoyachisi.' },
 { id:'bully',name:'Bezori',description:'Qora kiyimli, qo‘pol ko‘rinishdagi ko‘cha odami.' },
 { id:'citizen',name:'Tinch aholi',description:'Shahar hayotidagi oddiy fuqaro.' },
];
export default function RoleCharacterGallery(){
 const [active,setActive]=useState<CharacterRole>('don');
 const selected=roles.find(r=>r.id===active)??roles[0];
 return <section className="role-gallery">
  <div className="role-gallery-heading"><span className="home-section-kicker">THE PEOPLE OF THE CITY</span><h2>Har bir rolning <em>o‘z qiyofasi.</em></h2><p>Personajni tanlang va uning 3D ko‘rinishini tomosha qiling.</p></div>
  <div className="role-gallery-tabs">{roles.map(role=><button key={role.id} type="button" className={active===role.id?'active':''} onClick={()=>setActive(role.id)}>{role.name}</button>)}</div>
  <div className="role-gallery-stage"><div className="role-gallery-model"><MafiaCharacter3D key={active} role={active}/></div><div className="role-gallery-copy"><span>CHARACTER PROFILE</span><h3>{selected.name}</h3><p>{selected.description}</p><small>3D CHARACTER PREVIEW · ASSET SOURCE PENDING VERIFICATION</small></div></div>
 </section>;
}
