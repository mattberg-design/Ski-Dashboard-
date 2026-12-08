import React, { useEffect, useMemo, useState } from 'react'
import { Activity, ArrowDown, ArrowUp, Cloud, CloudDrizzle, CloudFog, CloudRain, CloudSnow, CloudSun, Gauge, MapPin, Mountain, Search, Snowflake, Sun, Thermometer, Wind } from 'lucide-react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

// Names are transcribed from the resort piste-map listing. Individual piste
// lengths, endpoints, gradients and live opening states are not published here.
const pistes = [
  { name: 'L’Almet', sector: 'Le Maroly' }, { name: 'L’Aiglon', sector: 'Chinaillon' },
  { name: 'L’Abondance', sector: 'Chinaillon' }, { name: 'L’Azalée', sector: 'Chinaillon' },
  { name: 'La Côte', sector: 'Chinaillon' }, { name: 'La Combe de la Tolar', sector: 'Le Maroly' },
  { name: 'La Duche', sector: 'La Duche' }, { name: 'La Freeride', sector: 'Mont Lachat' },
  { name: 'La Glisse en Cœur', sector: 'Chinaillon' }, { name: 'La Noire de Lachat', sector: 'Mont Lachat' },
  { name: 'La Noire des Pylônes', sector: 'Mont Lachat' }, { name: 'La Piste des Dames', sector: 'Le Maroly' },
  { name: 'La Piste du Lac', sector: 'Chinaillon' }, { name: 'La Pitchoune', sector: 'Chinaillon' },
  { name: 'La Sapinière', sector: 'Chinaillon' }, { name: 'La Serpentine', sector: 'Chinaillon' },
  { name: 'Le Bois Joli', sector: 'Chinaillon' }, { name: 'Le Fenil', sector: 'Chinaillon' },
  { name: 'Le Gypaète', sector: 'Le Maroly' }, { name: 'Le Tétras', sector: 'Chinaillon' },
  { name: 'Les Airelles', sector: 'Le Maroly' }, { name: 'Les Annes', sector: 'Le Maroly' },
  { name: 'Les Chanterelles', sector: 'Chinaillon' }, { name: 'Les Chardons Blancs', sector: 'Le Maroly' },
  { name: 'Les Eglantines', sector: 'Chinaillon' }, { name: 'Les Envers', sector: 'Le Maroly' },
  { name: 'Les Fougères', sector: 'Chinaillon' }, { name: 'Les Gentianes', sector: 'Le Maroly' },
  { name: 'Les Lanches Bas', sector: 'Le Maroly' }, { name: 'Les Lanches Haut', sector: 'Le Maroly' },
  { name: 'Les Languieres', sector: 'Le Maroly' }, { name: 'Les Myrtilles', sector: 'Chinaillon' },
  { name: 'Les Primevères', sector: 'Chinaillon' }, { name: 'Les Rhodos', sector: 'Chinaillon' },
  { name: 'Les Tarines', sector: 'Le Maroly' }, { name: 'Les Violettes', sector: 'Chinaillon' },
  { name: 'Col de Chatillon', sector: 'Le Maroly' }, { name: 'Col des Annes', sector: 'Le Maroly' },
  { name: 'Couloir de la Sonnerie', sector: 'Mont Lachat' }, { name: 'Perc-neige', sector: 'Chinaillon' },
  { name: 'Piste 2000', sector: 'Mont Lachat' },
]

const conditions = {
  0: ['Clear sky', Sun], 1: ['Mainly clear', CloudSun], 2: ['Partly cloudy', CloudSun], 3: ['Overcast', Cloud],
  45: ['Fog', CloudFog], 48: ['Rime fog', CloudFog], 51: ['Light drizzle', CloudDrizzle], 53: ['Drizzle', CloudDrizzle],
  55: ['Heavy drizzle', CloudDrizzle], 61: ['Light rain', CloudRain], 63: ['Rain', CloudRain], 65: ['Heavy rain', CloudRain],
  71: ['Light snow', CloudSnow], 73: ['Snow', CloudSnow], 75: ['Heavy snow', CloudSnow], 77: ['Snow grains', CloudSnow],
  80: ['Rain showers', CloudRain], 81: ['Rain showers', CloudRain], 82: ['Heavy showers', CloudRain], 85: ['Snow showers', CloudSnow],
  86: ['Heavy snow showers', CloudSnow], 95: ['Thunderstorm', CloudRain], 96: ['Thunderstorm with hail', CloudRain], 99: ['Thunderstorm with hail', CloudRain],
}
const mapUrl = 'https://en.legrandbornand.com/stay/documentation-and-maps/'

function formatDate(date, options) {
  return new Date(`${date}T12:00:00`).toLocaleDateString('en-GB', options)
}

export default function App() {
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(pistes[0])
  const [forecast, setForecast] = useState(null)
  const [weatherError, setWeatherError] = useState(false)
  const [days, setDays] = useState(16)

  useEffect(() => {
    const params = new URLSearchParams({
      latitude: '45.905', longitude: '6.425', elevation: '2100',
      current: 'temperature_2m,apparent_temperature,wind_speed_10m,snowfall,weather_code',
      hourly: 'temperature_2m,snowfall',
      daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,snowfall_sum,wind_speed_10m_max',
      temperature_unit: 'celsius', wind_speed_unit: 'kmh', timezone: 'Europe/Paris', forecast_days: '16',
    })
    fetch(`https://api.open-meteo.com/v1/forecast?${params}`)
      .then(response => response.ok ? response.json() : Promise.reject(new Error('Forecast request failed')))
      .then(setForecast)
      .catch(() => setWeatherError(true))
  }, [])

  const filtered = useMemo(() => pistes.filter(p => p.name.toLocaleLowerCase().includes(query.toLocaleLowerCase())), [query])
  const hourly = forecast?.hourly?.time?.slice(0, 48).map((time, i) => ({
    time: time.slice(11, 16), temperature: forecast.hourly.temperature_2m[i],
  })) ?? []
  const actualDays = forecast?.daily?.time?.map((date, i) => ({
    date, code: forecast.daily.weather_code[i], max: forecast.daily.temperature_2m_max[i],
    min: forecast.daily.temperature_2m_min[i], snow: forecast.daily.snowfall_sum[i],
    wind: forecast.daily.wind_speed_10m_max[i],
  })) ?? []
  const current = forecast?.current
  const currentCondition = conditions[current?.weather_code] ?? ['Mountain conditions', CloudSnow]
  const CurrentIcon = currentCondition[1]
  const visibleDays = days === 7 ? actualDays.slice(0, 7) : actualDays

  return (
    <main>
      <header className="topbar">
        <a className="brand" href="#overview" aria-label="Le Grand Bornand dashboard home"><Mountain size={24}/><span><b>GRAND BORNAND</b><small>ALPINE SKI AREA</small></span></a>
        <nav aria-label="Main navigation"><a className="active" href="#overview">Overview</a><a href="#pistes">Pistes</a><a href="#weather">Weather</a></nav>
        <a className="live-link" href={mapUrl} target="_blank" rel="noreferrer"><span/> RESORT MAP <ArrowUpRightIcon /></a>
      </header>

      <section className="hero" id="overview">
        <div className="hero-copy"><span className="eyebrow"><MapPin size={14}/> HAUTE-SAVOIE, FRANCE · 45.905° N, 6.425° E</span><h1>Le Grand Bornand</h1><p>Alpine conditions, piste guide & mountain forecast</p></div>
        <div className="hero-facts"><div><Snowflake/><b>90 <small>km</small></b><span>ski area</span></div><div><Activity/><b>1,000–2,100 <small>m</small></b><span>resort altitude range</span></div><div><Mountain/><b>47 <small>runs*</small></b><span>published resort total</span></div></div>
      </section>

      <section className="overview-grid" aria-label="Current mountain conditions">
        <article className="panel conditions-panel"><div className="panel-heading"><div><span className="eyebrow">AT THE SUMMIT</span><h2>Mountain conditions</h2></div><span className={`live-badge ${current ? 'is-live' : ''}`}><i/>{current ? 'LIVE' : 'CONNECTING'}</span></div>
          <div className="current-weather"><CurrentIcon size={34}/><strong>{current?.temperature_2m != null ? `${Math.round(current.temperature_2m)}°` : '—°'}</strong><div><b>{currentCondition[0]}</b><span>Forecast point · 2,100 m elevation</span></div></div>
          <div className="weather-metrics"><div><Thermometer/><span>Feels like</span><b>{current?.apparent_temperature != null ? `${Math.round(current.apparent_temperature)}°C` : '—'}</b></div><div><Wind/><span>Wind speed</span><b>{current?.wind_speed_10m != null ? `${Math.round(current.wind_speed_10m)} km/h` : '—'}</b></div><div><Snowflake/><span>Snowfall now</span><b>{current?.snowfall != null ? `${current.snowfall} cm` : '—'}</b></div></div>
        </article>
        <article className="panel chart-panel"><div className="panel-heading"><div><span className="eyebrow">NEXT 48 HOURS</span><h2>Temperature trend</h2></div><span className="chart-unit">°C · summit forecast</span></div>
          {hourly.length ? <div className="chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={hourly} margin={{top:8,right:8,left:-20,bottom:0}}><defs><linearGradient id="temperatureFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#6b8f89" stopOpacity={.25}/><stop offset="100%" stopColor="#6b8f89" stopOpacity={0}/></linearGradient></defs><CartesianGrid stroke="#edf0ec" vertical={false}/><XAxis dataKey="time" tickLine={false} axisLine={false} interval={7} fontSize={10}/><YAxis tickLine={false} axisLine={false} fontSize={10}/><Tooltip formatter={v=>[`${v}°C`, 'Temperature']}/><Area type="monotone" dataKey="temperature" stroke="#6b8f89" strokeWidth={2} fill="url(#temperatureFill)"/></AreaChart></ResponsiveContainer></div> : <div className="chart-empty">{weatherError ? 'Weather data is temporarily unavailable.' : 'Loading forecast…'}</div>}
        </article>
      </section>

      <section className="pistes-section" id="pistes">
        <div className="section-heading"><div><span className="eyebrow">EXPLORE THE DOMAIN</span><h2>Piste directory</h2><p>{pistes.length} named pistes in the map reference · individual technical stats are not publicly listed</p></div><a className="outline-button" href={mapUrl} target="_blank" rel="noreferrer">Open official resort maps <ArrowUpRightIcon/></a></div>
        <div className="data-notice"><i>i</i><span><b>About piste data</b> The resort publishes piste names and an area map, but not verified per-piste length, start/end elevation, or gradient. We leave those fields unfilled rather than show invented precision. Use the official map for run difficulty and current lift/piste status.</span></div>
        <div className="piste-toolbar"><label className="search-box"><Search size={16}/><input aria-label="Search pistes" placeholder="Search piste or sector" value={query} onChange={event=>setQuery(event.target.value)}/></label><span>{filtered.length} pistes listed</span></div>
        <div className="piste-table-wrap"><table><thead><tr><th>Piste name</th><th>Sector</th><th>Difficulty</th><th>Length</th><th>Elevation</th><th>Gradient</th></tr></thead><tbody>
          {filtered.map(p => <tr key={p.name} className={selected.name === p.name ? 'active-row' : ''} onClick={() => setSelected(p)}><td><span className="piste-dot"/><b>{p.name}</b></td><td>{p.sector}</td><td><span className="not-listed">Check official map</span></td><td>Not published</td><td>Not published</td><td>Not published</td></tr>)}
          {!filtered.length && <tr><td className="no-results" colSpan="6">No piste matches “{query}”. Try another name or sector.</td></tr>}
        </tbody></table></div>
        <div className="selected-piste"><div className="selected-icon"><Mountain/></div><div className="selected-copy"><span className="eyebrow">SELECTED PISTE · {selected.sector.toUpperCase()}</span><h3>{selected.name}</h3><p>Refer to the official resort piste map for its difficulty rating, mapped route and current operating information.</p></div><div className="selected-metrics"><div><ArrowUp/><span>Top / bottom</span><b>Not published</b></div><div><Gauge/><span>Avg. / max gradient</span><b>Not published</b></div><div><Activity/><span>Route length</span><b>Not published</b></div></div></div>
      </section>

      <section className="weather-section" id="weather"><div className="section-heading"><div><span className="eyebrow">MOUNTAIN FORECAST</span><h2>Weather outlook</h2><p>Daily weather forecast · model confidence decreases further ahead</p></div><div className="range-switch" aria-label="Forecast range">{[7,16,30].map(n=><button key={n} className={days===n?'chosen':''} onClick={()=>setDays(n)}>{n} days</button>)}</div></div>
        <div className="forecast-explainer">{days === 30 ? <><b>About the 30-day view:</b> Open-Meteo daily forecasts are available up to 16 days. Days 17–30 are shown as beyond the reliable daily forecast range—not fabricated as a day-by-day weather prediction.</> : <>Live daily forecast from Open-Meteo for the summit elevation. {weatherError && 'Live data could not be loaded; please try again later.'}</>}</div>
        {weatherError && <button className="retry-button" onClick={()=>{setWeatherError(false);setForecast(null);window.location.reload()}}>Retry live forecast</button>}
        <div className="forecast-grid">{visibleDays.map(day=>{const [label, Icon] = conditions[day.code] ?? ['Mountain conditions', Cloud];return <article className="forecast-day" key={day.date}><span className="day-name">{formatDate(day.date,{weekday:'short'})}</span><small>{formatDate(day.date,{day:'numeric',month:'short'})}</small><Icon/><b className="day-temps">{Math.round(day.max)}° <i>{Math.round(day.min)}°</i></b><span className="day-condition">{label}</span><small className="day-extra">{day.snow > 0 ? `${day.snow.toFixed(1)} cm snow` : `Wind ${Math.round(day.wind)} km/h`}</small></article>})}
          {days === 30 && Array.from({length:Math.max(0,30-actualDays.length)},(_,i)=><article className="forecast-day beyond" key={`beyond-${i}`}><span className="day-name">Day {actualDays.length+i+1}</span><small>Long range</small><Cloud/><b className="day-temps">—</b><span className="day-condition">Daily forecast unavailable</span><small className="day-extra">Beyond 16-day range</small></article>)}
          {!forecast && Array.from({length:days===7?7:16},(_,i)=><article className="forecast-day loading" key={`loading-${i}`}><span className="day-name">{weatherError?'Unavailable':'Loading'}</span><small>—</small><CloudSnow/><b className="day-temps">—°</b><span className="day-condition">{weatherError?'Try again soon':'Forecast'}</span></article>)}
        </div>
        <p className="weather-credit">Weather source: <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo</a> · Forecast point: 45.905° N, 6.425° E · 2,100 m elevation · Not a substitute for official mountain safety bulletins.</p>
      </section>
      <footer><span>Le Grand Bornand · Alpine ski dashboard</span><span>*Resort-wide totals vary by source and season. Verify operational details with the resort.</span></footer>
    </main>
  )
}

function ArrowUpRightIcon() {
  return <svg aria-hidden="true" width="13" height="13" viewBox="0 0 16 16" fill="none"><path d="M4 12 12 4M5 4h7v7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
}
