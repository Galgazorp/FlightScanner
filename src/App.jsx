import { useState } from "react";
import { Plane, MapPin, Calendar, DollarSign, TrendingDown, AlertCircle, CheckCircle, Clock, Search, Shield, Eye, EyeOff, ChevronDown, ChevronUp, Info, Zap, Globe, Bell, ExternalLink } from "lucide-react";
import "./App.css";

const getFlightUrl = (origin, dest, depart, ret) =>
  `https://www.google.com/travel/flights?q=flights+from+${origin}+to+${dest}+on+${depart}+return+${ret}`;

const AIRPORTS = {
  BDL: { name: "Hartford", alts: ["PVD","BOS","JFK"] },
  PVD: { name: "Providence", alts: ["BDL","BOS"] },
  BOS: { name: "Boston", alts: ["PVD","BDL"] },
  JFK: { name: "JFK", alts: ["EWR","LGA"] },
  EWR: { name: "Newark", alts: ["JFK","LGA"] },
  RSW: { name: "Fort Myers", alts: ["PGD","SRQ","TPA"] },
  PGD: { name: "Punta Gorda", alts: ["RSW","TPA"] },
  TPA: { name: "Tampa", alts: ["SRQ","RSW"] },
  MIA: { name: "Miami", alts: ["FLL"] },
  MCO: { name: "Orlando", alts: ["TPA"] },
  ATL: { name: "Atlanta", alts: [] },
  LAX: { name: "Los Angeles", alts: ["BUR"] },
  DEN: { name: "Denver", alts: [] },
  LAS: { name: "Las Vegas", alts: [] }
};

const genRoutes = (o, d) => {
  const b = 180 + Math.random() * 200;
  const r = [{ origin: o, destination: d, type: "direct", price: Math.round(b), airline: ["American","Delta","United","JetBlue","Southwest"][~~(Math.random()*5)], stops: Math.random()>0.6?0:1, duration: "3h 15m", savings: 0 }];
  (AIRPORTS[o]?.alts||[]).slice(0,3).forEach(a => {
    const p = b * (0.7 + Math.random()*0.4);
    r.push({ origin: a, destination: d, type: "alt-origin", price: Math.round(p), airline: "Southwest", stops: 1, duration: "3h 45m", savings: Math.round(b-p) });
  });
  (AIRPORTS[d]?.alts||[]).slice(0,3).forEach(a => {
    const p = b * (0.6 + Math.random()*0.4);
    r.push({ origin: o, destination: a, type: "alt-dest", price: Math.round(p), airline: "Allegiant", stops: 0, duration: "3h 30m", savings: Math.round(b-p) });
  });
  if(AIRPORTS[d]?.alts?.length) r.push({ origin: o, destination: AIRPORTS[d].alts[0], type: "hidden-city", price: Math.round(b*0.55), airline: "American", stops: 1, duration: "5h", savings: Math.round(b*0.45), note: "Via "+d });
  return r.sort((a,b)=>a.price-b.price);
};

const genHist = () => Array.from({length:31},(_,i)=>({ date: new Date(Date.now()-(30-i)*86400000).toLocaleDateString("en-US",{month:"short",day:"numeric"}), price: Math.round(280+Math.sin(i*0.3)*50+Math.random()*30) }));

export default function App() {
  const [origin, setOrigin] = useState("BDL");
  const [dest, setDest] = useState("RSW");
  const [depart, setDepart] = useState("2026-01-19");
  const [ret, setRet] = useState("2026-01-22");
  const [routes, setRoutes] = useState([]);
  const [hist, setHist] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [searched, setSearched] = useState(false);
  const [open, setOpen] = useState({ results:true, tracking:true, protocol:true, timeline:true, platforms:true });
  const [checks, setChecks] = useState({ incognito:false, vpn:false, cookies:false, timing:false, alerts:false, device:false });

  const search = () => { setRoutes(genRoutes(origin,dest)); setHist(genHist()); setSearched(true); };
  const toggle = s => setOpen(p=>({...p,[s]:!p[s]}));
  const addAlert = () => setAlerts(p=>[...p,{ id:Date.now(), origin, dest, target:routes[0]?.price*0.85||200 }]);
  const opts = Object.entries(AIRPORTS).map(([c,d])=>({ v:c, l:c+" - "+d.name }));

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <div className="logo"><Plane className="logo-icon"/><span>FlightPriceAnalyzer</span></div>
          <p className="tagline">Find hidden savings with smart route analysis</p>
        </div>
      </header>
      <main className="main">
        <section className="search-section">
          <div className="search-card">
            <h2><Search size={20}/> Flight Search</h2>
            <div className="search-form">
              <div className="form-row">
                <div className="form-group">
                  <label><MapPin size={16}/> Origin</label>
                  <select value={origin} onChange={e=>setOrigin(e.target.value)}>{opts.map(o=><option key={o.v} value={o.v}>{o.l}</option>)}</select>
                </div>
                <div className="form-group">
                  <label><MapPin size={16}/> Destination</label>
                  <select value={dest} onChange={e=>setDest(e.target.value)}>{opts.map(o=><option key={o.v} value={o.v}>{o.l}</option>)}</select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label><Calendar size={16}/> Depart</label>
                  <input type="date" value={depart} onChange={e=>setDepart(e.target.value)}/>
                </div>
                <div className="form-group">
                  <label><Calendar size={16}/> Return</label>
                  <input type="date" value={ret} onChange={e=>setRet(e.target.value)}/>
                </div>
              </div>
              <button className="search-btn" onClick={search}><Search size={18}/> Analyze Routes</button>
            </div>
          </div>
        </section>
        {searched && (<>
          <section className="results-section">
            <div className="section-header" onClick={()=>toggle("results")}><h2><DollarSign size={20}/> Route Analysis</h2>{open.results ? <ChevronUp/> : <ChevronDown/>}</div>
            {open.results && (<div className="section-content">
              <div className="results-summary">
                <div className="summary-stat"><span className="stat-value">{routes.length}</span><span className="stat-label">Routes</span></div>
                <div className="summary-stat best"><span className="stat-value">{routes[0]?.price||0}</span><span className="stat-label">Best</span></div>
                <div className="summary-stat"><span className="stat-value">{Math.max(0,...routes.map(r=>r.savings))}</span><span className="stat-label">Savings</span></div>
              </div>
              <div className="results-grid">{routes.map((r,i) => (<div key={i} className={"route-card " + r.type}>
                <div className="route-header">
                  <span className={"route-badge " + r.type}>{r.type==="direct"?"Primary":r.type==="alt-origin"?"Alt Depart":r.type==="alt-dest"?"Alt Arrive":"Hidden City"}</span>
                  {r.savings > 0 && <span className="savings-badge"><TrendingDown size={14}/> Save {r.savings}</span>}
                </div>
                <div className="route-details">
                  <div className="route-airports"><span className="airport-code">{r.origin}</span><Plane size={16} className="plane-icon"/><span className="airport-code">{r.destination}</span></div>
                  <div className="route-price"><span className="price">{r.price}</span><span className="price-label">round trip</span></div>
                </div>
                <div className="route-meta"><span><Plane size={14}/> {r.airline}</span><span><Clock size={14}/> {r.duration}</span><span>{r.stops ? r.stops + " stop" : "Nonstop"}</span></div>
                {r.note && <div className="route-note"><Info size={14}/> {r.note}</div>}
                {r.type === "hidden-city" && <div className="warning-box"><AlertCircle size={14}/><span>One-way only, no checked bags</span></div>}
                <a href={getFlightUrl(r.origin, r.destination, depart, ret)} target="_blank" rel="noopener noreferrer" className="view-prices-btn"><ExternalLink size={14}/> View Real Prices</a>
              </div>))}</div>
            </div>)}
          </section>
          <section className="tracking-section">
            <div className="section-header" onClick={()=>toggle("tracking")}><h2><TrendingDown size={20}/> Price Tracking</h2>{open.tracking ? <ChevronUp/> : <ChevronDown/>}</div>
            {open.tracking && (<div className="section-content"><div className="tracking-grid">
              <div className="price-chart-card"><h3>30-Day History</h3><div className="price-chart">{hist.map((p,i) => (<div key={i} className="chart-bar-container" title={p.date}><div className="chart-bar" style={{height: (p.price - 200) * 1.5 + "px"}}/></div>))}</div></div>
              <div className="alerts-card"><h3><Bell size={18}/> Alerts</h3><button className="add-alert-btn" onClick={addAlert}>+ New Alert</button><div className="alerts-list">{alerts.length === 0 ? <p className="no-alerts">No alerts</p> : alerts.map(a => (<div key={a.id} className="alert-item"><div className="alert-info"><strong>{a.origin} to {a.dest}</strong></div><button className="remove-alert" onClick={()=>setAlerts(p=>p.filter(x=>x.id!==a.id))}>x</button></div>))}</div></div>
            </div></div>)}
          </section>
          <section className="protocol-section">
            <div className="section-header" onClick={()=>toggle("protocol")}><h2><Shield size={20}/> Search Protocol</h2>{open.protocol ? <ChevronUp/> : <ChevronDown/>}</div>
            {open.protocol && (<div className="section-content">
              <div className="checklist">{[{k:"incognito",i:EyeOff,l:"Incognito",d:"Prevents tracking"},{k:"vpn",i:Shield,l:"VPN",d:"Neutral location"},{k:"cookies",i:Eye,l:"Clear Cookies",d:"Reset tracking"},{k:"timing",i:Clock,l:"Off-Peak",d:"Tue/Wed 1-4AM"},{k:"alerts",i:Bell,l:"Use Alerts",d:"Passive monitoring"},{k:"device",i:Zap,l:"Desktop",d:"Often cheaper"}].map(x => (<label key={x.k} className="checklist-item"><input type="checkbox" checked={checks[x.k]} onChange={e=>setChecks(p=>({...p,[x.k]:e.target.checked}))}/><div className="checklist-content"><x.i size={20}/><div><strong>{x.l}</strong><span>{x.d}</span></div></div>{checks[x.k] && <CheckCircle className="check-icon" size={20}/>}</label>))}</div>
              <div className="triggers-box"><h4><AlertCircle size={18}/> Price Triggers</h4><div className="triggers-grid"><div className="trigger"><span className="trigger-impact high">+15%</span><span>Repeated searches</span></div><div className="trigger"><span className="trigger-impact high">+20%</span><span>Peak hours</span></div><div className="trigger"><span className="trigger-impact extreme">+50%</span><span>Last 7 days</span></div></div></div>
            </div>)}
          </section>
          <section className="timeline-section">
            <div className="section-header" onClick={()=>toggle("timeline")}><h2><Calendar size={20}/> Booking Timeline</h2>{open.timeline ? <ChevronUp/> : <ChevronDown/>}</div>
            {open.timeline && (<div className="section-content"><div className="timeline">
              <div className="timeline-item optimal"><div className="timeline-marker"/><div className="timeline-content"><span className="timeline-window">21-28 Days</span><span className="timeline-label">SWEET SPOT</span></div></div>
              <div className="timeline-item good"><div className="timeline-marker"/><div className="timeline-content"><span className="timeline-window">14-21 Days</span><span className="timeline-label">GOOD</span></div></div>
              <div className="timeline-item warning"><div className="timeline-marker"/><div className="timeline-content"><span className="timeline-window">7-14 Days</span><span className="timeline-label">CAUTION</span></div></div>
              <div className="timeline-item danger"><div className="timeline-marker"/><div className="timeline-content"><span className="timeline-window">Under 7</span><span className="timeline-label">PREMIUM</span></div></div>
            </div></div>)}
          </section>
          <section className="platforms-section">
            <div className="section-header" onClick={()=>toggle("platforms")}><h2><Globe size={20}/> Where to Book</h2>{open.platforms ? <ChevronUp/> : <ChevronDown/>}</div>
            {open.platforms && (<div className="section-content"><div className="platforms-grid">
              <a href="https://google.com/flights" target="_blank" rel="noopener noreferrer" className="platform-card recommended"><span className="platform-name">Google Flights</span><span className="platform-tag">Research</span></a>
              <a href="https://skiplagged.com" target="_blank" rel="noopener noreferrer" className="platform-card"><span className="platform-name">Skiplagged</span><span className="platform-tag">Hidden City</span></a>
              <a href="https://southwest.com" target="_blank" rel="noopener noreferrer" className="platform-card"><span className="platform-name">Southwest</span><span className="platform-tag">2 Free Bags</span></a>
              <a href="https://allegiantair.com" target="_blank" rel="noopener noreferrer" className="platform-card"><span className="platform-name">Allegiant</span><span className="platform-tag">Budget</span></a>
              <a href="https://hopper.com" target="_blank" rel="noopener noreferrer" className="platform-card"><span className="platform-name">Hopper</span><span className="platform-tag">Predictions</span></a>
              <a href="https://kiwi.com" target="_blank" rel="noopener noreferrer" className="platform-card"><span className="platform-name">Kiwi</span><span className="platform-tag">Combos</span></a>
            </div></div>)}
          </section>
        </>)}
      </main>
      <footer className="footer"><p>Prices simulated. Verify on booking sites.</p></footer>
    </div>
  );
}
