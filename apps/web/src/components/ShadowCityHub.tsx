import { ArrowUpRight, Building2, Eye, Fingerprint, MapPinned, ShieldAlert, Users } from 'lucide-react';

type Props = { onNavigate: (screen: 'lobby' | 'rating' | 'night' | 'detective') => void };

const districts = [
  { number: '01', name: 'Downtown', subtitle: 'Shahar markazi', detail: 'Ochiq xonalar va jonli uchrashuvlar', icon: Building2, action: 'lobby' as const, tone: 'city' },
  { number: '02', name: 'Underground', subtitle: 'Yashirin klub', detail: 'Maxfiy o‘yinlar va strategik uchrashuvlar', icon: Eye, action: 'lobby' as const, tone: 'underground' },
  { number: '03', name: 'Investigation Bureau', subtitle: 'Tergov markazi', detail: 'O‘yin voqealari va tahlil markazi', icon: ShieldAlert, action: 'detective' as const, tone: 'bureau' },
  { number: '04', name: 'City Hall', subtitle: 'Shahar kengashi', detail: 'O‘yinchilar reytingi va obro‘', icon: Fingerprint, action: 'rating' as const, tone: 'hall' },
];

export default function ShadowCityHub({ onNavigate }: Props) {
  return <section className="shadow-city-hub" aria-labelledby="shadow-city-title">
    <div className="shadow-city-heading">
      <div><span className="home-section-kicker">CITY ACCESS / 04 DISTRICTS</span><h2 id="shadow-city-title">Shahar ichiga <em>qadam qo‘y.</em></h2></div>
      <p>Har bir hududning o‘z vazifasi bor. Shadow City — menyular to‘plami emas, o‘yinchi qaytib keladigan yagona makon.</p>
    </div>
    <div className="shadow-city-grid">
      {districts.map(({ number, name, subtitle, detail, icon: Icon, action, tone }) => <button className={`shadow-district shadow-district-${tone}`} key={number} onClick={() => onNavigate(action)}>
        <span className="shadow-district-number">{number} / DISTRICT</span>
        <span className="shadow-district-icon"><Icon/></span>
        <span className="shadow-district-copy"><small>{subtitle}</small><strong>{name}</strong><span>{detail}</span></span>
        <span className="shadow-district-enter"><ArrowUpRight/></span>
      </button>)}
    </div>
    <div className="shadow-city-bottom">
      <div className="shadow-city-status"><i/><span>CITY NETWORK</span><b>EXPLORATION OPEN</b></div>
      <div className="shadow-city-rule"><Users/><span>6–20 o‘yinchi</span><i/><MapPinned/><span>4 ta hudud</span></div>
    </div>
  </section>;
}
