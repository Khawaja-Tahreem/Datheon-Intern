"use strict";
const SkyPulse = (() => {
  const defaultCity = {name:"Islamabad", admin1:"Islamabad", country:"Pakistan", latitude:33.7215, longitude:73.0433};
  const numeric = n => typeof n === "number" && Number.isFinite(n);
  const validCity = c => c && typeof c.name === "string" && numeric(c.latitude) && numeric(c.longitude);
  const weather = (code, day = true) => {
    if (code === 0) return [day ? "Clear sky" : "Clear night", day ? "☀️" : "🌙", "clear"];
    if (code === 1 || code === 2) return [code === 1 ? "Mainly clear" : "Partly cloudy", day ? "🌤️" : "☁️", "partly"];
    if (code === 3) return ["Overcast", "☁️", "cloudy"];
    if ([45,48].includes(code)) return ["Fog", "🌫️", "fog"];
    if ([51,53,55,56,57].includes(code)) return ["Drizzle", "🌦️", "rain"];
    if ([61,63,65,66,67,80,81,82].includes(code)) return ["Rain", "🌧️", "rain"];
    if ([71,73,75,77,85,86].includes(code)) return ["Snow", "❄️", "snowy"];
    if ([95,96,99].includes(code)) return ["Thunderstorms", "⛈️", "storm"];
    return ["Conditions unavailable", "☁️", "cloudy"];
  };
  const url = (base, params) => base + "?" + new URLSearchParams(params);
  const searchURL = name => url("https://geocoding-api.open-meteo.com/v1/search", {name, count:8, language:"en", format:"json"});
  const forecastURL = city => url("https://api.open-meteo.com/v1/forecast", {
    latitude:city.latitude, longitude:city.longitude,
    current:"temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m",
    hourly:"temperature_2m,weather_code,precipitation_probability,is_day",
    daily:"weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset",
    timezone:"auto", forecast_days:6, temperature_unit:"celsius", wind_speed_unit:"kmh", precipitation_unit:"mm"
  });
  const temp = (n,u) => numeric(n) ? Math.round(u==="F" ? n*9/5+32 : n) + "°" : "—";
  const formatNumber = (n,suffix, decimals=0) => numeric(n) ? Number(n.toFixed(decimals)) + suffix : "—";
  const clock = s => typeof s === "string" && s.includes("T") ? s.split("T")[1].slice(0,5) : "—";
  const dayLabel = (s, long=false) => {
    const d = new Date(String(s).slice(0,10)+"T12:00:00Z");
    return Number.isNaN(+d) ? "—" : new Intl.DateTimeFormat("en",{timeZone:"UTC", weekday:long?"long":"short", ...(long?{month:"long",day:"numeric"}:{})}).format(d);
  };
  const direction = n => numeric(n) ? ["N","NE","E","SE","S","SW","W","NW"][Math.round(((n%360+360)%360)/45)%8] : "—";
  const region = c => [...new Set([c.admin1,c.country].filter(x=>x && x!==c.name))].join(", ");
  const dailyRows = d => (d.time || []).slice(0,5).map((date,i)=>({date, code:d.weather_code?.[i], low:d.temperature_2m_min?.[i], high:d.temperature_2m_max?.[i]}));
  const hourlyRows = (h,time) => (h.time || []).map((date,i)=>({date,code:h.weather_code?.[i],temperature:h.temperature_2m?.[i],rain:h.precipitation_probability?.[i],day:h.is_day?.[i]})).filter(x=>x.date>=time).slice(0,12);
  async function getJSON(url, signal, fetcher=fetch) {
    const response = await fetcher(url,{signal});
    if (!response.ok) throw Error("Weather service returned HTTP "+response.status);
    const data = await response.json();
    if (data.error) throw Error(data.reason || "Weather service error");
    return data;
  }
  async function searchCities(name,signal,fetcher) {
    const data = await getJSON(searchURL(name),signal,fetcher);
    return (data.results || []).filter(validCity);
  }
  async function getForecast(city,signal,fetcher) {
    const data = await getJSON(forecastURL(city),signal,fetcher);
    if (!data.current || !numeric(data.current.temperature_2m) || typeof data.current.time !== "string" || !data.daily?.time?.length || !data.hourly?.time?.length) throw Error("Incomplete weather response");
    return data;
  }
  return {defaultCity,numeric,validCity,weather,searchURL,forecastURL,temp,formatNumber,clock,dayLabel,direction,region,dailyRows,hourlyRows,searchCities,getForecast};
})();
if (typeof module !== "undefined" && module.exports) module.exports = SkyPulse;
if (typeof document !== "undefined") {
  const $ = id => document.getElementById(id);
  const W = SkyPulse;
  const storage = {
    read(key,fallback) { try { return JSON.parse(localStorage.getItem("skypulse-"+key)) ?? fallback; } catch { return fallback; } },
    write(key,v) { try { localStorage.setItem("skypulse-"+key,JSON.stringify(v)); } catch {} }
  };
  let unit=storage.read("unit","C")==="F"?"F":"C", theme=storage.read("theme","light")==="dark"?"dark":"light";
  let city = storage.read("city",W.defaultCity), data=null, active=null, retryAction=null;
  if (!W.validCity(city)) city=W.defaultCity;
  function set(id, value) { $(id).textContent=value; }
  const el=(tag,cls,content)=>{const e=document.createElement(tag); if(cls)e.className=cls;if(content!==undefined)e.textContent=content;return e;};
  function notice(type,message,canRetry=false) {
    $("status").className="notice "+type;
    set("status-text",message);
    $("retry").hidden=!canRetry;
    $("empty").hidden=type!=="error" || !!data;
    $("refresh").setAttribute("aria-busy",String(type==="loading"));
  }
  function applySettings() {
    $("celsius").setAttribute("aria-pressed",String(unit==="C"));
    $("fahrenheit").setAttribute("aria-pressed",String(unit==="F"));
    document.documentElement.dataset.theme=theme;
    $("theme").setAttribute("aria-pressed",String(theme==="dark"));
    $("theme").setAttribute("title",theme==="dark"?"Switch to light mode":"Switch to dark mode");
    set("theme-symbol",theme==="dark"?"☀":"☾");
  }
  function render() {
    if(!data)return;
    const c=data.current, d=data.daily, [condition,icon,scene]=W.weather(c.weather_code,c.is_day!==0);
    const today=d.time.findIndex(v=>v===c.time.slice(0,10));
    const i=today<0?0:today, t=n=>W.temp(n,unit), f=W.formatNumber;
    $("weather-content").hidden=false; $("empty").hidden=true;
    $("current-card").className="current-card "+scene+(c.is_day===0?" night":"");
    set("city-name",city.name); set("city-region",W.region(city)||"Selected location"); set("local-date",W.dayLabel(c.time,true));
    set("current-temp",t(c.temperature_2m)+(unit==="C"?"C":"F"));
    set("condition-icon",icon);set("condition-text",condition);set("feels","Feels like "+t(c.apparent_temperature));
    set("high",t(d.temperature_2m_max?.[i]));set("low",t(d.temperature_2m_min?.[i]));
    set("data-time","Weather data time · "+W.clock(c.time)+" "+(data.timezone_abbreviation||"local"));
    set("daylight-label",c.is_day===0?"Nighttime":"Daytime");
    set("humidity",f(c.relative_humidity_2m,"%"));set("wind",f(W.numeric(c.wind_speed_10m)&&unit==="F"?c.wind_speed_10m/1.609344:c.wind_speed_10m,unit==="F"?" mph":" km/h",1));
    set("wind-direction",W.direction(c.wind_direction_10m));set("pressure",f(c.pressure_msl," hPa"));
    set("cloud",f(c.cloud_cover,"%"));set("precip",f(c.precipitation," mm",1));set("sun-times",W.clock(d.sunrise?.[i])+" / "+W.clock(d.sunset?.[i]));
    const daily=W.dailyRows(d), values=daily.flatMap(x=>[x.low,x.high]).filter(W.numeric);
    const lo=values.length?Math.min(...values):0, hi=values.length?Math.max(...values):1, span=Math.max(hi-lo,1);
    $("daily-list").replaceChildren(...daily.map((x,i)=>{
      const row=el("div","daily-row"), [desc,symbol]=W.weather(x.code), bar=el("div","daily-bar"), fill=el("i");
      if(W.numeric(x.low)&&W.numeric(x.high)){fill.style.left=(x.low-lo)/span*100+"%";fill.style.width=Math.max((x.high-x.low)/span*100,2)+"%"; bar.append(fill);}
      row.append(el("strong","daily-label",i===0?"Today":W.dayLabel(x.date)),el("span","daily-icon",symbol),el("span","daily-condition",desc),el("span","low-temp",t(x.low)),bar,el("strong","high-temp",t(x.high)));return row;
    }));
    const hours=W.hourlyRows(data.hourly,c.time), temps=hours.map(x=>x.temperature).filter(W.numeric), min=temps.length?Math.min(...temps):0,max=temps.length?Math.max(...temps):1;
    $("hourly-list").replaceChildren(...hours.map(x=>{
      const row=el("div","hour"), clock=W.clock(x.date), day=x.day!==0, [desc,symbol]=W.weather(x.code,day);
      const glyph=el("span","hour-icon",symbol);glyph.title=desc; const wrap=el("div","bar-wrap"), bar=el("div","hour-bar");
      bar.style.height=(W.numeric(x.temperature)?18+82*(x.temperature-min)/Math.max(1,max-min):0)+"%";wrap.append(bar);
      row.append(el("span","hour-label",clock),glyph,el("strong","",t(x.temperature)),wrap,el("small","",f(x.rain,"%")));return row;
    }));
  }
  function operation(message,task,retry) {
    if(active) {active.controller.abort();clearTimeout(active.timer);}
    const context={controller:new AbortController(),timedOut:false};
    active=context;
    context.timer=setTimeout(()=>{context.timedOut=true;context.controller.abort();},20000);
    retryAction=retry;
    notice("loading",message);
    Promise.resolve().then(()=>task(context)).catch(error=>{
      if(active!==context)return;
      const reason=context.timedOut?"Request timed out.":error.message==="NO_CITY"?"City not found. Try another spelling or a nearby city.":"Unable to fetch weather. Check your connection and try again.";
      notice("error",reason+(data?" Showing last loaded weather for "+city.name+".":""),error.message!=="NO_CITY");
    }).finally(()=>{clearTimeout(context.timer);if(active===context)active=null;});
  }
  async function load(location,context) {
    const result=await W.getForecast(location,context.controller.signal);
    if(active!==context)return;
    city=location;data=result;storage.write("city",city);
    render();notice("success","Weather data loaded · "+city.name);
  }
  function openCity(location) {
    $("results").hidden=true; $("city-input").value=location.name;
    operation("Fetching weather for "+location.name+"…",ctx=>load(location,ctx),()=>openCity(location));
  }
  function search(name) {
    name=name.trim();
    $("results").hidden=true;
    if(name.length<2){
      if(active){active.controller.abort();clearTimeout(active.timer);active=null;}
      notice("error","Enter at least two letters to search for a city.");return;
    }
    $("city-input").value=name;
    operation("Searching for "+name+"…",async ctx=>{
      const matches=await W.searchCities(name,ctx.controller.signal);
      if(active!==ctx)return;
      if(!matches.length)throw Error("NO_CITY");
      $("result-list").replaceChildren(...matches.map(location=>{
        const button=el("button","result-button");button.type="button";
        button.append(el("strong","",location.name),el("small","",W.region(location)||"Select this location"));
        button.addEventListener("click",()=>openCity(location));return button;
      }));
      $("results").hidden=matches.length<2;
      notice("loading","Fetching weather for "+matches[0].name+"…");
      await load(matches[0],ctx);
    },()=>search(name));
  }
  $("search-form").addEventListener("submit",event=>{event.preventDefault();search($("city-input").value);});
  document.querySelectorAll("[data-city]").forEach(button=>button.addEventListener("click",()=>search(button.dataset.city)));
  $("close-results").addEventListener("click",()=>$("results").hidden=true);
  document.addEventListener("click",event=>{if(!event.target.closest(".search-area"))$("results").hidden=true;});
  document.addEventListener("keydown",event=>{if(event.key==="Escape")$("results").hidden=true;});
  $("retry").addEventListener("click",()=>retryAction?.());$("refresh").addEventListener("click",()=>openCity(city));
  for(const [id,value] of [["celsius","C"],["fahrenheit","F"]])$(id).addEventListener("click",()=>{unit=value;storage.write("unit",unit);applySettings();render();});
  $("theme").addEventListener("click",()=>{theme=theme==="dark"?"light":"dark";storage.write("theme",theme);applySettings();});
  applySettings();openCity(city);
}
