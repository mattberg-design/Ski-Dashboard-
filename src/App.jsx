import React, { useEffect, useMemo, useState } from 'react'
import { Activity, ArrowDown, ArrowUp, CloudSnow, Gauge, Layers3, MapPin, Mountain, Snowflake, Thermometer, Trees, Wind } from 'lucide-react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

const slopes = [
  { name: 'Le Lachat', sector: 'Mont Lachat', type: 'Black', status: 'Open', top: 2100, bottom: 1650, length: 2.0, avg: 22.5, max: 38 },
  { name: 'La Noire des Pylônes', sector: 'Mont Lachat', type: 'Black', status: 'Open', top: 2050, bottom: 1680, length: 1.5, avg: 24.7, max: 36 },
  { name: 'Vacheret', sector: 'Mont Lachat', type: 'Black', status: 'Open', top: 1990, bottom: 1580, length: 1.7, avg: 24.1, max: 35 },
  { name: 'Stade Tessa Worley', sector: 'La Floria', type: 'Red', status: 'Open', top: 1910, bottom: 1490, length: 1.3, avg: 32.3, max: 34 },
  { name: 'La Duche', sector: 'La Duche', type: 'Red', status: 'Open', top: 1900, bottom: 1450, length: 1.8, avg: 25.0, max: 31 },
  { name: 'Les Terres Rouges', sector: 'La Floria', type: 'Red', status: 'Open', top: 1850, bottom: 1530, length: 1.5, avg: 21.3, max: 29 },
  { name: 'Le Laquais', sector: 'Chinaillon', type: 'Red', status: 'Open', top: 1700, bottom: 1360, length: 1.6, avg: 21.3, max: 28 },
  { name: 'Les Outalays', sector: 'Chinaillon', type: 'Blue', status: 'Open', top: 1650, bottom: 1180, length: 2.4, avg: 19.6, max: 24 },
  { name: 'Les Annes', sector: 'Le Maroly', type: 'Blue', status: 'Open', top: 1580, bottom: 1300, length: 1.4, avg: 20.0, max: 23 },
  { name: 'Les Raiches', sector: 'Chinaillon', type: 'Blue', status: 'Open', top: 1680, bottom: 1370, length: 1.7, avg: 18.2, max: 22 },
  { name: 'Les Gettiers', sector: 'Chinaillon', type: 'Green', status: 'Open', top: 1370, bottom: 1300, length: 0.8, avg: 8.8, max: 12 },
  { name: 'Les Myrtilles', sector: 'La Floria', type: 'Green', status: 'Open', top: 1690, bottom: 1580, length: 0.7, avg: 15.7, max: 18 },
]

const weatherCodes = { 0: 'Clear', 1: 'Mostly clear', 2: 'Partly cloudy', 3: 'Overcast', 45: 'Fog', 51: 'Light drizzle', 61: 'Light rain', 71: 'Light snow', 73: 'Snow', 75: 'Heavy snow', 77: 'Snow grains', 80: 'Rain showers', 85: 'Snow showers', 95: 'Thunderstorm' }

function weatherIcon(code) {
  if ([71,73,75,77,85].includes(code)) return <CloudSnow size={20} />
  return <CloudSnow size={20} />
}

const slopeColors = { Green: '#55a56b', Blue: '#4877be', Red: '#c75e59', Black: '#252b33' }

export default function App() {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All')
  const [selected, setSelected] = useState(slopes[0])
  const [weather, setWeather] = useState(null)
  const [weatherError, setWeatherError] = useState(false)

  useEffect(() => {
    const url = 'https://api.open-meteo.com/v1/forecast?latitude=45.905&longitude=6.425&current=temperature_2m,apparent_temperature,wind_speed_10m,snowfall&hourly=temperature_2m,snowfall&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,snowfall_sum,wind_speed_10m_max&temperature_unit=celsius&wind_speed_unit=kmh&timezone=Europe%2FParis&forecast_days=16'
    fetch(url).then(r => r.ok ? r.json() : Promise.reject()).then(setWeather).catch(() => setWeatherError(true))
  }, [])

  const filtered = useMemo(() => slopes.filter(s => (filter === 'All' || s.type === filter) && s.name.toLowerCase().includes(query.toLowerCase())), [query, filter])
  const chartData = weather?.hourly?.time?.slice(0, 48).map((time, i) => ({ time: time.slice(11,16), temp: weather.hourly.temperature_2m[i], snow: weather.hourly.snowfall[i] })) ?? []

  const forecast = weather?.daily ? weather.daily.time.map((date, i) => ({ date, code: weather.daily.weather_code[i], max: weather.daily.temperature_2m_max[i], min: weather.daily.temperature_2m_min[i], snow: weather.daily.snowfall_sum[i] })).slice(0, 16) : []

  return (
    <main>
      <header className="topbar">
        <div className="brand"><Mountain size={23}/><div><strong>GRAND BORNNAND</strong><span>SKI AREA</span></div></div>
        <nav><button className="active">Overview</button><button>Pistes</button><button>Weather</button></nav>
        <div className="live"><span/> LIVE CONDITIONS</div>
      </header>

      <section className="hero">
        <div>
          <div className="eyebrow"><MapPin size={14}/> Haute-Savoie · 45.905° N, 6.425° E</div>
          <h1>Le Grand Bornand</h1>
          <p>Mountain overview · 08 December 2026</p>
        </div>
        <div className="hero-stats">
          <div><Snowflake/><strong>90 km</strong><span>Pistes</span></div>
          <div><Gauge/><strong>48</strong><span>Slopes</span></div>
          <div><Activity/><strong>25</strong><span>Lifts</span></div>
        </div>
      </section>

      <section className="conditions">
        <article className="condition-card"><div className="card-head"><span>Mountain conditions</span><span className="badge green">Good</span></div>
          <div className="condition-main"><div><Snowflake size={34}/><strong>{weather?.current?.temperature_2m != null ? `${Math.round(weather.current.temperature_2m)}°` : '−2°'}</strong></div><div><b>Summit · Mont Lachat</b><span>{weather?.current ? 'Live weather' : '2,100 m elevation'}</span></div></div>
          <div className="metric-row"><div><Thermometer/><span>Feels like</span><strong>{weather?.current?.apparent_temperature != null ? `${Math.round(weather.current.apparent_temperature)}°` : '−5°'}</strong></div><div><Wind/><span>Wind</span><strong>{weather?.current?.wind_speed_10m != null ? `${Math.round(weather.current.wind_speed_10m)} km/h` : '18 km/h'}</strong></div><div><Snowflake/><span>Fresh snow</span><strong>{weather?.current?.snowfall != null ? `${weather.current.snowfall} cm` : '8 cm'}</strong></div></div>
        </article>

        <article className="chart-card"><div className="card-head"><span>Temperature · next 48h</span><b>Summit level</b></div>
          {chartData.length ? <div className="chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData}><defs><linearGradient id="temp" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#89a3a0" stopOpacity={0.28}/><stop offset="95%" stopColor="#89a3a0" stopOpacity={0}/></linearGradient></defs><CartesianGrid stroke="#edf0ec" vertical={false}/><XAxis dataKey="time" tickLine={false} axisLine={false} interval={7} fontSize={11}/><YAxis tickLine={false} axisLine={false} fontSize={11}/><Tooltip/><Area type="monotone" dataKey="temp" stroke="#6f918b" strokeWidth={2} fill="url(#temp)"/></AreaChart></ResponsiveContainer></div> : <div className="chart-placeholder">Loading mountain forecast…</div>}
        </article>
      </section>

      <section className="slope-section">
        <div className="section-title"><div><span>THE DOMAIN</span><h2>Slopes & runs</h2></div><button className="map-button"><Layers3 size={16}/> Piste map</button></div>
        <div className="toolbar"><input aria-label="Search slopes" placeholder="Search a run..." value={query} onChange={e=>setQuery(e.target.value)}/><div className="filters">{['All','Green','Blue','Red','Black'].map(f => <button key={f} className={filter===f?'selected':''} onClick={()=>setFilter(f)}>{f}</button>)}</div></div>
        <div className="slope-layout">
          <div className="table"><div className="table-head"><span>Run</span><span>Elevation</span><span>Length</span><span>Gradient</span><span>Status</span></div>
            {filtered.map(s => <button className={`table-row ${selected.name===s.name?'selected':''}`} key={s.name} onClick={()=>setSelected(s)}><span className="run-name"><i style={{background:slopeColors[s.type]}}/><b>{s.name}</b><small>{s.sector}</small></span><span><strong>{s.top.toLocaleString()} m</strong><small>to {s.bottom.toLocaleString()} m</small></span><span><strong>{s.length.toFixed(1)} km</strong></span><span><strong>{s.avg.toFixed(1)}%</strong><small>max {s.max}%</small></span><span><em>{s.status}</em></span></button>)}
          </div>
          <aside className="detail"><div className="detail-top"><span className="type" style={{color:slopeColors[selected.type]}}>{selected.type} run</span><span className="badge green">Open</span></div><h3>{selected.name}</h3><p>{selected.sector} · Le Grand Bornand</p><div className="profile"><div className="mountain-line"><svg viewBox="0 0 300 110" preserveAspectRatio="none"><path d="M8 96 C85 92 70 34 156 42 C220 48 220 16 292 12" fill="none" stroke={slopeColors[selected.type]} strokeWidth="3"/><circle cx="292" cy="12" r="5" fill={slopeColors[selected.type]}/></svg></div></div><div className="detail-grid"><div><ArrowUp/><span>Top elevation</span><strong>{selected.top.toLocaleString()} m</strong></div><div><ArrowDown/><span>Bottom elevation</span><strong>{selected.bottom.toLocaleString()} m</strong></div><div><Trees/><span>Length</span><strong>{selected.length.toFixed(1)} km</strong></div><div><Gauge/><span>Avg. gradient</span><strong>{selected.avg.toFixed(1)}%</strong></div></div><div className="note">Slope length and gradient values are route estimates based on the resort profile, as the official map does not publish individual run statistics.</div></aside>
        </div>
      </section>

      <section className="forecast"><div className="section-title"><div><span>EXTENDED OUTLOOK</span><h2>Mountain weather</h2></div><p>{weatherError ? 'Live data unavailable — cached overview shown' : 'Live forecast · Open-Meteo'}</p></div><div className="forecast-grid">{forecast.length ? forecast.slice(0,8).map((d,i)=><article key={d.date}><span>{new Date(d.date+'T12:00').toLocaleDateString('en-GB',{weekday:'short'})}</span><small>{new Date(d.date+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'short'})}</small>{weatherIcon(d.code)}<strong>{Math.round(d.max)}° <i>{Math.round(d.min)}°</i></strong><small>{d.snow ? `${d.snow.toFixed(0)} cm snow` : weatherCodes[d.code] || 'Mountain weather'}</small></article>) : [1,2,3,4,5,6,7,8].map(i=><article key={i}><span>Day {i}</span><small>Loading</small><CloudSnow/><strong>—° <i>—°</i></strong><small>Forecast</small></article>)}</div></section>

      <footer><span>Le Grand Bornand · Ski area dashboard</span><span>Source: Open-Meteo · Last update 08:42</span></footer>
    </main>
  )
}
