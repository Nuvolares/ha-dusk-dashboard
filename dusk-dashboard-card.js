/*
 * Dusk Dashboard: a full-screen dashboard for wall tablets, desktops and phones.
 *
 * One card fills one panel view; every view of the dashboard shows up in the side rail.
 *   type: custom:dusk-dashboard-card
 *   page: home | rooms | lights | climate | security | energy | cards
 *
 * Settings on the "home" page's card (names, hide, outdoor …) apply to all pages.
 * See README.md for every option.
 */
const VERSION = "0.38.0";
/** Ten seconds of black, 64 x 36 pixels, no sound. */
const STILL_VIDEO = "data:video/mp4;base64,AAAAIGZ0eXBpc29tAAACAGlzb21pc28yYXZjMW1wNDEAAANQbW9vdgAAAGxtdmhkAAAAAAAAAAAAAAAAAAAD6AAAJxAAAQAAAQAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAp90cmFrAAAAXHRraGQAAAADAAAAAAAAAAAAAAABAAAAAAAAJxAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAAEAAAAAkAAAAAAAkZWR0cwAAABxlbHN0AAAAAAAAAAEAACcQAAAAAAABAAAAAAIXbWRpYQAAACBtZGhkAAAAAAAAAAAAAAAAAABAAAACgABVxAAAAAAALWhkbHIAAAAAAAAAAHZpZGUAAAAAAAAAAAAAAABWaWRlb0hhbmRsZXIAAAABwm1pbmYAAAAUdm1oZAAAAAEAAAAAAAAAAAAAACRkaW5mAAAAHGRyZWYAAAAAAAAAAQAAAAx1cmwgAAAAAQAAAYJzdGJsAAAAunN0c2QAAAAAAAAAAQAAAKphdmMxAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAEAAJABIAAAASAAAAAAAAAABDExhdmMgbGlieDI2NAAAAAAAAAAAAAAAAAAAAAAAAAAAGP//AAAAMGF2Y0MBQsAe/+EAGGdCwB7ZBH+fARAAAAMAEAAAAwBA8WLkgAEABWjLgOSyAAAAEHBhc3AAAAABAAAAAQAAABRidHJ0AAAAAAAAAqEAAAAAAAAAGHN0dHMAAAAAAAAAAQAAABQAACAAAAAAFHN0c3MAAAAAAAAAAQAAAAEAAAAcc3RzYwAAAAAAAAABAAAAAQAAABQAAAABAAAAZHN0c3oAAAAAAAAAAAAAABQAAAKMAAAACgAAAAoAAAAKAAAACgAAAAoAAAAKAAAACgAAAAoAAAAKAAAACgAAAAoAAAAKAAAACgAAAAoAAAAKAAAACgAAAAoAAAAKAAAACgAAABRzdGNvAAAAAAAAAAEAAAOAAAAAPXVkdGEAAAA1bWV0YQAAAAAAAAAhaGRscgAAAAAAAAAAbWRpcmFwcGwAAAAAAAAAAAAAAAAIaWxzdAAAAAhmcmVlAAADUm1kYXQAAAJwBgX//2zcRem95tlIt5Ys2CDZI+7veDI2NCAtIGNvcmUgMTY1IHIzMjIzIDA0ODBjYjAgLSBILjI2NC9NUEVHLTQgQVZDIGNvZGVjIC0gQ29weWxlZnQgMjAwMy0yMDI1IC0gaHR0cDovL3d3dy52aWRlb2xhbi5vcmcveDI2NC5odG1sIC0gb3B0aW9uczogY2FiYWM9MCByZWY9MyBkZWJsb2NrPTE6MDowIGFuYWx5c2U9MHgxOjB4MTExIG1lPWhleCBzdWJtZT03IHBzeT0xIHBzeV9yZD0xLjAwOjAuMDAgbWl4ZWRfcmVmPTEgbWVfcmFuZ2U9MTYgY2hyb21hX21lPTEgdHJlbGxpcz0xIDh4OGRjdD0wIGNxbT0wIGRlYWR6b25lPTIxLDExIGZhc3RfcHNraXA9MSBjaHJvbWFfcXBfb2Zmc2V0PS0yIHRocmVhZHM9MSBsb29rYWhlYWRfdGhyZWFkcz0xIHNsaWNlZF90aHJlYWRzPTAgbnI9MCBkZWNpbWF0ZT0xIGludGVybGFjZWQ9MCBibHVyYXlfY29tcGF0PTAgY29uc3RyYWluZWRfaW50cmE9MCBiZnJhbWVzPTAgd2VpZ2h0cD0wIGtleWludD0yNTAga2V5aW50X21pbj0yIHNjZW5lY3V0PTQwIGludHJhX3JlZnJlc2g9MCByY19sb29rYWhlYWQ9NDAgcmM9Y3JmIG1idHJlZT0xIGNyZj00MC4wIHFjb21wPTAuNjAgcXBtaW49MCBxcG1heD02OSBxcHN0ZXA9NCBpcF9yYXRpbz0xLjQwIGFxPTE6MS4wMACAAAAAFGWIhAV8mKAAJNcnJyddddddddeAAAAABkGaOAr42AAAAAZBmlQCvjYAAAAGQZpgFfGwAAAABkGagBXxsAAAAAZBmqAV8bAAAAAGQZrAFfGwAAAABkGa4BXxsAAAAAZBmwAV8bAAAAAGQZsgFfGwAAAABkGbQBXxsAAAAAZBm2AV8bAAAAAGQZuAFfGwAAAABkGboBXxsAAAAAZBm8AV8bAAAAAGQZvgFfGwAAAABkGaABTxsAAAAAZBmiAU8bAAAAAGQZpAFPGwAAAABkGaYBLxsA==";
const Base = typeof HTMLElement !== "undefined" ? HTMLElement : class {};

/* ================================================================== */
/* Pure helpers (exported for tests)                                  */
/* ================================================================== */
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const dom = (id) => id.split(".")[0];
const GONE = ["unavailable", "unknown", undefined, null];
const CONTROLS = ["light", "fan", "humidifier", "media_player", "climate", "cover", "lock", "valve", "vacuum", "lawn_mower"];
const SWITCHES = ["switch", "input_boolean"];
/** Something to control that doesn't answer. It is left out everywhere until it is back; the dusk-offline-card lists it. */
export function away(hass, id) {
  const s = hass.states[id]?.state, d = id.split(".")[0];
  return s === "unavailable" || (s === "unknown" && ["light", "switch", "fan", "lock", "cover"].includes(d));
}

const hello = (g, n) => (n ? `<span>${esc(g)},</span> <span>${esc(n)}</span>` : esc(g));
export function greeting(hour) {
  return hour < 5 ? "Good night" : hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : hour < 22 ? "Good evening" : "Good night";
}

/** The greeting on a TV. Whoever came home in the last ten minutes is welcomed; states that are only as old as the last restart don't count. */
export function tvGreeting(hass, hour, now = Date.now()) {
  const at = (i) => Date.parse(hass.states[i]?.last_changed), start = at("sun.sun");
  const came = Object.keys(hass.states).some((i) => i.startsWith("person.") && hass.states[i].state === "home" && now - at(i) < 6e5 && !(Math.abs(at(i) - start) < 12e4));
  return came ? "Welcome home" : greeting(hour).replace("Good night", "Good evening");
}

/** First name of whoever is logged in. Logins without a person (a wall tablet's) have none. */
export function firstName(hass, cfg = {}) {
  const u = hass.user?.id, i = u && cfg.greet_names !== false && Object.keys(hass.states).find((x) => x.startsWith("person.") && hass.states[x].attributes.user_id === u);
  return i ? (cfg.names?.[i] || hass.states[i].attributes.friendly_name || "").trim().split(" ")[0] : "";
}

/** The clock of the house: a Date whose hours and day are those at Home Assistant's place, wherever the browser is. */
let houseZone;
export const setHouseZone = (hass) => { houseZone = hass?.config?.time_zone || houseZone; };
export function houseTime(t = Date.now(), zone = houseZone) {
  const d = new Date(t);
  if (!zone || Number.isNaN(+d)) return d;
  try {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric" }).formatToParts(d).map((x) => [x.type, Number(x.value)]));
    return new Date(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  } catch {
    return d; // a browser that doesn't know the zone
  }
}

/** night | dawn | day | dusk, from sun.sun (or the clock when there is none). */
export function phaseOf(sun, now = houseTime()) {
  const el = Number(sun?.attributes?.elevation);
  if (sun && Number.isFinite(el)) return el > 8 ? "day" : el < -8 ? "night" : sun.attributes.rising ? "dawn" : "dusk";
  const h = now.getHours();
  return h < 6 || h >= 21 ? "night" : h < 8 ? "dawn" : h < 18 ? "day" : "dusk";
}

export function areaOf(hass, id) {
  const e = hass.entities?.[id];
  return e?.area_id || hass.devices?.[e?.device_id]?.area_id || null;
}

const plain = (s) => String(s || "").toLowerCase().replace(/[’‘'`]/g, "").replace(/\s+/g, " ").trim();

/** "Dining Room Light" in the Dining Room -> "Light"; a name that would become empty stays whole. */
export function shortName(name, area) {
  const n = String(name || "").replace(/\s+/g, " ").trim();
  if (!area || !plain(n).startsWith(plain(area))) return n;
  let i = 0, left = plain(area).length;
  while (left > 0 && i < n.length) { if (plain(n.slice(0, i + 1)).length > plain(n.slice(0, i)).length || n[i] === " ") left--; i++; }
  const rest = n.slice(i).replace(/^[\s\-–|:]+/, "");
  return rest.length > 1 ? rest[0].toUpperCase() + rest.slice(1) : n;
}

export function isHidden(hass, cfg, id) {
  const e = hass.entities?.[id];
  return (cfg.hide || []).includes(id) || !!e?.hidden || !!e?.entity_category || (e?.labels || []).includes(cfg.hide_label || "hide_from_home");
}

/** Devices that do something else than switching: their switches are settings ("Do not disturb", "Auto drying"). */
function busyDevices(hass) {
  const s = new Set();
  for (const e of Object.values(hass.entities || {})) if (e.device_id && !["switch_as_x", "group"].includes(e.platform) && [...CONTROLS, "camera", "alarm_control_panel", "water_heater"].includes(dom(e.entity_id || ""))) s.add(e.device_id);
  return s;
}
/** Is this switch a plug or a wall switch, and not a setting of some device? */
export function realSwitch(hass, cfg, id, busy = busyDevices(hass)) {
  const e = hass.entities?.[id] || {}, st = hass.states[id];
  if ((e.labels || []).includes(cfg.show_label || "show_in_room") || (cfg.extra || []).includes(id)) return true;
  if (dom(id) === "input_boolean" || st.attributes.device_class === "outlet") return true;
  return !busy.has(e.device_id) && !/do not disturb|\blearn\b|\bmute\b|child lock|\bled\b|indicator|firmware|update/i.test(st.attributes.friendly_name || "");
}

/** Temperature and humidity of the air in rooms without a thermostat: { area: { temp, humidity } }. Readings of ovens, printers, fridges … are not the room's. */
const NOT_AIR = /oven|fridge|freez|refrig|nozzle|extruder|\bbed temp|target|chamber|\bams\b|filament|printer|cpu|processor|chip|board|disk|batter|water|pool|probe|coolant|engine|boiler|radiator|floor temp|feels|dew|soil/i;
export function airSensors(hass, cfg = {}) {
  const unit = hass.config?.unit_system?.temperature, devs = {}, out = {};
  for (const [id, st] of Object.entries(hass.states)) {
    const c = st.attributes.device_class;
    if (dom(id) !== "sensor" || !["temperature", "humidity"].includes(c)) continue;
    const area = cfg.rooms?.[id] || areaOf(hass, id), dev = hass.entities?.[id]?.device_id;
    if (!area || isHidden(hass, cfg, id) || hass.entities?.[id]?.entity_category) continue;
    const g = (devs[`${dev || id}|${area}`] ||= { area, temperature: [], humidity: [], bad: false });
    if (NOT_AIR.test(`${id.replace(/_/g, " ")} ${st.attributes.friendly_name || ""} ${hass.devices?.[dev]?.name || ""}`) || (c === "temperature" && unit && st.attributes.unit_of_measurement !== unit)) g.bad = true;
    else if (st.state !== "" && Number.isFinite(Number(st.state))) g[c].push(Number(st.state));
  }
  // a device that measures both comes first
  for (const g of Object.values(devs).filter((x) => !x.bad && x.temperature.length < 2 && x.humidity.length < 2).sort((a, b) => b.temperature.length + b.humidity.length - a.temperature.length - a.humidity.length)) {
    const o = (out[g.area] ||= { temp: null, humidity: null });
    o.temp ??= g.temperature[0] ?? null;
    o.humidity ??= g.humidity[0] ?? null;
  }
  return out;
}

/** Floors with their rooms and what can be controlled in them, straight from Home Assistant's areas. */
export function houseModel(hass, cfg = {}) {
  const outdoor = cfg.outdoor || [];
  const rooms = {}, busy = busyDevices(hass);
  for (const [id, st] of Object.entries(hass.states)) {
    const d = dom(id);
    const motion = d === "binary_sensor" && ["motion", "occupancy"].includes(st.attributes.device_class);
    const opening = d === "binary_sensor" && ["door", "window", "garage_door", "opening"].includes(st.attributes.device_class);
    if (!CONTROLS.includes(d) && !SWITCHES.includes(d) && !motion && !opening) continue;
    const area = cfg.rooms?.[id] || areaOf(hass, id);
    if (!area || !hass.areas?.[area] || isHidden(hass, cfg, id) || (SWITCHES.includes(d) && !realSwitch(hass, cfg, id, busy))) continue;
    const r = (rooms[area] ||= { id: area, name: hass.areas[area].name, picture: hass.areas[area].picture || null, floor: hass.areas[area].floor_id,
      outdoor: outdoor.includes(area) || (!hass.areas[area].floor_id && OUTSIDE.includes(roomKind(hass.areas[area].name))), items: [], motion: false, open: 0, temp: null, humidity: null });
    if (motion) r.motion ||= st.state === "on";
    else if (opening) r.open += st.state === "on" ? 1 : 0;
    else if (!away(hass, id)) r.items.push(id);
    else r.away = true;
    if (d === "climate" && st.attributes.current_temperature != null) {
      r.temp = st.attributes.current_temperature;
      r.humidity = st.attributes.current_humidity ?? null;
      r.stat = true;
    }
  }
  for (const [area, v] of Object.entries(airSensors(hass, cfg))) {
    const r = rooms[area];
    if (r) { r.temp ??= v.temp; r.humidity ??= v.humidity; }
  }
  for (const id of cfg.extra || []) {
    const area = cfg.rooms?.[id] || areaOf(hass, id);
    if (rooms[area] && hass.states[id] && !away(hass, id) && !rooms[area].items.includes(id)) rooms[area].items.push(id);
  }
  const order = Object.fromEntries([...CONTROLS, ...SWITCHES].map((d, i) => [d, i]));
  const list = Object.values(rooms).filter((r) => r.items.length || r.away); // a room stays, even if nothing in it answers
  for (const r of list) {
    r.items.sort((a, b) => order[dom(a)] - order[dom(b)] || nameOf(hass, cfg, a).localeCompare(nameOf(hass, cfg, b)));
    const lights = r.items.filter((i) => dom(i) === "light");
    r.lights = lights.length;
    r.lit = lights.filter((i) => hass.states[i].state === "on").length;
  }
  const level = (f) => hass.floors?.[f]?.level ?? { basement: -1, first_floor: 1, second_floor: 2, attic: 3 }[f] ?? 0;
  const floors = [...new Set(list.filter((r) => !r.outdoor).map((r) => r.floor))].sort((a, b) => level(b) - level(a))
    .map((f) => ({ id: f, name: hass.floors?.[f]?.name || "Other", rooms: list.filter((r) => !r.outdoor && r.floor === f).sort((a, b) => b.items.length - a.items.length || a.name.localeCompare(b.name)) }));
  const out = list.filter((r) => r.outdoor).sort((a, b) => (outdoor.indexOf(a.id) + 1 || 99) - (outdoor.indexOf(b.id) + 1 || 99));
  if (out.length) floors.push({ id: "_outside", name: "Outside", outdoor: true, rooms: out });
  return floors;
}

export function nameOf(hass, cfg, id, short = true) {
  if (cfg.names?.[id]) return cfg.names[id];
  const n = hass.states[id]?.attributes?.friendly_name || id;
  return short ? shortName(n, hass.areas?.[cfg.rooms?.[id] || areaOf(hass, id)]?.name) : n.replace(/\s+/g, " ").trim();
}

/** What the buttons of the remote are called by each make of TV. A button without a name isn't shown. */
const TV_KEYS = {
  androidtv_remote: { up: "DPAD_UP", down: "DPAD_DOWN", left: "DPAD_LEFT", right: "DPAD_RIGHT", ok: "DPAD_CENTER", back: "BACK", home: "HOME", settings: "SETTINGS", input: "TV_INPUT", volup: "VOLUME_UP", voldown: "VOLUME_DOWN", mute: "VOLUME_MUTE", chup: "CHANNEL_UP", chdown: "CHANNEL_DOWN", rewind: "MEDIA_REWIND", playpause: "MEDIA_PLAY_PAUSE", forward: "MEDIA_FAST_FORWARD" },
  samsungtv: { up: "KEY_UP", down: "KEY_DOWN", left: "KEY_LEFT", right: "KEY_RIGHT", ok: "KEY_ENTER", back: "KEY_RETURN", home: "KEY_HOME", settings: "KEY_MENU", input: "KEY_SOURCE", volup: "KEY_VOLUP", voldown: "KEY_VOLDOWN", mute: "KEY_MUTE", chup: "KEY_CHUP", chdown: "KEY_CHDOWN", rewind: "KEY_REWIND", play: "KEY_PLAY", pause: "KEY_PAUSE", forward: "KEY_FF" },
};
// Links, not app ids: many TVs refuse to open an app by its id.
const TV_APPS = [{ name: "YouTube", icon: "mdi:youtube", app: "https://www.youtube.com" }, { name: "Netflix", icon: "mdi:netflix", app: "netflix://" }, { name: "Prime Video", icon: "mdi:play-box-outline", app: "https://app.primevideo.com" }, { name: "Disney+", icon: "mdi:movie-open-outline", app: "https://www.disneyplus.com" }];
/** The remote of a TV: the "remote" entity of the same device, with its buttons. Null when there is none or its make isn't known.
    seen: the entity that knows what is playing (the TV itself, or the same TV once more through Google Cast). */
export function tvRemote(hass, cfg, id) {
  const e = hass.entities?.[id], keys = TV_KEYS[e?.platform];
  if (!keys || !e.device_id || !id.startsWith("media_player.")) return null;
  const remote = Object.keys(hass.states).find((i) => i.startsWith("remote.") && hass.entities?.[i]?.device_id === e.device_id);
  if (!remote) return null;
  const s = hass.states[id], model = hass.devices?.[e.device_id]?.model, area = areaOf(hass, id), android = e.platform === "androidtv_remote";
  const twin = android && model && area ? Object.keys(hass.states).find((i) => hass.entities?.[i]?.platform === "cast" && i.startsWith("media_player.") && areaOf(hass, i) === area && hass.devices?.[hass.entities[i].device_id]?.model === model) : null;
  const gone = GONE.includes(s?.state), on = !gone && !["off", "standby"].includes(s.state), a = hass.states[twin || id]?.attributes || {}, live = on && ["playing", "paused", "buffering"].includes(hass.states[twin || id]?.state);
  return { remote, keys, on, gone, cast: twin, shows: !!twin && hass.states[twin].attributes.app_id === "A078F6B0", /* Home Assistant's own app on the TV */ text: android, canWake: !!((s?.attributes?.supported_features || 0) & 128), apps: android ? cfg?.tv_apps || TV_APPS : [],
    volume: on && s.attributes.volume_level != null ? Math.round(s.attributes.volume_level * 100) : null, muted: on && !!s.attributes.is_volume_muted,
    now: twin && hass.states[twin].attributes.app_id === "A078F6B0" && on ? { title: "Showing the house", sub: "", pic: "", playing: true } : live && a.media_title ? { title: a.media_title, sub: [a.media_artist, a.app_name].filter(Boolean).join(" · "), pic: a.entity_picture || "", playing: hass.states[twin || id].state !== "paused" } : null };
}

/** All lights by floor, each with its room; a floor with many lights gets more columns. */
export function lightFloors(hass, cfg) {
  return houseModel(hass, cfg).map((f) => {
    const l = f.rooms.flatMap((r) => r.items.filter((i) => dom(i) === "light").map((id) => ({ id, room: r.name })));
    return { id: f.id, name: f.name, lights: l, on: l.filter((x) => hass.states[x.id].state === "on").map((x) => x.id), cols: Math.min(3, Math.ceil(l.length / 8)) };
  }).filter((f) => f.lights.length);
}
export function lightsOn(hass, cfg) {
  return Object.keys(hass.states).filter((i) => dom(i) === "light" && hass.states[i].state === "on" && !isHidden(hass, cfg, i));
}

/** How often people switched each light on, from the logbook: {light: times}. Automations and scripts don't count, nor
    does a light that came back after not responding, nor a garage opener's lamp that came on with its door. */
export function lightUse(hass, events) {
  const was = {}, n = {}, dev = (i) => hass.entities?.[i]?.device_id;
  const openers = new Set(Object.keys(hass.entities || {}).filter((i) => dom(i) === "cover").map(dev).filter(Boolean));
  for (const e of [...events].sort((a, b) => a.when - b.when)) {
    const i = e.entity_id, before = was[i];
    if (!i || e.state == null) continue;
    was[i] = e.state;
    if (e.state !== "on" || before === "on" || GONE.includes(before)) continue;
    if (["automation", "script"].some((d) => e.context_domain === d || String(e.context_event_type || "").startsWith(d) || String(e.context_entity_id || "").startsWith(`${d}.`))) continue;
    if (!e.context_user_id && openers.has(dev(i))) continue;
    n[i] = (n[i] || 0) + 1;
  }
  return n;
}
/** Lights for the home page: those that are on first, then the others; in both, chosen ones come first, then the most used. */
export function homeLights(hass, cfg, use = {}, max = 8) {
  const ok = (i) => hass.states[i] && !away(hass, i) && !isHidden(hass, cfg, i);
  const pin = (cfg.favorite_lights || []).filter((i) => hass.states[i] && !away(hass, i));
  const top = Object.keys(use).filter((i) => dom(i) === "light" && ok(i) && !pin.includes(i)).sort((a, b) => use[b] - use[a] || (a < b ? -1 : 1)).slice(0, Math.max(0, max - pin.length));
  const rest = lightsOn(hass, cfg).sort((a, b) => (use[b] || 0) - (use[a] || 0) || (a < b ? -1 : 1)), all = [...new Set([...pin, ...top, ...rest])], lit = (i) => hass.states[i].state === "on";
  return [...all.filter(lit), ...all.filter((i) => !lit(i))];
}
/** A list in its last order, new entries at the end: right after a tap nothing may move under the finger. */
export function holdOrder(list, last) {
  return [...last.filter((i) => list.includes(i)), ...list.filter((i) => !last.includes(i))];
}

/** Doors, windows, locks and garage doors that need a look. */
export function attention(hass, cfg) {
  const out = [];
  for (const [id, s] of Object.entries(hass.states)) {
    if (isHidden(hass, cfg, id)) continue;
    const c = s.attributes.device_class;
    if (dom(id) === "binary_sensor" && s.state === "on") {
      if (["door", "window", "garage_door", "opening"].includes(c)) out.push({ id, text: "Open", icon: c === "window" ? "mdi:window-open-variant" : "mdi:door-open", rank: 1 });
      else if (["moisture", "smoke", "gas", "carbon_monoxide"].includes(c)) out.push({ id, text: c === "moisture" ? "Water detected" : "Alarm", icon: "mdi:alert", rank: 0 });
    } else if (dom(id) === "lock" && ["unlocked", "open", "jammed"].includes(s.state)) out.push({ id, text: s.state === "jammed" ? "Jammed" : "Unlocked", icon: "mdi:lock-open-variant", rank: 1 });
    else if (dom(id) === "cover" && ["garage", "door", "gate"].includes(c) && s.state !== "closed" && !GONE.includes(s.state)) out.push({ id, text: s.state[0].toUpperCase() + s.state.slice(1), icon: "mdi:garage-open-variant", rank: 1 });
  }
  return out.sort((a, b) => a.rank - b.rank);
}

/** The same in a few lines, for a card with little room: several open doors and windows are one line that names them. */
export function attentionLines(hass, cfg) {
  const all = attention(hass, cfg), out = [], name = (x) => nameOf(hass, cfg, x.id, false);
  const kind = (x) => (x.rank === 0 ? x.text : dom(x.id) === "lock" ? x.text : "Open"), groups = [...new Set(all.map(kind))];
  const sort = (x) => (dom(x.id) === "cover" || hass.states[x.id].attributes.device_class === "garage_door" ? 0 : hass.states[x.id].attributes.device_class === "window" ? 2 : 1);
  for (const g of groups) {
    const l = all.filter((x) => kind(x) === g).sort((a, b) => sort(a) - sort(b));
    if (l.length === 1) { out.push({ ...l[0], title: name(l[0]), text: l[0].text }); continue; }
    const n = [2, 1, 0].map((k) => l.filter((x) => sort(x) === k).length), say = (c, one) => c && `${c} ${one}${c > 1 ? "s" : ""}`;
    out.push({ ...l[0], many: true, title: g === "Open" ? `${[say(n[0], "window"), say(n[1], "door"), say(n[2], "garage")].filter(Boolean).join(", ")} open` : `${g}: ${l.length}`, text: l.map(name).join(", ") });
  }
  return out;
}

/** Things the overview can't vouch for: sensors of the shell that don't report. */
export function silent(hass, cfg) {
  return Object.entries(hass.states).filter(([id, s]) => GONE.includes(s.state) && !isHidden(hass, cfg, id) && (dom(id) === "lock" || (dom(id) === "cover")
    || (dom(id) === "binary_sensor" && ["door", "window", "garage_door", "opening", "smoke", "gas", "carbon_monoxide"].includes(s.attributes.device_class)))).map(([id]) => id);
}

/** The button that takes a notice away, e.g. for a package that was brought in. */
const clearOf = (hass, n) => (n.clear && hass.states[n.clear] && hass.states[n.clear].state !== "unavailable" ? n.clear : undefined);
/** What the envelope in the header lists: water and smoke, weather alerts, then the `notices`. */
export function inbox(hass, cfg) {
  const out = attention(hass, cfg).filter((x) => x.rank === 0).map((x) => ({ ...x, n: 1, urgent: true, name: nameOf(hass, cfg, x.id, false) }));
  for (const [id, s] of Object.entries(hass.states)) {
    if (dom(id) !== "sensor" || !Array.isArray(s.attributes.Alerts) || isHidden(hass, cfg, id)) continue;
    for (const a of s.attributes.Alerts) {
      const end = Date.parse(a.Ends || a.Expires || "");
      if (end < Date.now()) continue;
      out.push({ id, n: 1, weather: true, urgent: /warning|emergency/i.test(a.Event), icon: "mdi:weather-lightning-rainy", name: a.Event || "Weather alert", text: end ? `Until ${new Date(end).toLocaleString([], { weekday: "short", hour: "numeric", minute: "2-digit", timeZone: hass.config?.time_zone })}` : "Active now" });
    }
  }
  for (const n of cfg.notices || []) {
    const s = hass.states[n.entity]?.state, num = Number(s);
    if (s === "on" || num > 0) out.push({ id: n.entity, n: num > 0 ? num : 1, name: n.name || nameOf(hass, cfg, n.entity, false), text: num > 0 ? `${num} new` : n.text || "Yes", icon: n.icon || "mdi:bell", reset: dom(n.entity) === "counter", clear: clearOf(hass, n) });
  }
  return out;
}

const SEEN = { ring: ["Doorbell rang", "mdi:doorbell"], person: ["Person", "mdi:account"], stranger: ["Stranger", "mdi:account-question"], motion: ["Motion", "mdi:motion-sensor"], vehicle: ["Vehicle", "mdi:car"], pet: ["Pet", "mdi:paw"], dog: ["Dog", "mdi:dog-side"], package_delivered: ["Package delivered", "mdi:package-variant-closed"], package_taken: ["Package picked up", "mdi:package-variant"], package_stranded: ["Package still there", "mdi:package-variant-closed"], crying: ["Crying", "mdi:emoticon-cry-outline"], sound: ["Sound", "mdi:volume-high"] };

/** Doorbells and cameras that report what they see. New ones are found by themselves. */
export function eventIds(hass, cfg) {
  return Object.keys(hass.states).filter((i) => {
    const a = hass.states[i].attributes;
    return dom(i) === "event" && !isHidden(hass, cfg, i) && (["doorbell", "motion"].includes(a.device_class) || (a.event_types || []).some((t) => ["person", "ring", "motion"].includes(t)));
  });
}

/** The camera an event came from: the one on the same device that shows a picture, the dashboard's main cameras first. */
export function cameraOf(hass, cfg, id) {
  const dev = hass.entities?.[id]?.device_id;
  if (!dev) return null;
  const l = Object.keys(hass.states).filter((i) => dom(i) === "camera" && hass.entities[i]?.device_id === dev && !isHidden(hass, cfg, i) && !away(hass, i));
  return l.find((i) => (cfg.main_cameras || []).includes(i)) || l.sort((a, b) => a.length - b.length || a.localeCompare(b))[0] || null;
}

/** Their history as a list, newest first; the same thing again within half an hour is one line. */
export function eventLog(history, since) {
  const all = [], seen = new Set();
  for (const [id, rows] of Object.entries(history || {})) for (const r of rows) {
    const t = Date.parse(r.s), type = r.a?.event_type;
    if (!(t >= since) || !type || seen.has(`${id}${t}`)) continue;
    seen.add(`${id}${t}`);
    all.push({ id, t, type, n: 1 });
  }
  const out = [];
  for (const e of all.sort((a, b) => b.t - a.t)) {
    const same = out.find((o) => o.id === e.id && o.type === e.type && o.first - e.t < 18e5);
    if (same) { same.n++; same.first = e.t; } else out.push({ ...e, first: e.t });
  }
  return out;
}

const APPLIANCE_IDLE = ["off", "power_off", "standby", "idle", "end", "initial", "sleep", "error_state", "unavailable", "unknown", "docked", "none", "complete", "completed"];

/** What goes on at this moment. Counters say what was, so they are only in the envelope, unless that is switched off. */
export function happening(hass, cfg) {
  const out = [];
  const add = (id, text, icon) => out.push({ id, text, icon });
  for (const n of cfg.notices || []) {
    if (dom(n.entity) === "counter" && cfg.inbox !== false) continue;
    const s = hass.states[n.entity]?.state;
    if (s === "on" || Number(s) > 0) out.push({ id: n.entity, name: n.name, text: Number(s) > 0 ? `${s} new · tap to clear` : n.text || "Yes", icon: n.icon || "mdi:bell", reset: dom(n.entity) === "counter", clear: clearOf(hass, n) });
  }
  for (const [id, s] of Object.entries(hass.states)) {
    if (GONE.includes(s.state) || (hass.entities?.[id]?.labels || []).includes(cfg.hide_label || "hide_from_home") || (cfg.hide || []).includes(id)) continue;
    const d = dom(id), a = s.attributes, plat = hass.entities?.[id]?.platform;
    if (d === "media_player" && a.device_class === "tv" && !["off", "standby"].includes(s.state)) { // most TVs only say that they are on
      const r = tvRemote(hass, cfg, id), now = r?.shows ? null : r?.now || (s.state === "playing" && a.media_title ? { title: a.media_title, sub: a.media_artist, playing: true } : null);
      out.push({ id, tv: true, text: now?.playing ? [now.title, now.sub].filter(Boolean).join(" · ") : r?.shows ? "Showing the house" : "On", shows: !!r?.shows, icon: "mdi:television" });
    } else if (d === "media_player" && s.state === "playing") add(id, [a.media_title, a.media_artist].filter(Boolean).join(" · ") || "Playing", "mdi:music");
    else if ((d === "vacuum" && ["cleaning", "returning", "error"].includes(s.state)) || (d === "lawn_mower" && ["mowing", "returning", "error"].includes(s.state))) add(id, cap(s.state), d === "vacuum" ? "mdi:robot-vacuum" : "mdi:robot-mower");
    else if (d === "valve" && ["open", "opening"].includes(s.state)) add(id, "Watering", "mdi:sprinkler-variant");
    else if (d === "fan" && s.state === "on" && !isHidden(hass, cfg, id)) add(id, "On", "mdi:fan");
    else if (d === "sensor" && ((plat === "lg_thinq" && id.endsWith("_current_status")) || (plat === "whirlpool_oven" && id.endsWith("_cook_mode"))) && !APPLIANCE_IDLE.includes(s.state.toLowerCase())) add(id, cap(s.state), "mdi:washing-machine");
    else if (d === "binary_sensor" && a.device_class === "motion" && s.state === "on") add(id, "Motion", "mdi:motion-sensor");
    else if (d === "sensor" && a.device_class === "battery" && Number(s.state) < (cfg.low_battery ?? 25) && plat !== "mobile_app" && !id.endsWith("_health")) add(id, `Battery ${Math.round(s.state)}%`, "mdi:battery-alert-variant-outline");
  }
  return [...out.filter((x) => x.tv), ...out.filter((x) => !x.reset && !x.tv), ...out.filter((x) => x.reset)];
}

export const cap = (s) => { const t = String(s ?? "").replace(/_/g, " "); return t ? t[0].toUpperCase() + t.slice(1) : ""; };

/** Weekday of a daily forecast. Midnight UTC means "that date", not the evening before. */
export function dayName(iso) {
  const utc = /T00:00(:00(\.0+)?)?(Z|\+00:00)$/.test(iso);
  return utc ? new Date(iso).toLocaleDateString([], { weekday: "short", timeZone: "UTC" }) : houseTime(iso).toLocaleDateString([], { weekday: "short" });
}

/** What a thermostat card shows. kind: heat | cool | off | idle */
export function climateView(st, pending) {
  const a = { ...st.attributes, ...(pending || {}) };
  const act = a.hvac_action;
  const kind = act === "heating" || act === "preheating" ? "heat" : act === "cooling" ? "cool" : st.state === "off" ? "off" : "idle";
  const dual = a.target_temp_low != null && a.target_temp_high != null;
  const label = GONE.includes(st.state) ? "Unavailable" : kind === "heat" ? "Heating" : kind === "cool" ? "Cooling" : st.state === "off" ? "Off" : `${cap(st.state === "heat_cool" ? "auto" : st.state)} · idle`;
  return { kind, dual, label, cur: a.current_temperature, hum: a.current_humidity, target: a.temperature, low: a.target_temp_low, high: a.target_temp_high, can: st.state !== "off" && !GONE.includes(st.state) && (dual || a.temperature != null) };
}

/* ================================================================== */
/* The house (drawn, no photos needed)                                */
/* ================================================================== */
const SKY = {
  night: { sky: ["#070b17", "#0f1a33", "#1d2b48"], far: "#0c1424", near: "#070c16", glow: "#2b3d63", wall: "#1c2230", wood: "#3a2c22", stone: "#2a2d33", roof: "#0c0f15", glass: ["#16233a", "#0d1626"], grass: "#0b1312", stars: 1 },
  dusk: { sky: ["#141c3c", "#4b3f6b", "#d08a63"], far: "#241f3a", near: "#0e1220", glow: "#f0a96b", wall: "#2a2b36", wood: "#6a4630", stone: "#47434a", roof: "#13141c", glass: ["#3b4468", "#1d2440"], grass: "#141a18", stars: 0.45 },
  dawn: { sky: ["#25345e", "#8a7596", "#f2b78d"], far: "#3a3a56", near: "#182030", glow: "#ffd0a0", wall: "#3a3d49", wood: "#7b5539", stone: "#5a565b", roof: "#1a1c25", glass: ["#6b7696", "#333d5c"], grass: "#1d2722", stars: 0.15 },
  day: { sky: ["#2f5f93", "#6f9cc4", "#c6d8e2"], far: "#4d6c7a", near: "#24382f", glow: "#ffffff", wall: "#e3e0d8", wood: "#a4744c", stone: "#97928a", roof: "#33363c", glass: ["#7fa3bf", "#41607a"], grass: "#3c5638", stars: 0 },
};

function rng(seed) { let s = seed; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; }

function pine(x, base, h, color, r) {
  const w = h * (0.2 + r() * 0.05), tiers = 7;
  let l = "", rr = "";
  for (let i = 0; i < tiers; i++) {
    const y = base - h + (h * 0.94 * (i + 1)) / tiers, half = (w * (i + 1)) / tiers * (0.86 + r() * 0.28);
    l += `L${(x - half).toFixed(1)} ${(y + r() * 5).toFixed(1)} L${(x - half * 0.52).toFixed(1)} ${(y - 3).toFixed(1)} `;
    rr = `L${(x + half * 0.52).toFixed(1)} ${(y - 3).toFixed(1)} L${(x + half).toFixed(1)} ${(y + r() * 5).toFixed(1)} ` + rr;
  }
  // right side runs bottom to top, so its points are swapped per tier
  const right = rr.trim().split("L").filter(Boolean).reverse().reverse();
  const pts = [];
  for (let i = 0; i < right.length; i += 2) pts.push(right[i + 1], right[i]);
  return `<path fill="${color}" d="M${x} ${base - h} ${l} L${x - 3} ${base} L${x + 3} ${base} ${pts.map((p) => "L" + p).join(" ")}Z"/>`;
}

/** floors: [{lit:[bool…]}] top to bottom; garage: [open…], left to right */
export function houseSvg(phase, floors, { garage = [], porch = false, yard = false, view = "0 0 1600 900" } = {}) {
  const c = SKY[phase] || SKY.dusk, r = rng(11);
  const win = (x, y, w, h, on, panes = 2) => {
    let s = on ? `<ellipse cx="${x + w / 2}" cy="${y + h / 2}" rx="${w * 0.95}" ry="${h * 1.05}" fill="url(#hGlow)"/>` : "";
    s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${on ? "hOn" : "hOff"})"/>`;
    if (on) s += `<rect x="${x}" y="${y + h * 0.66}" width="${w}" height="${h * 0.34}" fill="#8a4d1c" opacity=".28"/><rect x="${x + w * 0.16}" y="${y + h * 0.56}" width="${w * 0.26}" height="${h * 0.44}" fill="#5b3214" opacity=".35"/>`;
    else s += `<path d="M${x} ${y + h}L${x + w * 0.55} ${y}h${w * 0.2}L${x + w * 0.2} ${y + h}Z" fill="#fff" opacity=".05"/>`;
    for (let i = 1; i < panes; i++) s += `<rect x="${x + (w * i) / panes - 1.5}" y="${y}" width="3" height="${h}" fill="${c.roof}"/>`;
    return s + `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${c.roof}" stroke-width="4"/>`;
  };
  const F = (i, n) => { // spread the rooms of a floor over its windows
    const lit = floors[i]?.lit || [];
    return Array.from({ length: n }, (_, k) => lit.some((on, j) => on && j % n === k));
  };
  const up = F(0, 4), mid = F(1, 4), low = F(2, 4);
  let stars = "";
  if (c.stars) for (let i = 0; i < 130; i++) stars += `<circle cx="${(r() * 2100).toFixed(0)}" cy="${(r() * 300).toFixed(0)}" r="${(0.5 + r() * 1.1).toFixed(1)}" fill="#fff" opacity="${((0.25 + r() * 0.75) * c.stars).toFixed(2)}"/>`;
  const trees = (n, x0, x1, base, h0, h1, col) => Array.from({ length: n }, (_, i) => pine(Math.round(x0 + ((x1 - x0) * (i + r() * 0.7)) / n), base + r() * 12, h0 + r() * (h1 - h0), col, r)).join("");
  const planks = Array.from({ length: 13 }, (_, i) => `<rect x="330" y="${222 + i * 9}" width="470" height="1" fill="#000" opacity=".2"/>`).join("");
  let stone = "";
  for (let row = 0; row < 24; row++) for (let k = 0; k < 4; k++) stone += `<rect x="${(782 + k * 19 + (row % 2) * 7).toFixed(0)}" y="${190 + row * 14}" width="${(12 + r() * 7).toFixed(0)}" height="12" rx="1.5" fill="#fff" opacity="${(r() * 0.09).toFixed(3)}"/>`;
  const door = (x, w, open) => `<rect x="${x}" y="382" width="${w}" height="86" fill="${open ? "#f0bf72" : c.wood}"/>` + (open ? `<rect x="${x}" y="382" width="${w}" height="12" fill="${c.roof}"/>` : [1, 2, 3].map((i) => `<rect x="${x}" y="${382 + i * 21.5}" width="${w}" height="1.5" fill="#000" opacity=".4"/>`).join(""));
  const spots = porch ? `<path d="M352 366l-26 104h70l-26-104z M664 366l-26 104h70l-26-104z" fill="url(#hSpot)"/>` : "";
  return `<svg viewBox="${view}" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><defs>
    <linearGradient id="hSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.sky[0]}"/><stop offset=".34" stop-color="${c.sky[1]}"/><stop offset=".62" stop-color="${c.sky[2]}"/></linearGradient>
    <linearGradient id="hOn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9b8"/><stop offset=".55" stop-color="#f7c46f"/><stop offset="1" stop-color="#d98d3c"/></linearGradient>
    <linearGradient id="hOff" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.glass[0]}"/><stop offset="1" stop-color="${c.glass[1]}"/></linearGradient>
    <radialGradient id="hGlow"><stop offset="0" stop-color="#ffc56b" stop-opacity=".55"/><stop offset="1" stop-color="#ffb04a" stop-opacity="0"/></radialGradient>
    <radialGradient id="hHor"><stop offset="0" stop-color="${c.glow}" stop-opacity=".55"/><stop offset="1" stop-color="${c.glow}" stop-opacity="0"/></radialGradient>
    <linearGradient id="hSpot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd98f" stop-opacity=".75"/><stop offset="1" stop-color="#ffd98f" stop-opacity="0"/></linearGradient>
    <linearGradient id="hShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></linearGradient>
    <linearGradient id="hSide" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".3"/><stop offset=".4" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient></defs>
    <rect y="-600" width="2200" height="602" fill="${c.sky[0]}"/><rect width="2200" height="900" fill="url(#hSky)"/><rect y="890" width="2200" height="1500" fill="${c.grass}"/>${stars}
    <ellipse cx="1080" cy="500" rx="900" ry="240" fill="url(#hHor)"/>
    <path d="M0 430 Q220 350 470 400 T900 380 T1300 395 T1700 360 T2200 350 V1300 H0Z" fill="${c.far}" opacity=".75"/>
    ${trees(46, -30, 2200, 505, 120, 230, c.far)}
    ${trees(12, 1080, 2200, 560, 250, 400, c.near)}${trees(4, -40, 200, 570, 260, 420, c.near)}
    <path d="M0 545 Q500 520 900 548 T1600 540 T2200 535 V2400 H0Z" fill="${c.grass}"/>
    <!-- lower level -->
    <rect x="250" y="470" width="720" height="98" fill="${c.stone}"/><rect x="250" y="470" width="720" height="98" fill="url(#hSide)"/>
    ${win(290, 488, 118, 76, low[0], 2)}${win(432, 488, 118, 76, low[1], 2)}${win(574, 488, 104, 76, low[2], 2)}${win(702, 488, 66, 76, low[3], 1)}
    <!-- main level -->
    <rect x="210" y="362" width="830" height="108" fill="${c.wall}"/><rect x="210" y="362" width="830" height="108" fill="url(#hSide)"/>
    ${win(236, 382, 100, 82, mid[0], 2)}${win(386, 382, 150, 82, mid[1], 3)}${win(556, 382, 82, 82, mid[2], 1)}
    <rect x="664" y="380" width="46" height="88" fill="${c.wood}"/><rect x="672" y="388" width="7" height="72" fill="${mid[3] || porch ? "#f7c46f" : c.glass[1]}"/>${win(722, 382, 44, 82, mid[3], 1)}
    ${door(872, garage.length > 1 ? 88 : 150, garage[0])}${garage.length > 1 ? door(970, 56, garage[1]) : ""}
    <rect x="186" y="466" width="880" height="9" fill="${c.roof}"/>${spots}
    <!-- upper level -->
    <rect x="330" y="214" width="470" height="126" fill="${c.wood}"/>${planks}<rect x="330" y="214" width="470" height="126" fill="url(#hSide)"/>
    ${win(352, 238, 96, 96, up[0], 2)}${win(472, 238, 96, 96, up[1], 2)}${win(592, 238, 84, 96, up[2], 2)}${win(698, 238, 70, 96, up[3], 1)}
    <!-- chimney and roofs -->
    <rect x="780" y="178" width="80" height="390" fill="${c.stone}"/>${stone}<rect x="772" y="170" width="96" height="12" fill="${c.roof}"/>
    <path d="M286 214 L300 200 H838 V214Z" fill="${c.roof}"/><rect x="286" y="212" width="494" height="5" fill="#ffcf8a" opacity="${up.some(Boolean) ? 0.55 : 0.06}"/>
    <path d="M170 362 L184 346 H1086 V362Z" fill="${c.roof}"/><rect x="170" y="360" width="916" height="5" fill="#ffcf8a" opacity="${mid.some(Boolean) || porch ? 0.55 : 0.06}"/>
    <!-- terrace, path, hedges -->
    <path d="M200 568 H1010 L1090 610 H150Z" fill="${c.stone}" opacity=".85"/><path d="M640 610 H760 L1040 1300 H380Z" fill="${c.stone}" opacity=".35"/>
    ${[...low].map((on, i) => (on ? `<ellipse cx="${350 + i * 140}" cy="588" rx="110" ry="20" fill="#ffc56b" opacity=".22"/>` : "")).join("")}
    ${yard ? [180, 330, 480, 940, 1090, 1240].map((x) => `<ellipse cx="${x}" cy="640" rx="80" ry="26" fill="#ffd98f" opacity=".28"/><rect x="${x - 2}" y="616" width="4" height="24" fill="${c.roof}"/><circle cx="${x}" cy="614" r="5" fill="#ffe9b8"/>`).join("") : ""}
    ${Array.from({ length: 16 }, (_, i) => { const x = i < 8 ? 40 + i * 24 : 1060 + (i - 8) * 62; return `<ellipse cx="${x}" cy="${606 + r() * 14}" rx="${28 + r() * 22}" ry="${16 + r() * 12}" fill="${c.near}"/>`; }).join("")}
    <rect y="560" width="2200" height="400" fill="url(#hShade)"/><rect y="960" width="2200" height="1400" fill="#000" opacity=".55"/></svg>`;
}

/* ================================================================== */
/* Styles                                                             */
/* ================================================================== */
const CSS = `
:host { --gold: #f2ce78; --gold2: #c9a24b; --ink: #edf1f6; --mut: #a9b3bf; --line: rgba(255,255,255,.11); --ok: #7fd8a4; --warn: #ffb38a; --bad: #ff8b82;
  --panel: linear-gradient(135deg, rgba(70,72,76,.9), rgba(36,38,42,.94)); --btn: linear-gradient(155deg, rgba(110,113,118,.5), rgba(78,81,86,.5) 42%, rgba(48,50,54,.62));
  --lift: inset 0 1px 0 rgba(255,255,255,.14), inset 0 -1px 0 rgba(0,0,0,.35), 0 3px 8px rgba(0,0,0,.28);
  display: block; color: var(--ink); font-family: "Dusk Sans", "Manrope", system-ui, sans-serif; -webkit-font-smoothing: antialiased; }
* { box-sizing: border-box; }
button { font: inherit; color: inherit; background: none; border: 0; padding: 0; margin: 0; text-align: left; cursor: pointer; -webkit-tap-highlight-color: transparent; touch-action: manipulation; }
button:focus-visible, input:focus-visible { outline: 2px solid var(--gold); outline-offset: 2px; }
button:disabled { cursor: default; opacity: .45; }
/* the padding keeps clear of a phone's status bar, camera and home bar; the picture still runs under them */
.app { position: relative; height: 100dvh; padding: calc(max(var(--safe-area-inset-top, 0px), env(safe-area-inset-top, 0px)) / var(--z, 1)) calc(max(var(--safe-area-inset-right, 0px), env(safe-area-inset-right, 0px)) / var(--z, 1)) calc(max(var(--safe-area-inset-bottom, 0px), env(safe-area-inset-bottom, 0px)) / var(--z, 1)) calc(max(var(--safe-area-inset-left, 0px), env(safe-area-inset-left, 0px)) / var(--z, 1)); overflow: hidden; background: #0b111c; display: grid; grid-template: 76px minmax(0,1fr) / 94px minmax(0,1fr); }
.bg { position: absolute; inset: 0; } .fr { position: absolute; inset: 0; isolation: isolate; opacity: 0; transition: opacity .6s; } .fr.in { opacity: 1; } .fr > img, .st img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 50%; } .bg .fr > img { object-position: 30% 0; } .fr > img + img, .st img + img { mix-blend-mode: screen; opacity: 0; transition: opacity .7s; }
/* something that turns: a small box over its place in the picture, with its own light, played frame by frame */
.fr { container-type: size; } .mv { position: absolute; z-index: 1; left: 50%; top: 50%; translate: -50% -50%; width: max(100cqw, 100cqh * var(--ar)); aspect-ratio: var(--ar); opacity: 0; transition: opacity .5s; pointer-events: none; } .mv.on { opacity: 1; } .mw { position: absolute; overflow: hidden; -webkit-mask: linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent), linear-gradient(transparent, #000 6%, #000 94%, transparent); -webkit-mask-composite: source-in; mask: linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent) intersect, linear-gradient(transparent, #000 6%, #000 94%, transparent); }
.st { position: absolute; inset: 0 0 auto; height: calc(100% * var(--n)); isolation: isolate; animation: frames var(--t) steps(var(--n)) infinite paused; } .mv.on .st { animation-play-state: running; } .st img { object-fit: fill; } @keyframes frames { to { transform: translateY(-100%); } }
@media (prefers-reduced-motion: reduce) { .mv { display: none; } } @supports not (width: 1cqw) { .mv { display: none; } }
.fr::after { content: ""; z-index: 2; position: absolute; inset: 0; background: linear-gradient(180deg, rgba(6,10,18,.38), transparent 22%, transparent 66%, rgba(6,10,18,.4)); } @media (prefers-reduced-motion: reduce) { .fr, .fr > img + img { transition: none; } } .bg svg, .rp svg { width: 100%; height: 100%; display: block; }
.bg.dim::after { content: ""; position: absolute; inset: 0; background: linear-gradient(180deg, rgba(9,14,24,.72), rgba(9,14,24,.9)); }
.top { grid-column: 1 / -1; position: relative; display: flex; align-items: center; gap: 14px; padding: 0 24px; }
.top .tt { flex: 1; min-width: 0; } .top .tt p { margin: 1px 0 0; font-size: 13.5px; color: #dbe1e8; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; text-shadow: 0 1px 10px rgba(0,0,0,.8); }
.top h1 { margin: 0; font-size: 28px; font-weight: 500; letter-spacing: -.6px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; text-shadow: 0 1px 12px rgba(0,0,0,.45); }
.wx { display: flex; align-items: center; gap: 8px; font-size: 22px; font-weight: 500; text-shadow: 0 1px 12px rgba(0,0,0,.45); } .wx ha-icon { --mdc-icon-size: 24px; color: var(--gold); }
.ib { position: relative; width: 44px; height: 44px; border-radius: 50%; display: grid; place-items: center; color: #dbe1e8; } .ib ha-icon { --mdc-icon-size: 25px; } .ib.new { color: var(--gold); } .ib.hot { color: var(--warn); }
.ib i { position: absolute; right: 0; top: 1px; min-width: 18px; padding: 0 4px; border-radius: 10px; background: #f2ce78; color: #23262c; font: 700 11px/18px inherit; font-family: inherit; font-style: normal; } .ib.hot i { background: var(--warn); }
.ibx { grid-column: 1 / -1; } .ibx .b { width: 100%; } .ibx .b.ur ha-icon { color: var(--warn); } .ibx .mid { justify-content: center; margin-top: 8px; } .ibx h4 { margin: 18px 0 6px; font-size: 14px; font-weight: 600; } .ibx .row { min-height: 44px; font-size: 14px; text-align: left; border-bottom: 1px solid var(--line); } .ibx em { font-style: normal; color: var(--mut); } .ibx time { color: var(--mut); font-variant-numeric: tabular-nums; }
.ck { text-align: right; line-height: 1.15; text-shadow: 0 1px 12px rgba(0,0,0,.45); } .ck b { display: block; font-size: 22px; font-weight: 500; letter-spacing: -.5px; } .ck span { font-size: 12px; color: #cfd6de; }
.rail { position: relative; margin: 0 0 12px 8px; padding: 8px 6px; border-radius: 22px; background: var(--panel); border: 1px solid var(--line); display: flex; flex-direction: column; gap: 2px; overflow: auto; scrollbar-width: none; }
.rail::-webkit-scrollbar { display: none; }
.nv { flex: 1 0 50px; max-height: 66px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 5px; border-radius: 17px; font-size: 11px; font-weight: 500; color: #d7e0ea; width: 100%; text-align: center; line-height: 1.1; }
.nv { position: relative; } .nv i { position: absolute; left: calc(50% + 5px); top: calc(50% - 25px); min-width: 17px; padding: 0 4px; border-radius: 9px; background: #f2ce78; color: #23262c; font: 700 11px/17px inherit; font-family: inherit; font-style: normal; } .nv ha-icon { --mdc-icon-size: 23px; } .nv.on { color: #ffe69a; background: linear-gradient(160deg, rgba(242,206,120,.3), rgba(242,206,120,.1)); }
.nv.menu { margin-top: auto; flex: 0 0 48px; color: var(--mut); border-top: 1px solid var(--line); border-radius: 0; }
.main { position: relative; min-width: 0; min-height: 0; padding: 0 18px 12px 18px; overflow: hidden; }
:host([slide]) { position: relative; z-index: 1; } :host([slide]) .main { transform: translateX(var(--sx, 0)); clip-path: inset(0 0 0 var(--sc, 0px)); will-change: transform; } :host([slide]) .tt { opacity: var(--so, 1); } :host([settle]) .main { transition: transform .28s cubic-bezier(.22,.8,.25,1), clip-path .28s cubic-bezier(.22,.8,.25,1); } :host([settle]) .tt { transition: opacity .28s; }
:host([slide]) .app { transition: background-color .3s; } :host([slide]) .bg { transition: opacity .3s; } :host([guest]) .app { background-color: transparent; } :host([guest]) .bg { opacity: 0; } :host([guest]) .rail, :host([guest]) .top > :not(.tt) { visibility: hidden; }
[hidden], .emb.gone { display: none !important; }
.panel { background: var(--panel); border: 1px solid var(--line); border-radius: 17px; padding: 14px 16px; box-shadow: inset 0 1px 0 rgba(255,255,255,.12), 0 10px 26px rgba(0,0,0,.28); min-width: 0; }
.ph { display: flex; align-items: center; gap: 9px; min-height: 26px; margin-bottom: 10px; font-size: 17px; font-weight: 500; letter-spacing: -.2px; } .ph ha-icon { --mdc-icon-size: 21px; color: var(--gold); }
.ph .sp { flex: 1; } .ph .lk { font-size: 13px; color: #d3dae2; font-weight: 500; display: flex; align-items: center; min-height: 32px; } .ph .lk ha-icon { --mdc-icon-size: 18px; color: inherit; }
.b { display: flex; align-items: center; gap: 12px; width: 100%; min-height: 54px; padding: 8px 14px; border-radius: 11px; background: var(--btn); box-shadow: var(--lift); min-width: 0; transition: filter .15s; }
button.b:active { filter: brightness(1.25); } .b ha-icon { --mdc-icon-size: 22px; flex: none; color: #dfe5ec; }
.b .t { flex: 1; min-width: 0; } .t b { display: block; font-size: 14px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } .t span { display: block; font-size: 12px; color: var(--mut); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-top: 1px; }
.b.on { background: linear-gradient(105deg, #ffe7a3, #e9c569 55%, var(--gold2)); color: #2a2112; } .b.on ha-icon { color: #3a2d14; } .b.on .t span { color: #5b4a24; }
.b.sure { background: linear-gradient(105deg, #ffc3a0, #e58a5c); color: #2c1509; } .b.sure ha-icon, .b.sure .t span { color: #4b2511; }
.b.warn .t span, .b.warn ha-icon { color: var(--warn); } .b.bad .t span, .b.bad ha-icon { color: var(--bad); } .b .r { font-size: 13px; color: var(--gold); font-weight: 600; } .b.on .r { color: #4a3a16; }
.col { display: flex; flex-direction: column; gap: 8px; min-width: 0; } .two { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; } .cen { justify-content: center; text-align: center; } .b.cen .t { flex: 0 1 auto; }
.empty { color: var(--mut); font-size: 13px; padding: 10px 2px; line-height: 1.45; }
/* alarm */
.al { --c: #8cc8f2; display: flex; align-items: center; gap: 12px; min-height: 48px; padding: 8px 14px; border-radius: 11px; border: 1.5px solid var(--c); color: var(--c); background: linear-gradient(100deg, color-mix(in srgb, var(--c) 34%, transparent), color-mix(in srgb, var(--c) 8%, transparent)); font-size: 16px; font-weight: 600; letter-spacing: .3px; width: 100%; }
.al.armed { --c: var(--gold); } .al.trig { --c: var(--bad); animation: pulse 1s infinite alternate; } .al.gone { --c: var(--mut); } .al ha-icon { --mdc-icon-size: 25px; }
@keyframes turn { to { transform: rotate(360deg); } } @keyframes pulse { to { filter: brightness(1.6); } }
/* home */
.home { height: 100%; display: grid; grid-template-columns: repeat(12, minmax(0,1fr)); grid-template-rows: minmax(min-content, 1.25fr) auto minmax(0, 1fr); gap: 12px; }
.hero { grid-column: span 8; display: flex; flex-direction: column; justify-content: flex-end; gap: 10px; padding: 4px 6px; min-width: 0; }
.hero .big { font-size: 25px; font-weight: 500; letter-spacing: -.5px; text-shadow: 0 2px 14px rgba(0,0,0,.75); } .hero .sm { font-size: 14px; color: #e2e7ec; text-shadow: 0 1px 10px rgba(0,0,0,.85); margin-top: 3px; }
.chips { display: flex; flex-wrap: wrap; gap: 8px; } .chip { display: flex; align-items: center; gap: 8px; min-height: 44px; padding: 5px 14px 5px 6px; border-radius: 22px; background: rgba(20,24,31,.78); border: 1px solid var(--line); font-size: 13px; font-weight: 600; }
.chip i { width: 32px; height: 32px; border-radius: 50%; display: grid; place-items: center; font-style: normal; font-size: 13px; background: rgba(255,255,255,.12) center / cover; } .chip small { font-weight: 500; color: var(--mut); font-size: 12px; } .chip.on { border-color: rgba(242,206,120,.6); } .chip.on small { color: var(--gold); } .chip i ha-icon { --mdc-icon-size: 18px; }
.hc { display: flex; gap: 8px; justify-content: flex-end; } .hc > * { width: 230px; max-height: 60px; overflow: hidden; border-radius: 14px; background: var(--panel); }
.sec { grid-column: span 4; align-self: start; } .scn { grid-column: 1 / -1; } .sgrid { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 9px; } .sgrid .b { min-height: 46px; } .scn { padding: 11px 12px; } .scn .sgrid { grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); }
.sec .b { min-height: 47px; } .sec .al { min-height: 46px; } .sec .ph, .third .ph { margin-bottom: 8px; }
.third { grid-column: span 4; display: flex; flex-direction: column; min-height: 0; padding-bottom: 12px; } .third .ph { flex: none; } .fit { flex: 1; min-height: 0; overflow: hidden; } .fit.two { align-content: start; } .third .b { flex: none; min-height: 52px; } .third .fit:not(.two) { gap: 7px; }
.b.more { background: none; box-shadow: none; color: var(--gold); min-height: 40px; justify-content: center; font-size: 13px; font-weight: 600; } .two .b.more { min-height: 52px; }
.ov { position: absolute; inset: 0; z-index: 9; container-type: size; background: rgba(6,9,15,.72); display: grid; place-items: center; padding: 28px; } .app > .ov { top: calc(max(var(--safe-area-inset-top, 0px), env(safe-area-inset-top, 0px)) / var(--z, 1)); bottom: calc(max(var(--safe-area-inset-bottom, 0px), env(safe-area-inset-bottom, 0px)) / var(--z, 1)); } .ov .panel { background: #2b2e34; width: min(980px, 100%); max-height: 100%; overflow: auto; } .ov .g { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 8px; }
/* the page for a TV: nothing to press, read from the sofa */
.app.tvp { display: block; padding: 0; cursor: default; } /* the house behind it is always out of focus. Drawn small and enlarged, which is little work for a TV */
.tvp .bg { inset: auto; left: 37.5%; top: 37.5%; width: 25%; height: 25%; scale: 4.2; filter: blur(2.6px) brightness(var(--br, 1)); } .tvp .bg::after { content: ""; position: absolute; inset: 0; background: linear-gradient(90deg, rgba(6,10,18,.3) 25%, rgba(6,10,18,.55) 42%, rgba(6,10,18,.5) 75%, rgba(6,10,18,.35)); }
/* or one finished picture: nothing has to be drawn again when the pages change */
.tvp .bg.still { inset: 0; width: 100%; height: 100%; scale: none; filter: none; will-change: transform; contain: strict; } .tvp .bg.still::after { content: none; } .bg.still canvas { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; transition: opacity 2s; } .bg.still canvas.in { opacity: 1; }
.tvs { position: absolute; inset: 34px 44px; display: flex; flex-direction: column; transition: translate 3s; text-shadow: 0 2px 14px rgba(0,0,0,.55); }
/* clock, weather, greeting and messages stay on all pages; everything else fits below them (--top, --h) */
.tvh h2 { white-space: nowrap; margin: 24px 0 0; font-size: 38px; line-height: 1.1; font-weight: 500; letter-spacing: -.6px; }
.tban { display: grid; grid-template-columns: repeat(2, minmax(0, max-content)); grid-auto-rows: 45px; align-content: start; gap: 9px; height: 154px; overflow: hidden; } .tban div { display: flex; align-items: center; gap: 9px; height: 45px; max-width: 100%; box-sizing: border-box; padding: 0 13px; white-space: nowrap; border-radius: 13px; background: linear-gradient(105deg, #ffe7a3, #e9c569 55%, var(--gold2)); color: #2a2112; font-size: 17px; font-weight: 600; text-shadow: none; } .tban div.ur { background: linear-gradient(105deg, #ffc3a0, #e58a5c); } .tban div.sn { background: rgba(18,22,30,.68); color: #fff; box-shadow: inset 0 0 0 1px rgba(255,255,255,.14); } .tban .sn ha-icon { color: var(--gold2); } .tban .sn span { color: rgba(255,255,255,.72); } .tban span { font-weight: 500; } .tban ha-icon { --mdc-icon-size: 22px; flex: none; } .tban span { overflow: hidden; text-overflow: ellipsis; }
/* the cards share the row: all of one size, as tall as the fullest one; a card on its own stays at the right */
.tnews { flex: none; box-sizing: border-box; height: 172px; margin: 16px 0 0; padding: 0 28px; border-radius: 20px; border: 1px solid rgba(255,255,255,.13); background: rgba(18,22,30,.74); text-shadow: none; } .tnews:empty { display: none; } .tnews > div { height: 100%; display: flex; flex-direction: column; justify-content: center; } .tnews h3 { display: flex; justify-content: space-between; margin: 0 0 7px; font-size: 14px; line-height: 1.3; font-weight: 600; letter-spacing: 1.6px; text-transform: uppercase; color: var(--gold); } .tnews h3 i { display: flex; gap: 7px; align-items: center; } .tnews h3 i u { width: 6px; height: 6px; border-radius: 50%; background: rgba(255,255,255,.25); } .tnews h3 i u.on { background: var(--gold); } .tnews b, .tnews p { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; } .tnews b { text-wrap: balance; font-size: 27px; line-height: 1.2; font-weight: 600; letter-spacing: -.5px; } .tnews p { margin: 6px 0 0; font-size: 18px; line-height: 1.32; color: #d3d9e1; } .tnews.lng p { -webkit-line-clamp: 1; } .tnews > div { position: relative; } .tnews > div:has(> img) { padding-left: 134px; } .tnews img { position: absolute; left: 0; top: 50%; width: 108px; height: 108px; margin-top: -54px; border-radius: 16px; object-fit: contain; background: #fff; }
.tvw { margin-top: auto; display: flex; justify-content: flex-end; align-items: stretch; gap: 16px; } .tvw .panel { flex: 1 1 0; min-width: 0; padding: 16px 22px 18px; border-radius: 20px; background: rgba(18,22,30,.74); border-color: rgba(255,255,255,.13); text-shadow: none; } .tvw .panel.no { display: none; } .tvw { min-height: 168px; } .tdy { display: grid; grid-template-columns: repeat(3, 1fr); text-align: center; } .tdy span { display: block; font-size: 17px; font-weight: 500; line-height: 1.25; color: #d3d9e1; } .tdy ha-icon { --mdc-icon-size: 38px; display: block; margin: 6px 0; color: var(--gold); } .tdy b { font-size: 20px; line-height: 1.2; font-weight: 600; font-variant-numeric: tabular-nums; white-space: nowrap; } .tdy i { font-style: normal; font-weight: 500; color: #aab3be; }
.tvw h3 { margin: 0 0 8px; font-size: 14px; line-height: 1.3; font-weight: 600; letter-spacing: 1.6px; text-transform: uppercase; color: var(--gold); } .tvw .more { padding: 4px 0 0 41px; font-size: 16px; font-weight: 500; color: #c3cbd5; }
.tr { display: flex; align-items: center; gap: 14px; min-height: 50px; min-width: 0; } .tr > ha-icon { --mdc-icon-size: 27px; flex: none; color: #dfe5ec; } .tr .t { flex: 1; min-width: 0; } .tr .t b { font-size: 20px; font-weight: 600; line-height: 1.2; } .tr .t span { font-size: 16px; line-height: 1.25; margin: 0; color: #c3cbd5; } .tr.warn > ha-icon, .tr.warn .t b { color: var(--warn); } .tr.bad > ha-icon, .tr.bad .t b { color: var(--bad); } .tr.gold > ha-icon { color: var(--gold); } .tr > em { font-style: normal; font-size: 20px; font-weight: 600; font-variant-numeric: tabular-nums; } .tr > em i { font-style: normal; font-weight: 500; color: var(--mut); }
.tr.many .t span { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; white-space: normal; overflow: hidden; }
.tmu { display: flex; align-items: center; gap: 22px; height: 100%; } .tmu .cv { position: relative; flex: none; display: grid; place-items: center; width: 168px; height: 168px; border-radius: 14px; overflow: hidden; background: rgba(255,255,255,.1); box-shadow: 0 14px 34px rgba(0,0,0,.45); } .tmu .cv ha-icon { --mdc-icon-size: 56px; color: var(--gold); } .tmu .cv img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; } .tmu .t { flex: 1; min-width: 0; } .tmu b, .tmu .t span { display: -webkit-box; -webkit-box-orient: vertical; overflow: hidden; white-space: normal; overflow-wrap: anywhere; } .tmu b { -webkit-line-clamp: 2; font-size: 28px; line-height: 1.22; font-weight: 600; letter-spacing: -.6px; } .tmu .t span { -webkit-line-clamp: 1; margin-top: 6px; font-size: 19px; line-height: 1.25; color: #d3d9e1; }
.n3 .tmu { gap: 18px; } .n3 .tmu .cv { width: 132px; height: 132px; } .n3 .tmu b { font-size: 22px; } .n3 .tmu .t span { font-size: 17px; }
.n4 .panel { padding: 16px 18px 18px; } .n4 .tr { gap: 11px; } .n4 .tr .t b { font-size: 18px; } .n4 .tr .t span { font-size: 15px; } .n4 .tmu { gap: 14px; } .n4 .tmu .cv { width: 96px; height: 96px; } .n4 .tmu b { font-size: 18px; letter-spacing: -.2px; } .n4 .tmu .t span { font-size: 15px; } .n4 .tpos { margin-top: 12px; }
/* one page goes out of focus, then the other comes into focus: never two sharp ones at once */
.tbm, .tcs { position: absolute; inset: 0; } .tbm, .tcs { top: var(--top, 180px); }
.tbm, .tcs, .alt .tnews, .ev .tnews, .alt .tvw, .alt .tst, .ev .tvw, .ev .tst { opacity: 0; filter: blur(18px); visibility: hidden; transition: opacity .9s ease-in, filter .9s ease-in, visibility 0s .9s; }
.tnews, .tvw, .tst, .big:not(.ev) .tbm, .cams:not(.ev) .tcs { opacity: 1; filter: none; visibility: visible; transition: opacity 1.1s ease-out .8s, filter 1.1s ease-out .8s, visibility 0s .8s; }
.ev :is(.tnews, .tvw, .tst, .tbm, .tcs) { transition-duration: .3s; transition-delay: 0s; } /* the doorbell doesn't wait */
.tbh { flex: none; display: grid; grid-template-columns: 250px minmax(0, 1fr) auto; gap: 24px; height: 154px; } .tbh .twx { min-width: 110px; } .tbh b { display: block; font-size: 58px; line-height: 1; font-weight: 350; letter-spacing: -2px; font-variant-numeric: tabular-nums; } .tbh b small { font-size: 24px; letter-spacing: -.5px; margin-left: 6px; } .tbh [data-s=bck] > span { display: block; margin-top: 5px; font-size: 20px; line-height: 1.2; font-weight: 500; color: #dbe1e8; } .tbh .twx { text-align: right; } .twx .n { display: flex; align-items: center; justify-content: flex-end; gap: 12px; font-size: 50px; line-height: 58px; letter-spacing: -1.5px; } .twx .n ha-icon { --mdc-icon-size: 46px; color: var(--gold); } .twx p { margin: 5px 0 0; font-size: 20px; line-height: 1.2; font-weight: 500; }
.tbm { display: flex; align-items: center; gap: 48px; padding: 0 40px; } .tbm .cv { position: relative; flex: none; display: grid; place-items: center; width: var(--cv, 390px); height: var(--cv, 390px); border-radius: 22px; overflow: hidden; background: rgba(255,255,255,.1); box-shadow: 0 30px 80px rgba(0,0,0,.6); } .tbm .cv ha-icon { --mdc-icon-size: 110px; color: var(--gold); } .tbm .cv img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.tbm .x { flex: 1; min-width: 0; } .tbm h3 { margin: 0; font-size: 17px; font-weight: 600; letter-spacing: 2.2px; text-transform: uppercase; color: var(--gold); } .tbm h1, .tbm p { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; overflow-wrap: anywhere; } .tbm h1 { margin: 10px 0 6px; font-size: 64px; line-height: 1.22; font-weight: 600; letter-spacing: -2.2px; } .tbm h1.l { font-size: 46px; letter-spacing: -1.4px; } .tbm p { margin: 0; -webkit-line-clamp: 1; font-size: 30px; line-height: 1.25; font-weight: 500; } .tbm p + p { margin-top: 5px; font-size: 21px; color: #c9d1db; }
.tbm .tpos { height: 6px; margin-top: 28px; } .ttm { display: flex; justify-content: space-between; margin-top: 9px; font-size: 17px; color: #c9d1db; font-variant-numeric: tabular-nums; }
.tpos { height: 5px; margin-top: 18px; border-radius: 3px; background: rgba(255,255,255,.22); overflow: hidden; } .tpos i { display: block; height: 100%; border-radius: 3px; background: linear-gradient(90deg, #ffe7a3, var(--gold2)); }
.tst { display: flex; align-items: center; gap: 30px; margin-top: 20px; min-height: 24px; font-size: 18px; font-weight: 500; color: #e3e8ee; white-space: nowrap; } .tst span { display: flex; align-items: center; gap: 10px; } .tst ha-icon { --mdc-icon-size: 23px; color: var(--gold); } .tst .ok ha-icon { color: var(--ok); } .tst .bad, .tst .bad ha-icon { color: var(--bad); }
/* cameras that saw something: one, two side by side, or the latest large and the two before it, newer above older */
.tcs { display: grid; place-content: center; gap: 16px; } /* --k: smaller when there is less room */ .tcs .c { position: relative; overflow: hidden; aspect-ratio: 16/9; border-radius: 20px; background: rgba(18,22,30,.74); box-shadow: 0 0 0 1px rgba(255,255,255,.16), 0 20px 50px rgba(0,0,0,.45); } .tcs img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.tcs .c > div { position: absolute; inset: auto 0 0; display: flex; align-items: center; gap: 12px; padding: 34px 20px 13px; background: linear-gradient(transparent, rgba(6,10,18,.82)); font-size: 21px; } .tcs ha-icon { --mdc-icon-size: 26px; color: var(--gold2); flex: none; } .tcs b { font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } .tcs span { margin-left: auto; font-size: 18px; color: #dbe1e8; white-space: nowrap; }
.tcs.n1 { grid-template-columns: calc(940px * var(--k, 1)); } .tcs.n2 { grid-template-columns: repeat(2, calc(588px * var(--k, 1))); } .tcs.n3 { grid-template-columns: calc(784px * var(--k, 1)) calc(384px * var(--k, 1)); } .tcs.n3 .c:first-child { grid-row: span 2; } .tcs.n3 .c + .c { aspect-ratio: auto; } .tcs.n3 .c + .c > div { padding: 30px 16px 10px; font-size: 18px; gap: 10px; } .tcs.n3 .c + .c span { font-size: 16px; }
.tcam { position: absolute; inset: var(--top, 180px) 0 0; display: grid; grid-template-columns: min(100% - 320px, var(--h, 460px) * 16 / 9) 290px; justify-content: center; gap: 30px; align-items: center; opacity: 0; filter: blur(18px); visibility: hidden; transition: opacity .9s ease-in, filter .9s ease-in, visibility 0s .9s; } .ev .tcam { opacity: 1; filter: none; visibility: visible; transition: opacity .4s, filter .4s; }
.tcam .cam { height: auto; aspect-ratio: 16/9; border-radius: 22px; border: 2px solid rgba(255,255,255,.18); box-shadow: 0 24px 70px rgba(0,0,0,.55); } .tcam .ring { position: relative; } .tcam .ring .cam { border: 4px solid var(--gold2); } .tcam .ring::after { content: ""; position: absolute; inset: 0; border-radius: 22px; border: 4px solid #ffe7a3; box-shadow: 0 0 34px rgba(242,206,120,.75); animation: glow 1.4s ease-in-out infinite alternate; pointer-events: none; } @keyframes glow { from { opacity: 0; } } .tinf .k { display: grid; place-items: center; width: 74px; height: 74px; border-radius: 50%; background: linear-gradient(105deg, #ffe7a3, #e9c569 55%, var(--gold2)); color: #2a2112; } .tinf .k ha-icon { --mdc-icon-size: 40px; } .tinf h2 { margin: 18px 0 4px; font-size: 38px; line-height: 1.08; font-weight: 600; letter-spacing: -1px; } .tinf p { margin: 0; font-size: 23px; font-weight: 500; color: #dbe1e8; } .tinf ul { list-style: none; margin: 26px 0 0; padding: 14px 0 0; border-top: 1px solid rgba(255,255,255,.2); font-size: 17px; line-height: 1.75; color: #c3cbd5; } .tinf time { font-variant-numeric: tabular-nums; margin-right: 10px; color: var(--ink); }
/* TV remote */
.ov .panel.tv { width: min(760px, 100%); } .tvb { display: grid; grid-template-columns: 300px minmax(0, 1fr); gap: 14px 26px; align-items: center; } .tvl, .tvr { display: flex; flex-direction: column; gap: 14px; min-width: 0; } .tv .ph { margin-bottom: 14px; gap: 10px; } .tv .ph > span:first-of-type { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tv button { user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; } .tv [data-k]:active, .tv .rb:active { filter: brightness(1.45); }
.pad { position: relative; width: 264px; aspect-ratio: 1; margin: 0 auto; border-radius: 50%; background: var(--btn); box-shadow: var(--lift); overflow: hidden; touch-action: none; } .pad button { position: absolute; display: grid; place-items: center; touch-action: none; } .pad ha-icon { --mdc-icon-size: 34px; color: #dfe5ec; }
.pad .up, .pad .down { left: 24%; width: 52%; height: 31%; } .pad .left, .pad .right { top: 24%; height: 52%; width: 31%; } .pad .up { top: 0; } .pad .down { bottom: 0; } .pad .left { left: 0; } .pad .right { right: 0; } .pad button:active:not(.ok) { background: rgba(242,206,120,.22); }
.pad .ok { left: 32%; top: 32%; width: 36%; height: 36%; border-radius: 50%; background: linear-gradient(105deg, #ffe7a3, #e9c569 55%, var(--gold2)); color: #2a2112; font-size: 19px; font-weight: 700; box-shadow: var(--lift); }
.tvk { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: 8px; } .tvk .b { flex-direction: column; justify-content: center; gap: 3px; min-height: 58px; padding: 7px 4px; font-size: 12px; font-weight: 600; text-align: center; } .tvk .b.on { color: #2a2112; } .tvk.ap { grid-auto-flow: row; grid-template-columns: 1fr 1fr; } .tvk.ap .b { flex-direction: row; justify-content: flex-start; gap: 10px; min-height: 46px; padding: 6px 14px; font-size: 13.5px; }
.pil { display: flex; align-items: center; border-radius: 14px; background: var(--btn); box-shadow: var(--lift); overflow: hidden; } .pil button { flex: 0 0 74px; height: 54px; display: grid; place-items: center; touch-action: none; } .pil button:active { background: rgba(242,206,120,.22); } .pil span { flex: 1; min-width: 0; text-align: center; font-size: 12px; color: var(--mut); line-height: 1.25; } .pil b { display: block; font-size: 16px; font-weight: 600; color: var(--ink); font-variant-numeric: tabular-nums; }
.tvn { display: flex; align-items: center; gap: 12px; min-height: 60px; } .tvn .pc { flex: none; width: 60px; height: 60px; border-radius: 11px; background: rgba(20,24,30,.42) center / cover; display: grid; place-items: center; } .tvn .t { min-width: 0; flex: 1; } .tvn .pc ha-icon { color: var(--mut); }
.tvt { display: flex; gap: 8px; } .tvt input { flex: 1; min-width: 0; height: 46px; padding: 0 14px; border: 1px solid var(--line); border-radius: 11px; background: rgba(20,24,30,.42); color: inherit; font: inherit; font-size: 16px; } .tvt input::placeholder { color: var(--mut); } .tvt .b { width: auto; min-height: 46px; font-size: 14px; font-weight: 600; }
.tvo { min-height: 260px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px; text-align: center; color: var(--mut); font-size: 14px; } .tvo button { width: 112px; height: 112px; border-radius: 50%; display: grid; place-items: center; background: linear-gradient(105deg, #ffe7a3, #e9c569 55%, var(--gold2)); color: #2a2112; box-shadow: var(--lift); } .tvo button ha-icon { --mdc-icon-size: 50px; } .tvo b { font-size: 17px; font-weight: 600; color: var(--ink); } .tvo > ha-icon { --mdc-icon-size: 50px; }
/* one camera */
.ov .panel.onecam { width: min(1180px, 100%, calc((100cqh - 100px) * 16 / 9)); overflow: hidden; } .pw { position: relative; } .onecam .cam { height: auto; aspect-ratio: 16/9; } .onecam .cam img { object-fit: contain; } .onecam .lv { background: #0d131d; } .onecam .pad { position: absolute; right: 16px; bottom: 16px; width: clamp(150px, 26%, 210px); margin: 0; background: rgba(12,16,24,.5); border: 1px solid rgba(255,255,255,.2); box-shadow: none; } .onecam .pad ha-icon { color: #fff; filter: drop-shadow(0 1px 3px rgba(0,0,0,.7)); } .onecam .wt { position: absolute; left: 12px; bottom: 12px; padding: 5px 11px; border-radius: 9px; background: rgba(12,16,24,.78); font-size: 13px; font-weight: 600; } .onecam .lv[data-on="play"] ~ .wt { display: none; }
.tk { position: absolute; left: 50%; bottom: 16px; translate: -50% 0; display: flex; align-items: center; gap: 12px; padding: 8px 20px 8px 10px; border-radius: 46px; background: rgba(12,16,24,.58); border: 1px solid rgba(255,255,255,.2); color: #fff; } .tk[hidden] { display: none; } .tk .rb { width: 48px; height: 48px; background: rgba(255,255,255,.13); box-shadow: none; } .tk .rb ha-icon { --mdc-icon-size: 23px; } .tk .tx { min-width: 104px; } .tk .tx b { display: block; font-size: 16px; font-weight: 600; white-space: nowrap; } .tk .tx span { font-size: 12.5px; color: rgba(255,255,255,.78); white-space: nowrap; }
.mic { position: relative; width: 70px; height: 70px; border-radius: 50%; display: grid; place-items: center; flex: none; background: linear-gradient(105deg, #ffe7a3, #e9c569 55%, var(--gold2)); color: #2a2112; box-shadow: var(--lift); touch-action: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; transition: background .2s; } .mic ha-icon { --mdc-icon-size: 32px; position: relative; pointer-events: none; } .mic::before { content: ""; position: absolute; inset: 0; border-radius: 50%; background: rgba(240,112,86,.5); transform: scale(var(--lv, 1)); opacity: 0; transition: transform .09s linear, opacity .2s; z-index: -1; } .tk { isolation: isolate; }
.tk[data-s=on] .mic { background: linear-gradient(105deg, #ff9d83, #e5604a 60%, #c8452f); color: #fff; } .tk[data-s=on] .mic::before { opacity: 1; } .tk[data-s=connecting] .mic ha-icon { animation: turn 1s linear infinite; } .tk[data-s=denied] .mic { background: rgba(255,255,255,.16); color: #fff; }
/* thermostat */
.th { border-radius: 14px; padding: 12px 16px; border: 1px solid var(--line); background: var(--panel); box-shadow: var(--lift); min-width: 0; }
.th.heat { background: linear-gradient(200deg, #d9772d, #8f4c1f 60%, #4a3529); border-color: #e79a5c; } .th.cool { background: linear-gradient(200deg, #3aa3c9, #27647f 55%, #2b3e49); border-color: #6cc3e2; }
.th .hd { display: flex; align-items: baseline; gap: 10px; } .th .hd b { flex: 1; font-size: 16px; font-weight: 600; } .th .hd span { font-size: 13px; color: rgba(255,255,255,.8); }
.th .rw { display: flex; align-items: center; gap: 10px; margin-top: 10px; } .rd { flex: 1; min-width: 0; } .rd small { display: block; font-size: 12px; color: rgba(255,255,255,.72); } .rd b { font-size: 34px; font-weight: 500; letter-spacing: -1.2px; font-variant-numeric: tabular-nums; } .rd sup { font-size: .45em; font-weight: 500; margin-left: 1px; }
.stp { display: flex; align-items: center; gap: 8px; } .stp .v { min-width: 52px; text-align: center; font-size: 22px; font-weight: 500; font-variant-numeric: tabular-nums; } .stp small { display: block; font-size: 11px; color: rgba(255,255,255,.72); }
.rb { width: 44px; height: 44px; border-radius: 50%; display: grid; place-items: center; background: rgba(20,24,30,.42); box-shadow: var(--lift); flex: none; } .rb ha-icon { --mdc-icon-size: 20px; }
.md { display: flex; gap: 6px; margin-top: 12px; } .md button { flex: 1; min-height: 40px; border-radius: 10px; text-align: center; font-size: 13px; font-weight: 600; background: rgba(20,24,30,.34); } .md .on { background: linear-gradient(105deg, #ffe7a3, var(--gold2)); color: #2a2112; }
.mini { padding: 0 12px; min-height: 52px; background: var(--btn); display: flex; align-items: center; gap: 8px; border-radius: 11px; flex: none; } .mini .nm { flex: 1; min-width: 0; } .mini .nm b { display: block; font-size: 14px; font-weight: 600; } .mini .nm span { font-size: 12px; color: rgba(255,255,255,.75); } .mini .cur { font-size: 21px; font-weight: 500; font-variant-numeric: tabular-nums; } .mini .rb { width: 40px; height: 40px; border-radius: 10px; } .mini .stp { gap: 6px; } .mini .stp .v { min-width: 38px; font-size: 16px; }
/* rooms */
.rooms { height: 100%; display: grid; grid-template-columns: minmax(0,1.75fr) minmax(330px,1fr); gap: 14px; } .doll { position: relative; min-height: 0; }
.rp { position: absolute; inset: 0; border-radius: 17px; overflow: hidden; border: 1px solid var(--line); background: #131924 center/cover; } .rp.ph0::after { content: ""; position: absolute; inset: 0; background: linear-gradient(180deg, rgba(0,0,0,.45), transparent 28%, transparent 74%, rgba(0,0,0,.5)); }
.hv { position: absolute; inset: 0; border-radius: 17px; overflow: hidden; border: 1px solid var(--line); background: radial-gradient(120% 90% at 50% 40%, #1d2940, #0d1420 75%); opacity: 0; visibility: hidden; transition: opacity .45s, visibility .45s; } .hv.in { opacity: 1; visibility: visible; } .hv .fl { position: absolute; left: 0; top: 0; transform-origin: 0 0; pointer-events: none; transition: transform .7s cubic-bezier(.3,.7,.2,1), opacity .45s; } .hv.now .fl { transition: none; } .hv .fl.off { opacity: 0; visibility: hidden; transition: transform .7s cubic-bezier(.3,.7,.2,1), opacity .35s, visibility .35s; } .fl .fr::after { display: none; } .fl .fr { transition-duration: .4s; } .fl .fr img { object-fit: fill; } .fp { position: absolute; inset: 0; } .fl svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; } .fl polygon { fill: transparent; stroke: transparent; stroke-width: 2.5; stroke-linejoin: round; cursor: pointer; outline: none; transition: fill .2s, stroke .2s; } .hv.in .fl:not(.off) polygon { pointer-events: all; } @media (hover: hover) { .fl polygon:hover { fill: rgba(242,206,120,.14); stroke: rgba(242,206,120,.8); } } .fl polygon:active, .fl polygon:focus-visible { fill: rgba(242,206,120,.2); stroke: var(--gold); }
.fl .mk { position: absolute; width: 30px; height: 30px; margin: -15px; border-radius: 50%; display: grid; place-items: center; background: rgba(14,18,27,.78); border: 1px solid rgba(242,206,120,.55); color: var(--gold); } .fl .mk { transform: scale(var(--k, 1)); } .mk ha-icon { --mdc-icon-size: 17px; }
.bk { position: absolute; left: 20px; top: 20px; width: 58px; height: 58px; border-radius: 17px; display: grid; place-items: center; border: 1px solid rgba(255,255,255,.2); background: rgba(14,18,27,.42); } .bk ha-icon { --mdc-icon-size: 28px; } .bk + .rs { left: 88px; max-width: calc(100% - 178px); }
.det .rooml { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; } .det .rooml .b { min-height: 58px; }
.det .th:not(.mini) .rw { flex-wrap: wrap; row-gap: 8px; } .det .th:not(.mini) .rd { flex: 1 0 110px; } .det .th:not(.mini) .rd:has(~ .stp ~ .stp) { flex-basis: 100%; }
.rs { position: absolute; left: 20px; top: 20px; max-width: calc(100% - 110px); display: flex; align-items: center; gap: 12px; min-height: 58px; padding: 4px 14px 4px 18px; border-radius: 17px; border: 1px solid rgba(255,255,255,.2); background: rgba(14,18,27,.42); font-size: 32px; font-weight: 500; letter-spacing: -1px; text-shadow: 0 1px 8px rgba(0,0,0,.5); } .rs span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } .rs ha-icon { --mdc-icon-size: 26px; transition: transform .2s; flex: none; } .rs[aria-expanded=true] ha-icon { transform: rotate(180deg); }
.ra { position: absolute; right: 20px; top: 20px; width: 58px; height: 58px; border-radius: 17px; display: grid; place-items: center; border: 1px solid rgba(255,255,255,.2); background: rgba(24,28,37,.72); } .ra ha-icon { --mdc-icon-size: 27px; } .ra.on { background: linear-gradient(135deg, #ffe7a3, var(--gold2)); color: #2a2112; }
.ri { position: absolute; left: 20px; right: 20px; bottom: 18px; display: flex; flex-wrap: wrap; gap: 8px; } .ri span { display: flex; align-items: center; gap: 7px; min-height: 36px; padding: 0 13px; border-radius: 12px; background: rgba(14,18,27,.62); border: 1px solid var(--line); font-size: 14px; font-weight: 500; } .ri ha-icon { --mdc-icon-size: 18px; color: var(--gold); }
.pk { position: absolute; left: 20px; right: 20px; top: 88px; z-index: 5; display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 14px; padding: 14px; border-radius: 17px; border: 1px solid rgba(255,255,255,.2); background: rgba(33,36,42,.97); box-shadow: 0 18px 50px rgba(0,0,0,.55); } .pk small { display: block; padding: 0 10px 6px; font-size: 12.5px; font-weight: 600; color: var(--mut); }
.pk button { display: flex; align-items: center; gap: 8px; width: 100%; min-height: 46px; padding: 4px 10px; border-radius: 11px; text-align: left; font-size: 15px; font-weight: 500; } .pk button span { flex: 1; min-width: 0; line-height: 1.15; } .pk button em { font-style: normal; font-size: 12.5px; color: var(--mut); white-space: nowrap; } .pk button ha-icon { --mdc-icon-size: 17px; color: var(--gold); flex: none; } .pk button.sel { background: rgba(242,206,120,.2); color: #ffe69a; }
.det { min-height: 0; overflow: hidden; } .zm { height: 100%; overflow: hidden; } .zm.tight { overflow: auto; scrollbar-width: none; } .det .col.duo { display: grid; grid-template-columns: 1fr 1fr; } .det h2 { margin: 0; font-size: 26px; font-weight: 500; letter-spacing: -.6px; } .det .sub { color: var(--mut); font-size: 13px; margin: 3px 0 14px; } .det .grp:first-child { margin-top: 0; } .det .grp { font-size: 14px; font-weight: 600; margin: 16px 0 8px; display: flex; align-items: center; min-height: 32px; } .det .grp .lk { margin-left: auto; color: var(--gold); font-size: 13px; padding: 8px 4px; }
.sl { border-radius: 11px; background: var(--btn); box-shadow: var(--lift); padding-bottom: 12px; } .sl .b { background: none; box-shadow: none; } .sl.on { background: linear-gradient(105deg, #ffe7a3, #e9c569 55%, var(--gold2)); } .sl.on .b { color: #2a2112; } .sl.on ha-icon { color: #3a2d14; } .sl.on .t span { color: #5b4a24; } .sl .rg { padding: 0 16px; }
input[type=range] { -webkit-appearance: none; appearance: none; width: 100%; height: 30px; background: none; margin: 0; cursor: pointer; touch-action: pan-y; }
input[type=range]::-webkit-slider-runnable-track { height: 7px; border-radius: 4px; background: linear-gradient(90deg, var(--fc, var(--gold)) var(--p, 0%), rgba(10,14,22,.5) var(--p, 0%)); } input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; width: 24px; height: 24px; margin-top: -8.5px; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #fff6da, #e4c068 70%); box-shadow: 0 2px 6px rgba(0,0,0,.45); }
input[type=range]::-moz-range-track { height: 7px; border-radius: 4px; background: rgba(10,14,22,.5); } input[type=range]::-moz-range-progress { height: 7px; border-radius: 4px; background: var(--fc, var(--gold)); } input[type=range]::-moz-range-thumb { width: 24px; height: 24px; border: 0; border-radius: 50%; background: #ecd08a; }
.sl.on { --fc: #7a5a1d; }
/* lights */
.lts { display: grid; gap: 12px; } .lts > * { min-width: 0; } .lts .panel { align-self: start; padding: 12px; } .lts .ph { margin: 0 4px 8px; } .lts .ph .lk { color: var(--gold); white-space: nowrap; } .lg { display: grid; grid-template-columns: repeat(var(--k), minmax(0, 1fr)); gap: 8px; align-items: start; } .lg .b { min-height: 52px; padding: 7px 12px; gap: 10px; } .lg .sl { padding-bottom: 8px; } .lg .sl .b { min-height: 48px; } .lf { display: flex; flex-direction: column; gap: 14px; } .lts .lf .panel { align-self: stretch; }
.lsum { margin-top: auto; padding: 4px 6px; } .lsum .huge { font-size: clamp(56px, 7vw, 92px); letter-spacing: -4px; line-height: .95; text-shadow: 0 4px 24px rgba(0,0,0,.5); } .lsum .cond { font-size: 17px; font-weight: 500; text-shadow: 0 2px 12px rgba(0,0,0,.6); margin: 4px 0 12px; }
/* climate */
.clim { height: 100%; display: grid; grid-template-columns: minmax(0,1.1fr) minmax(340px,1fr); gap: 18px; } .clim > * { min-height: 0; } .wxl { display: flex; flex-direction: column; justify-content: flex-end; gap: 16px; padding: 4px 6px; } .wxl .huge { font-size: clamp(64px, 9vw, 112px); font-weight: 400; letter-spacing: -5px; line-height: .95; text-shadow: 0 4px 24px rgba(0,0,0,.5); } .wxl .huge sup { font-size: .32em; letter-spacing: 0; } .wxl .cond { font-size: 20px; font-weight: 500; text-shadow: 0 2px 12px rgba(0,0,0,.6); }
.fc { display: grid; grid-template-columns: repeat(auto-fit, minmax(64px, 1fr)); } .fc div { text-align: center; font-size: 13px; line-height: 1.5; } .fc small { color: var(--mut); display: block; } .fc ha-icon { --mdc-icon-size: 26px; color: var(--gold); margin: 5px 0; } .fc b { font-weight: 600; } .fc em { font-style: normal; color: var(--mut); }
.set { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; }
.mtabs { display: none; }
/* security */
.tabs { display: inline-flex; gap: 4px; padding: 4px; border-radius: 13px; background: var(--panel); border: 1px solid var(--line); } .tabs button { min-height: 42px; padding: 0 18px; border-radius: 10px; font-size: 14px; font-weight: 600; display: flex; align-items: center; gap: 8px; } .tabs ha-icon { --mdc-icon-size: 19px; } .tabs .on { background: linear-gradient(105deg, #ffe7a3, var(--gold2)); color: #2a2112; }
.secw { height: 100%; } .secu { height: 100%; display: grid; grid-template-columns: minmax(340px, 1fr) minmax(0, 1.5fr); gap: 14px; } .secu > * { min-height: 0; } .secu .b { min-height: 48px; } .grow { flex: 1; min-height: 0; display: flex; flex-direction: column; } .cams { height: 100%; display: grid; grid-template-columns: repeat(var(--n, 2), minmax(0,1fr)); grid-auto-rows: minmax(0, 1fr); gap: 10px; }
.drs { display: grid; grid-template-columns: minmax(0,1fr) minmax(0,1fr); column-gap: 14px; align-content: start; }
.cam { position: relative; min-height: 0; height: 100%; border-radius: 14px; overflow: hidden; background: #0d131d; border: 1px solid var(--line); display: block; width: 100%; } .cam img { width: 100%; height: 100%; object-fit: cover; display: block; } .cam span { position: absolute; left: 10px; top: 10px; padding: 5px 11px; border-radius: 9px; background: rgba(12,16,24,.78); font-size: 13px; font-weight: 600; } .cam .lv { position: absolute; inset: 0; opacity: 0; pointer-events: none; transition: opacity .4s; } .cam .lv[data-on="play"] { opacity: 1; } .cam .lv hui-image { display: block; width: 100%; height: 100%; } .cam .open { position: relative; display: block; width: 100%; height: 100%; padding: 0; } .snap { position: absolute; right: 8px; bottom: 8px; width: 46px; height: 46px; display: grid; place-items: center; border-radius: 12px; background: rgba(12,16,24,.78); color: var(--gold); } .snap[data-x="busy"] ha-icon { animation: turn 1s linear infinite; } .cam.mv { border-color: var(--gold); } .cam em { position: absolute; inset: 0; display: grid; place-items: center; color: var(--mut); font-style: normal; font-size: 13px; }
.row { display: flex; align-items: center; gap: 7px; width: 100%; min-height: 30px; font-size: 13px; } .row ha-icon { --mdc-icon-size: 19px; color: var(--mut); } .row span { flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } .row b { font-weight: 600; font-size: 12px; color: var(--ok); } .row b.ok { width: 7px; height: 7px; border-radius: 50%; background: var(--ok); } .row.w b { color: var(--warn); } .row.u b { color: var(--mut); }
/* energy */
.en { height: 100%; display: grid; grid-template: auto minmax(0,1.5fr) minmax(0,1fr) / repeat(12, minmax(0,1fr)); gap: 12px; } .en > * { min-height: 0; }
.kp { grid-column: span 3; padding: 14px 18px; } .kp small { display: block; font-size: 13px; color: var(--mut); } .kp b { display: block; font-size: 34px; font-weight: 500; letter-spacing: -1px; line-height: 1.25; white-space: nowrap; } .kp b i { font-style: normal; font-size: 16px; color: var(--mut); letter-spacing: 0; } .kp span { font-size: 13px; color: #d3dae2; }
.en .big { grid-column: 1 / -1; } .en .us { grid-column: span 7; } .en .pl { grid-column: span 5; } .en .pan { display: flex; flex-direction: column; } .en .ph { flex: none; margin-bottom: 6px; } .en .ro { font-size: 14px; font-weight: 500; color: var(--ink); letter-spacing: 0; } .en .ph .tabs { padding: 3px; } .en .ph .tabs button { min-height: 38px; padding: 0 14px; font-size: 13px; }
.ct { flex: 1; min-height: 90px; display: grid; grid-template: minmax(0,1fr) 20px / 38px minmax(0,1fr); font-size: 11.5px; color: var(--mut); font-variant-numeric: tabular-nums; } .ax { position: relative; } .ax span { position: absolute; right: 8px; transform: translateY(50%); }
.pt { position: relative; display: flex; } .pt hr { position: absolute; left: 0; right: 0; margin: 0; border: 0; height: 1px; background: rgba(255,255,255,.1); } .bc { position: relative; flex: 1 1 0; min-width: 0; display: flex; align-items: flex-end; justify-content: center; } .bc i { width: min(24px, calc(100% - 2px)); min-height: 1px; border-radius: 4px 4px 0 0; background: var(--gold); } .bc.pa i { opacity: .45; } .bc.sel { background: rgba(255,255,255,.07); border-radius: 6px 6px 0 0; } .bc.sel i { background: #ffe9b0; }
.xl { grid-column: 2; display: flex; } .xl span { flex: 1 1 0; min-width: 0; display: flex; justify-content: center; align-items: flex-end; white-space: nowrap; }
.tb { display: grid; grid-template-columns: auto auto; justify-content: space-between; gap: 2px 16px; font-size: 14px; padding: 5px 0; border-bottom: 1px solid var(--line); } .en .fit { gap: 0; } .en .more { min-height: 32px; } .en .row { min-height: 36px; flex: none; font-size: 14px; } .en .row b, .en .row.on b { color: var(--ink); font-size: 14px; font-variant-numeric: tabular-nums; } .en .row em { font-style: normal; font-size: 12.5px; color: var(--mut); }
/* embedded cards */
.cards { height: 100%; display: grid; gap: 14px; grid-template-rows: minmax(0,1fr); } .cw { min-width: 0; min-height: 0; } .cc.panel { background: #36383d; } .cc.panel .emb { --ha-card-border-width: 0px; } .cw.fill .cc { height: 100%; } .cw.fill .emb { flex: 1; min-height: 0; } .cw.fill .emb > * { display: block; height: 100%; min-height: 0; } .cc { display: flex; flex-direction: column; gap: 12px; min-width: 0; } .cc h3 { margin: 4px 4px -4px; font-size: 17px; font-weight: 500; display: flex; align-items: center; gap: 9px; } .cc h3 ha-icon { --mdc-icon-size: 21px; color: var(--gold); }
.emb { --ha-card-background: rgba(54,56,61,.93); --card-background-color: #303338; --primary-background-color: #1b1f26; --secondary-background-color: #3b3e44; --ha-card-border-color: var(--line); --ha-card-border-radius: 17px; --primary-text-color: #edf1f6; --secondary-text-color: #a9b3bf; --primary-color: #f2ce78; --accent-color: #f2ce78; --divider-color: rgba(255,255,255,.12); --text-primary-color: #2a2112; --state-icon-color: #dfe5ec; --ha-font-family-body: "Dusk Sans", system-ui, sans-serif; --tile-color: #f2ce78; color: var(--ink); color-scheme: dark; min-width: 0; }
@media (prefers-reduced-motion: reduce) { * { transition: none !important; animation: none !important; } }
`;

/* Phones scroll; everything else always fits the screen. */
const PHONE = `
.app.phone { grid-template: minmax(64px,auto) minmax(0,1fr) auto / minmax(0,1fr); }
.top { padding: 6px 12px 6px 16px; gap: 8px; } .top h1 { font-size: 21px; } .top h1.gr { white-space: normal; line-height: 1.15; } .gr span { white-space: nowrap; } .ib { margin: 0 -6px; } .wx { gap: 5px; } .wx ha-icon { --mdc-icon-size: 21px; } .top .tt p { font-size: 12.5px; white-space: normal; } .wx, .ck b { font-size: 17px; } .ck span { font-size: 11px; } .top .tabs { display: none; } .main > .hc { display: block; max-width: none; } .main > .hc .emb { margin-bottom: 10px; width: auto; max-height: none; }
.rail { order: 3; flex-direction: row; margin: 0 8px 8px; padding: 5px; border-radius: 20px; } .nv { flex: 1 0 78px; min-height: 66px; max-height: none; font-size: 12.5px; gap: 6px; } .nv ha-icon { --mdc-icon-size: 29px; } .nv i { left: calc(50% + 7px); top: calc(50% - 30px); font-size: 12.5px; line-height: 20px; min-width: 20px; border-radius: 10px; } .nv.menu { margin: 0; flex: 0 0 70px; border: 0; }
.main { padding: 0 12px 12px; overflow: auto; } .home, .rooms, .clim, .secu { display: flex; flex-direction: column; height: auto; gap: 12px; } .home > *, .rooms > *, .clim > *, .secu > * { flex: none; min-width: 0; align-self: stretch; }
.hero { min-height: 292px; } .fc { grid-template-columns: repeat(6, minmax(0,1fr)); padding: 12px 6px; } .fc div { font-size: 12.5px; } .th:not(.mini) .rw { flex-wrap: wrap; row-gap: 10px; } .th:not(.mini) .rd { flex: 1 0 100%; } .fit, .zm { overflow: visible; height: auto; flex: none; } .secw, .cards, .cw.fill .cc { height: auto; } .cw.fill .emb, .cw.fill .emb > * { flex: none; height: var(--ph, auto); } .cards { grid-template-columns: minmax(0,1fr) !important; grid-template-rows: none; }
.doll.tall { height: 460px; } .bk { left: 12px; top: 12px; width: 50px; height: 50px; } .bk + .rs { left: 70px; max-width: calc(100% - 144px); } .lts { grid-template-columns: minmax(0,1fr) !important; } .lf { flex-direction: column-reverse; } .lsum { margin: 90px 0 0; } .doll { height: 300px; } .rs { left: 12px; top: 12px; font-size: 24px; min-height: 50px; max-width: calc(100% - 86px); } .ra { right: 12px; top: 12px; width: 50px; height: 50px; } .ri { left: 12px; bottom: 12px; } .pk { left: 0; right: 0; top: 70px; grid-template-columns: 1fr 1fr; padding: 10px; gap: 10px; } .det .col.duo { grid-template-columns: 1fr; } .wxl { min-height: 300px; }
.rp .fr > img { object-position: 50% 0; } .rp .mv { top: 0; translate: -50% 0; } .rp .fr.crop > img, .rp .fr.crop > .mv { inset: 0 auto auto 0; width: calc(10000% / var(--cw)); height: auto; max-width: none; translate: calc(var(--cx) * -1%) max(var(--cy) * -1%, 100cqh - 100%); } .cams { height: auto; grid-template-columns: 1fr; } .cam { aspect-ratio: 16/9; height: auto; } .drs { grid-template-columns: 1fr; } .row { min-height: 44px; font-size: 14px; } .grow { flex: none; } .mtabs { display: block !important; margin-bottom: 12px; } .mtabs .tabs { display: flex; } .mtabs button { flex: 1; justify-content: center; padding: 0 6px; }
.en { height: auto; grid-template: none; grid-template-columns: 1fr 1fr; } .kp { grid-column: span 1; padding: 12px 14px; } .kp b { font-size: 27px; } .en .big, .en .us, .en .pl { grid-column: 1 / -1; } .en .ct { height: 210px; flex: none; } .en .ph { flex-wrap: wrap; } .ov { padding: 12px; } .rb, .mini .rb { width: 44px; height: 44px; }
.onecam .pw { display: flex; flex-direction: column; align-items: center; } .onecam .pw .cam { align-self: stretch; } .onecam .pad { position: relative; right: auto; bottom: auto; width: 200px; margin: 14px auto 0; } .tk { position: relative; left: auto; bottom: auto; translate: none; margin-top: 14px; } .tvb { grid-template-columns: minmax(0, 1fr); gap: 12px; } .tvl, .tvr { gap: 11px; } .pad { width: 220px; } .tvk .b { min-height: 52px; } .pil button { height: 50px; } .tv .ph { margin-bottom: 8px; } .ov .panel.tv { padding: 10px 14px 14px; }
`.replace(/([^{}]+)\{/g, (_, s) => s.split(",").map((x) => (x.includes(".app.phone") ? x : ` .phone ${x.trim()}`)).join(",") + " {");

/* ---- pictures ---- */
/* Rooms are simple drawings, unless the option "picture_pack" names a folder with your own pictures: one per time of
   day with all lights off, plus one per lamp that holds only that lamp's light on black. The lamp pictures are laid
   over the room with "screen", which adds light to light. The pictures stay in your Home Assistant.
   A scene: {lamps: {slot: "words"}, near: {slot: {room, lights: "words"}}, own: [slots], tv, more, only, house}
   lamps: which lights belong to a slot (a regular expression; first match wins). own: the lamp pictures, if not all slots.
   near: light that falls in from a room next door without a door; room is that room's area id, first match wins.
   more: other versions of the picture, with the lamps that look different in them.
   spin: {name: {when?: "words", at: [left, top, width, height] in per cent of the picture, frames, time}}: a fan that turns
   while it is on. Without when it is the room's fan: any fan that isn't an air purifier or the like, or a switch called fan. Each picture and lamp needs a strip with the frames below each other: gym-day@name, gym+main@name. */
let ART = {}, pack = null;
const artUrls = new Map(); // file -> Promise of its address
export function usePack(p) {
  if (JSON.stringify(p) === JSON.stringify(pack)) return ART;
  pack = p;
  artUrls.clear();
  ART = Object.fromEntries(Object.entries(p?.scenes || {}).map(([k, a]) => [k, { ...a, lamps: Object.fromEntries(Object.entries(a.lamps || { main: "." }).map(([s, w]) => [s, new RegExp(w)])), near: Object.entries(a.near || {}).map(([s, n]) => [s, n.room, new RegExp(n.lights || ".")]) }]));
  return ART;
}
export const PHASES = ["day", "dawn", "dusk", "night"];
/** Every picture file a scene needs. */
export function artFiles(name) {
  const a = ART[name], own = [...(a.own || Object.keys(a.lamps).filter((k) => !a.only?.[k])), ...(a.tv ? ["tv"] : []), ...a.near.map(([s]) => s)];
  return [["", own], ...Object.entries(a.more || {})].flatMap(([v, l]) => [...PHASES.map((p) => `${name}${v}-${p}`), ...l.map((k) => `${name}${v}+${k}`)]);
}

/** The TV page: what doorbells and cameras reported lately, newest first: [{id, cam, type, t, ring}].
    tv_cameras (or the main cameras) say which cameras count. */
function tvReports(hass, cfg, now) {
  const only = cfg.tv_cameras || cfg.main_cameras, l = [];
  for (const id of eventIds(hass, cfg)) {
    const s = hass.states[id], t = Date.parse(s.state), type = s.attributes.event_type, cam = cameraOf(hass, cfg, id);
    if (!t || !type || ["package_stranded", "sound"].includes(type) || !cam || (only && !only.includes(cam)) || now - t <= -3e4) continue;
    l.push({ id, cam, type, t, ring: type === "ring" || type === "doorbell" });
  }
  return l.sort((a, b) => b.t - a.t);
}
/** The camera that fills the screen, or null. Only a doorbell does that; tv_hold is how long, in seconds. */
export function tvEvent(hass, cfg, now = Date.now()) {
  return tvReports(hass, cfg, now).find((e) => e.ring && now - e.t < (Number(cfg.tv_hold) || 90) * 1000) || null;
}
/** What cameras saw in the last five minutes, or less if tv_motion is shorter, for a message: the newest per camera. */
export function tvSeen(hass, cfg, now = Date.now(), max = 3) {
  const cams = new Set();
  return tvReports(hass, cfg, now).filter((e) => now - e.t < Math.min(5, Number(cfg.tv_motion) || 15) * 6e4 && !cams.has(e.cam) && cams.add(e.cam)).slice(0, max);
}
/** The pages for TVs in a dashboard: [{dash, path, title, room}]. */
export function tvPages(dash, config) {
  return (config?.views || []).map((v, i) => ({ v, i, card: (v.cards || []).find((x) => x.type === "custom:dusk-dashboard-card" && x.page === "tv") })).filter((x) => x.card)
    .map(({ v, i, card }) => ({ dash, path: v.path || String(i), title: v.title || "TV", room: card.room || "" }));
}
/** The page for a TV in this room: its own, else one that belongs to no room, else the first. */
export const tvPageFor = (pages, room) => pages?.find((p) => p.room && p.room === room) || pages?.find((p) => !p.room) || pages?.[0];
/** The cameras that saw something in the last minutes, newest first, for the camera page. */
export function tvCams(hass, cfg, now = Date.now()) {
  const cams = new Set();
  return tvReports(hass, cfg, now).filter((e) => now - e.t < (Number(cfg.tv_motion) || 15) * 6e4 && !cams.has(e.cam) && cams.add(e.cam)).slice(0, 3);
}
/** The pages of a TV take turns: the music, the house, the cameras. Music and cameras only when there is something to show. */
export function tvNext(page, has) {
  const order = ["music", "house", "cams"], at = order.indexOf(page);
  return [1, 2, 3].map((k) => order[(at + k) % 3]).find((p) => p === "house" || has[p]);
}
/** For how many seconds a page stays. */
export const tvStay = (page, has) => (page === "music" || (page === "house" && (!has.music || has.news)) ? 40 : 20);
/** Headlines for the TV: the latest of every source of the Feedreader integration, [{id, source, title, text, logo}]. Nothing that came in more than two days ago. */
export function tvNews(hass, cfg, now = Date.now()) {
  if (cfg.tv_news === false) return [];
  const logos = new Map(Object.entries(cfg.tv_logos || {}).map(([k, v]) => [k.trim().toLowerCase(), v])), logo = (n) => logos.get(n.toLowerCase()) || logos.get(n.split(" · ").pop().trim().toLowerCase()) || "";
  const plain = (x) => String(x || "").replace(/<[^>]*>/g, " ").replace(/&(#?\w+);/g, (m, k) => ({ amp: "&", quot: '"', apos: "'", lt: "<", gt: ">", nbsp: " " })[k] ?? (/^#\d+$/.test(k) ? String.fromCodePoint(Math.min(+k.slice(1), 0x10ffff)) : " ")).replace(/\s+/g, " ").trim(), had = new Set();
  const l = Object.keys(hass.states).filter((i) => dom(i) === "event" && hass.entities?.[i]?.platform === "feedreader" && !isHidden(hass, cfg, i)).sort().map((id) => {
    const s = hass.states[id], title = plain(s.attributes.title), text = plain(s.attributes.description).replace(/\s*(\[(…|\.{3})\]\s*)?The post .{5,300} appeared first on .*$/, (m, cut) => (cut ? " …" : "")).trim();
    const source = nameOf(hass, cfg, id, false);
    return { id, source, title, text: text === title ? "" : text, t: Date.parse(s.state), logo: logo(source) };
  }).filter((x) => x.title && now - x.t < 1728e5 && !had.has(x.title) && had.add(x.title));
  // a source may be called "Europe · BBC": the topics take turns
  const topics = {}, round = new Map(l.map((x) => { const k = x.source.split(" · ")[0]; topics[k] = (topics[k] || 0) + 1; return [x, topics[k]]; }));
  return l.sort((a, b) => round.get(a) - round.get(b));
}
/** The TV page: music in the room of the page (option "room"), or else of the TV that shows the page, {id, room, title, sub, pic, pos, len} or null; pos and len in seconds.
    When no TV shows it (the page in a browser), the rooms of all TVs that could count. */
export function tvMusic(hass, cfg, now = Date.now()) {
  const tvs = Object.keys(hass.states).filter((i) => dom(i) === "media_player").map((i) => ({ i, r: tvRemote(hass, cfg, i) })).filter((x) => x.r?.cast);
  const showing = tvs.filter((x) => x.r.shows), rooms = cfg.room ? [cfg.room] : (showing.length ? showing : tvs).map((x) => areaOf(hass, x.i)).filter(Boolean), own = tvs.flatMap((x) => [x.i, x.r.cast]);
  const id = Object.keys(hass.states).find((i) => dom(i) === "media_player" && hass.states[i].state === "playing" && hass.states[i].attributes.media_title && hass.states[i].attributes.device_class !== "tv" && !own.includes(i) && !isHidden(hass, cfg, i) && rooms.includes(areaOf(hass, i)));
  if (!id) return null;
  const a = hass.states[id].attributes, len = Number(a.media_duration) || 0, at = Date.parse(a.media_position_updated_at);
  return { id, room: hass.areas?.[areaOf(hass, id)]?.name || "", title: a.media_title, sub: a.media_artist || a.media_album_name || "", album: a.media_album_name || "", pic: a.entity_picture || "", len, pos: len && a.media_position != null ? Math.max(0, Math.min(len, Number(a.media_position) + (at ? (now - at) / 1000 : 0))) : null };
}
/** The next entries of all calendars. The same entry in two calendars is one line. */
export function agenda(lists, now, tz, max = 4) {
  const seen = new Set(), out = [];
  for (const e of lists.flat()) {
    const day = !!e?.start?.date, t = day ? zoned(`${e.start.date}T00:00:00`, tz) : Date.parse(e?.start?.dateTime), end = day ? zoned(`${e.end?.date || e.start.date}T00:00:00`, tz) : Date.parse(e?.end?.dateTime), key = `${t}${e?.summary}`;
    if (!t || (end || t) <= now || seen.has(key)) continue;
    seen.add(key);
    out.push({ t, day, name: e.summary || "Busy" });
  }
  return out.sort((a, b) => a.t - b.t).slice(0, max);
}

const KINDS = [["laundry", /laundry|utility room/], ["bath", /bath|toilet|wc|shower/], ["kitchen", /kitchen|pantry/], ["dining", /dining|breakfast/], ["gym", /gym|fitness|workout/], ["office", /office|study|desk/],
  ["garage", /garage|workshop/], ["media", /media|tv\b/], ["basement", /basement|theat|cinema|game room|rec room/], ["porch", /porch/], ["drive", /drive|front yard|carport/], ["patio", /patio|terrace|deck|balcon|veranda/], ["yard", /yard|garden|pool|outside/],
  ["hall", /entr|hall|foyer|stair|landing|corridor/], ["living", /living|family room|lounge|den\b|great room|sitting/], ["kid", /nursery|kid|child|[’'‘]s room/], ["bed", /bed|guest|suite/]];
const ROOM_ICON = { laundry: "mdi:washing-machine", bath: "mdi:shower-head", kitchen: "mdi:silverware-fork-knife", dining: "mdi:table-chair", gym: "mdi:dumbbell", office: "mdi:desk", garage: "mdi:garage-variant", media: "mdi:television", basement: "mdi:sofa-outline", porch: "mdi:door", drive: "mdi:car", patio: "mdi:grill-outline", yard: "mdi:tree-outline", hall: "mdi:stairs", living: "mdi:sofa-outline", kid: "mdi:teddy-bear", bed: "mdi:bed-outline" };
const OUTSIDE = ["porch", "drive", "patio", "yard"];
/** What kind of picture suits a room, from its name. */
export function roomKind(name, outdoor = false) {
  const n = String(name || "").toLowerCase(), k = KINDS.find(([, re]) => re.test(n))?.[0];
  return outdoor ? (["porch", "drive", "patio"].includes(k) ? k : "yard") : k || "living";
}
/** The scene of your own pictures for a room, "" for a drawing. Several scenes for children's rooms (kid…) take turns. */
export function sceneFor(floors, room, cfg = {}) {
  const own = cfg.pictures?.[room.id], k = roomKind(room.name, room.outdoor);
  if (ART[own]) return own;
  if (k !== "kid") return ART[k] ? k : "";
  const l = Object.keys(ART).filter((x) => x.startsWith("kid"));
  return l[floors.flatMap((f) => f.rooms).filter((r) => roomKind(r.name, r.outdoor) === "kid").findIndex((r) => r.id === room.id) % l.length] || "";
}
/** Which lamp of a picture a light is. */
export function lampOf(hass, cfg, scene, id) {
  const l = ART[scene].lamps, own = cfg.lamps?.[id];
  return own || Object.keys(l).find((k) => l[k].test(wordsOf(hass, cfg, id)));
}
const wordsOf = (hass, cfg, id) => `${nameOf(hass, cfg, id, false)} ${hass.states[id]?.attributes?.friendly_name || ""} ${id.split(".")[1].replace(/_/g, " ")}`.toLowerCase();
const glowOf = (st) => (st?.state !== "on" ? 0 : st.attributes?.brightness == null ? 1 : 0.3 + 0.7 * (st.attributes.brightness / 255));
const TV_OFF = [...GONE, "off", "standby"];
const NO_BLADES = /purif|diffus|humidif|aroma|scent|exhaust|extract|vent\b|ventilat|bath|\bhood\b|air ?clean|air quality|filter|heater|\bair\b/;
/** Is this the room's fan with blades, e.g. a ceiling fan? A fan entity, or a switch that is called one. */
export function isRoomFan(hass, cfg, id) {
  const d = dom(id), w = wordsOf(hass, cfg, id), e = hass.entities?.[id], v = hass.devices?.[e?.device_id];
  return (d === "fan" || (d === "switch" && /\bfan\b/.test(w))) && !NO_BLADES.test(`${w} ${v?.name_by_user || v?.name || ""} ${v?.model || ""}`.toLowerCase());
}
/** What turns in the picture right now: [{k, at, n, t, pics: [{f, o}]}], pics as in artOf. */
export function spinOf(hass, cfg, scene, room, pics) {
  return Object.entries(ART[scene]?.spin || {}).filter(([, x]) => {
    const w = x.when && new RegExp(x.when, "i");
    return room?.items.some((i) => ["fan", "switch"].includes(dom(i)) && hass.states[i]?.state === "on" && (w ? w.test(wordsOf(hass, cfg, i)) : isRoomFan(hass, cfg, i)));
  }).map(([k, x]) => ({ k, at: x.at, n: x.frames || 6, t: x.time || 0.2, pics: pics.map((p) => ({ f: `${p.f}@${k}`, o: p.o })) }));
}
/** The files to show, the room itself first, then one per lit lamp: [{f, o}]. garage: [open…] left to right. */
export function artOf(hass, cfg, floors, scene, room, phase, garage = []) {
  const a = ART[scene], on = {}, add = (k, o) => { if (k && o) on[k] = Math.max(on[k] || 0, o); };
  let v = "";
  if (a.house) {
    const lv = (f) => hass.floors?.[f.id]?.level ?? { basement: -1, first_floor: 1, second_floor: 2, attic: 3 }[f.id] ?? 1, ins = floors.filter((f) => !f.outdoor), top = Math.max(...ins.map(lv));
    for (const f of floors) for (const r of f.rooms) {
      if (!f.outdoor) { if (r.lit && roomKind(r.name) !== "garage") add(lv(f) < 0 ? "below" : ins.length > 1 && lv(f) === top ? "up" : "in", 0.9); continue; }
      const k = roomKind(r.name, true);
      for (const i of r.items) if (dom(i) === "light") add(k === "porch" ? "porch" : k === "drive" ? lampOf(hass, cfg, scene === "porch" && ART.drive ? "drive" : scene, i) : "", glowOf(hass.states[i]));
    }
  } else for (const i of room.items) {
    if (dom(i) === "light") { const k = lampOf(hass, cfg, scene, i); if (a.only?.[k] && !GONE.includes(hass.states[i].state)) v = a.only[k]; add(k, glowOf(hass.states[i])); }
    if (a.tv && dom(i) === "media_player" && !TV_OFF.includes(hass.states[i].state) && (hass.states[i].attributes.device_class === "tv" || /\btv\b|televis/i.test(`${nameOf(hass, cfg, i, false)} ${hass.states[i].attributes.friendly_name}`))) add("tv", 1);
  }
  if (a.near.length) for (const r of floors.flatMap((f) => f.rooms)) for (const i of r.items) {
    if (dom(i) === "light" && a.near.some((n) => n[1] === r.id)) add(a.near.find((n) => n[1] === r.id && n[2].test(wordsOf(hass, cfg, i)))?.[0], glowOf(hass.states[i]));
  }
  if (a.more?.sd) v = garage.length > 1 ? `${garage[0] ? "s" : ""}${garage[1] ? "d" : ""}` : garage[0] ? "d" : "";
  const has = artFiles(scene);
  return [{ f: `${scene}${v}-${phase}`, o: 1 }, ...Object.entries(on).map(([k, o]) => ({ f: [`${scene}${v}+${k}`, `${scene}+${k}`].find((x) => has.includes(x)), o })).filter((x) => x.f)];
}
/** The floors of the house as cut-open pictures, top floor first; empty without the option "floors" in picture_pack.
   A floor: {id: floor id, scene, name?, view?, box: [x0, y0, x1, y1] of what is visible, rooms: {area id: {lamp? or lamps?: {lamp: words}, at: [[x, y]…]}}}, in thousandths of the picture's width.
   view: [x, y, w, h] when a floor's pictures show more than the others, e.g. the garden around it. */
export const floorPack = () => (pack?.floors?.list?.length ? pack.floors : null);
/** The pictures of one floor: the floor itself, then one per room with a light on, as bright as its brightest lamp. */
export function floorArt(hass, cfg, floor, rooms, phase) {
  const out = [{ f: `${floor.scene}-${phase}`, o: 1 }];
  for (const [id, x] of Object.entries(floor.rooms || {})) {
    const on = {}, lamps = Object.entries(x.lamps || {}).map(([k, w]) => [k, new RegExp(w, "i")]);
    for (const i of rooms.find((r) => r.id === id)?.items || []) {
      if (dom(i) !== "light") continue;
      const k = lamps.find(([, w]) => w.test(wordsOf(hass, cfg, i)))?.[0] || x.lamp, o = glowOf(hass.states[i]);
      if (k && o) on[k] = Math.max(on[k] || 0, o);
    }
    for (const [k, o] of Object.entries(on)) out.push({ f: `${floor.scene}+${k}`, o });
  }
  return out;
}
/** Where each floor picture goes in a box of w x h: {x, y, s} with s = width of the picture. at: "" for the stack, or the floor that fills the box.
   The stack leans: every floor sits a step lower and further left than the one above. Narrow boxes (phones) lean less, so the house stays big. */
export function floorPlaces(list, w, h, at, pad = [16, 16, 16, 16], gap = 0.34, lean = 0.2) {
  const W = w - pad[1] - pad[3], H = h - pad[0] - pad[2], k = list.findIndex((f) => f.id === at), b = list.map((f) => f.box.map((v) => v / 1000));
  if (k >= 0) {
    const [x0, y0, x1, y1] = b[k], s = Math.min(W / (x1 - x0), H / (y1 - y0));
    return list.map((f, i) => ({ s, x: pad[3] + (W - s * (x1 + x0)) / 2 - (i - k) * w * 0.12, y: pad[0] + (H - s * (y1 + y0)) / 2 + (i - k) * h * 0.55 }));
  }
  const span = (d) => {
    const x0 = Math.min(...b.map((v, i) => v[0] - i * d)), x1 = Math.max(...b.map((v, i) => v[2] - i * d)), y0 = Math.min(...b.map((v, i) => v[1] + i * gap)), y1 = Math.max(...b.map((v, i) => v[3] + i * gap));
    return { d, x: (x0 + x1) / 2, y: (y0 + y1) / 2, sx: W / (x1 - x0), sy: H / (y1 - y0) };
  };
  let c = span(lean);
  while (c.sx < c.sy && c.d > lean * 0.35) c = span(c.d - lean * 0.05);
  const s = Math.min(c.sx, c.sy);
  return list.map((f, i) => ({ s, x: pad[3] + W / 2 - s * (c.x + i * c.d), y: pad[0] + H / 2 + s * (i * gap - c.y) }));
}
/** A picture's address. Home Assistant's media folder needs a login, so those are fetched with it. */
function artUrl(hass, f) {
  const u = `${pack.folder.replace(/\/$/, "")}/${encodeURIComponent(f)}.webp?v=${pack.version || 1}`;
  if (!u.startsWith("/media/")) return Promise.resolve(u);
  if (!artUrls.has(f)) {
    const p = hass.fetchWithAuth(u).then((r) => { if (!r.ok) throw new Error(r.status); return r.blob(); }).then((b) => URL.createObjectURL(b));
    p.catch(() => artUrls.get(f) === p && artUrls.delete(f));
    artUrls.set(f, p);
  }
  return artUrls.get(f);
}

/** A drawn room. lit: 0 (dark) to 1 (all lights on). Windows show the real time of day. */
export function roomSvg(kind, phase, lit = 0) {
  const c = SKY[phase] || SKY.dusk, r = rng(7), out = kind === "yard";
  const dark = { day: 0.16, dawn: 0.42, dusk: 0.56, night: 0.72 }[phase] * (1 - 0.72 * lit);
  const R = (x, y, w, h, fill, rx = 0, more = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${more}/>`;
  const P = (d, fill, more = "") => `<path d="${d}" fill="${fill}" ${more}/>`, E = (x, y, a, b, fill, o = 1) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${fill}" opacity="${o}"/>`;
  const shade = (x, y, w) => E(x + w / 2, y, w * 0.54, 13, "#000", 0.22);
  const plant = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${[-52, -34, -16, 0, 16, 34, 52].map((a) => `<ellipse cx="0" cy="-92" rx="11" ry="58" fill="${a % 4 ? "#5c7350" : "#4b6244"}" transform="rotate(${a} 0 -34)"/>`).join("")}${P("M-27 -42H27L20 6H-20Z", "#c9b79c")}</g>`;
  const frame = (x, y, w, h, a = "#8a7259") => R(x, y, w, h, "#3b3530", 2) + R(x + 6, y + 6, w - 12, h - 12, "#e9e2d6") + P(`M${x + 6} ${y + h - 6}L${x + w * 0.4} ${y + h * 0.45}L${x + w * 0.62} ${y + h * 0.7}L${x + w * 0.8} ${y + h * 0.5}L${x + w - 6} ${y + h * 0.72}V${y + h - 6}Z`, a);
  const lights = []; // [x, y, reach], drawn last so they glow over the dark
  const pendant = (x, y, w = 34) => { lights.push([x, y + 26, 190]); return R(x - 1.5, 0, 3, y, "#2c2723") + P(`M${x - w} ${y + 28}Q${x - w} ${y} ${x} ${y}T${x + w} ${y + 28}Z`, "#3a332d"); };
  const lamp = (x, y, h) => { lights.push([x, y - h, 170]); return R(x - 2.5, y - h, 5, h, "#3a332d") + E(x, y, 24, 6, "#3a332d") + P(`M${x - 19} ${y - h - 36}H${x + 19}L${x + 31} ${y - h + 8}H${x - 31}Z`, "#efe3cb"); };
  const table = (x, y, w, h, top = "#7d5a3f") => R(x, y, w, 13, top, 3) + R(x + 12, y + 13, 11, h, "#5f4430") + R(x + w - 23, y + 13, 11, h, "#5f4430");
  const sofa = (x, y, w, a = "#d8cfc0", b = "#c7bdab") => shade(x, y + 128, w) + R(x + 16, y, w - 32, 90, a, 20) + R(x, y + 34, 50, 90, b, 18) + R(x + w - 50, y + 34, 50, 90, b, 18) + R(x + 42, y + 62, (w - 90) / 2, 46, "#e6dece", 10) + R(x + 48 + (w - 90) / 2, y + 62, (w - 90) / 2, 46, "#e6dece", 10) + R(x + 34, y + 104, w - 68, 20, b, 5) + `<g transform="rotate(-9 ${x + 86} ${y + 48})">${R(x + 62, y + 24, 50, 46, "#a4623f", 9)}</g><g transform="rotate(8 ${x + w - 90} ${y + 48})">${R(x + w - 114, y + 25, 50, 46, "#7d8b76", 9)}</g>`;
  const win = (x, y, w, h, n = 2) => [`<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${R(0, 0, w, h, "url(#rSky)")}${P(`M0 ${h * 0.66}Q${w * 0.3} ${h * 0.5} ${w * 0.55} ${h * 0.62}T${w} ${h * 0.56}V${h}H0Z`, c.far)}${Array.from({ length: Math.round(w / 34) }, (_, i) => pine(Math.round(i * 36 + r() * 16), h + 6, h * (0.34 + r() * 0.3), c.near, r)).join("")}${phase === "night" ? Array.from({ length: 14 }, () => `<circle cx="${(r() * w).toFixed(0)}" cy="${(r() * h * 0.45).toFixed(0)}" r="1.1" fill="#fff" opacity=".7"/>`).join("") : ""}</svg>`
    + Array.from({ length: n - 1 }, (_, i) => R(x + (w * (i + 1)) / n - 3, y, 6, h, "#ece6da")).join("") + R(x, y + h * 0.3, w, 4, "#ece6da"), `<rect x="${x - 7}" y="${y - 7}" width="${w + 14}" height="${h + 14}" fill="none" stroke="#ece6da" stroke-width="13"/>` + R(x - 20, y + h + 10, w + 40, 12, "#ddd5c7", 2)];
  let wins = [], wall = "#cfc6b8", floor = "#a98865", body = "";
  const rug = (y = 640, w = 285) => E(400, y, w, 56, "#d9cdb9") + E(400, y, w - 22, 45, "#c9bba3");
  if (kind === "bed") {
    wins = [win(80, 170, 150, 210)]; wall = "#c3c5c6";
    body = rug(660) + frame(385, 150, 92, 116) + frame(497, 150, 92, 116, "#6f8291") + R(290, 330, 380, 190, "#8d7058", 16) + shade(282, 668, 396) + R(284, 470, 392, 190, "#efe9df", 16) + R(318, 432, 142, 66, "#fbf8f2", 17) + R(498, 432, 142, 66, "#fbf8f2", 17) + P("M284 540Q480 512 676 540V648Q676 664 660 664H300Q284 664 284 648Z", "#8b9aa5") + R(284, 532, 392, 24, "#dfe3e5", 6) + table(688, 540, 92, 86) + table(178, 540, 92, 86) + lamp(224, 540, 46) + lamp(734, 540, 46);
  } else if (kind === "kitchen") {
    wins = [win(300, 180, 210, 150)]; wall = "#d9d3c8"; floor = "#b59570";
    body = R(40, 130, 220, 160, "#8d9b8f", 4) + R(550, 130, 210, 160, "#8d9b8f", 4) + [113, 186, 620, 690].map((x) => R(x, 130, 2, 160, "#000", 0, 'opacity=".25"')).join("") + R(0, 430, 800, 150, "#8d9b8f") + R(0, 416, 800, 17, "#f1ede5") + R(590, 434, 130, 128, "#3d4145", 4) + R(604, 474, 102, 62, "#1c1f22", 4) + [0, 1, 2, 3].map((i) => E(616 + i * 26, 451, 6, 6, "#c9c9c9")).join("") + P("M395 416V372Q395 352 415 352T435 372", "none", 'stroke="#9a9a96" stroke-width="7"') + shade(140, 706, 520) + R(150, 548, 500, 158, "#efeae1", 4) + R(126, 532, 548, 20, "#5f4430", 4) + E(330, 520, 52, 16, "#a4623f") + [305, 330, 352].map((x, i) => E(x, 508 - (i % 2) * 5, 15, 14, ["#c8553d", "#d9a441", "#8aa05a"][i])).join("") + plant(560, 532, 0.6) + pendant(260, 190) + pendant(400, 190) + pendant(540, 190);
  } else if (kind === "dining") {
    wins = [win(110, 160, 250, 230, 3)];
    const chair = (x) => R(x, 446, 70, 112, "#6d5a49", 12) + R(x + 4, 548, 62, 18, "#cabda8", 5) + R(x + 6, 566, 8, 78, "#4d3b2d") + R(x + 56, 566, 8, 78, "#4d3b2d");
    body = rug(662, 330) + frame(500, 170, 180, 130) + [150, 270, 460, 580].map(chair).join("") + shade(110, 690, 580) + R(110, 520, 580, 20, "#7d5a3f", 5) + R(170, 540, 22, 146, "#5f4430") + R(608, 540, 22, 146, "#5f4430") + plant(400, 518, 0.7) + [220, 530].map((x) => E(x, 517, 40, 7, "#f4f0e8")).join("") + pendant(330, 200, 48) + pendant(470, 200, 48);
  } else if (kind === "gym") {
    wins = [win(90, 160, 260, 210, 3)]; wall = "#b9bcc0"; floor = "#5a5d62";
    body = R(430, 130, 300, 300, "#d7dfe4", 4) + P("M450 430L620 130H680L510 430Z", "#fff", 'opacity=".35"') + shade(80, 668, 300) + P("M90 648L330 612L372 628L372 650L110 668Z", "#2b2e33") + R(330, 420, 13, 210, "#3b3f45", 4, 'transform="rotate(9 336 520)"') + R(292, 408, 86, 46, "#1f2226", 7) + R(301, 415, 68, 30, "#6fa7bd", 3) + shade(440, 640, 270) + [0, 1].map((k) => R(440, 500 + k * 74, 270, 10, "#3b3f45", 3) + [0, 1, 2].map((i) => { const x = 456 + i * 86, y = 480 + k * 74; return R(x, y, 18, 22, "#24272b", 4) + R(x + 44, y, 18, 22, "#24272b", 4) + R(x + 18, y + 8, 26, 6, "#9a9da2"); }).join("")).join("") + R(452, 500, 9, 140, "#3b3f45") + R(690, 500, 9, 140, "#3b3f45") + pendant(400, 90, 60);
  } else if (kind === "office") {
    wins = [win(110, 160, 230, 210)];
    body = rug(666) + [0, 1, 2].map((k) => R(560, 170 + k * 74, 190, 9, "#6d4f38") + Array.from({ length: 9 }, (_, i) => R(568 + i * 17, 170 + k * 74 - 34 - (i * 7 + k * 5) % 16, 13, 34 + (i * 7 + k * 5) % 16, ["#8a5a44", "#5f7480", "#c9b27c", "#6e7f62", "#a9a295"][(i + k) % 5])).join("")).join("") + shade(180, 664, 470) + R(180, 500, 470, 18, "#7d5a3f", 4) + R(200, 518, 14, 142, "#4a4038") + R(616, 518, 14, 142, "#4a4038") + R(300, 364, 200, 118, "#23272d", 8) + R(309, 373, 182, 98, "#5d7f95", 3) + R(392, 480, 16, 16, "#23272d") + R(360, 494, 80, 7, "#23272d", 3) + R(350, 560, 108, 92, "#3c4148", 24) + R(396, 648, 14, 36, "#2a2d31") + E(403, 690, 52, 9, "#2a2d31") + lamp(585, 500, 78) + plant(92, 640, 1.1);
  } else if (kind === "bath") {
    wins = [win(90, 160, 150, 170)]; wall = "#cfd6d6"; floor = "#a7adad";
    body = Array.from({ length: 7 }, (_, i) => R(0, 330 + i * 34, 800, 1.5, "#fff", 0, 'opacity=".4"')).join("") + R(480, 170, 220, 210, "#dfe9ec", 110) + R(440, 470, 300, 150, "#7d6350", 5) + R(430, 454, 320, 20, "#f3f1ec", 4) + E(590, 452, 66, 14, "#fff") + R(586, 414, 9, 34, "#b9b4a6", 4) + R(589, 540, 3, 60, "#4d3b2d") + shade(60, 676, 330) + P("M60 520H390L372 652Q368 670 350 670H100Q82 670 78 652Z", "#fbfaf7") + R(48, 508, 354, 18, "#fff", 9) + P("M112 508V466Q112 448 130 448H146", "none", 'stroke="#b9b4a6" stroke-width="8"') + pendant(590, 100, 30) + plant(415, 454, 0.4);
  } else if (kind === "garage") {
    wall = "#bdbcb8"; floor = "#8b8d8e";
    body = R(70, 180, 470, 340, "#d9d6cf", 3) + [0, 1, 2, 3].map((i) => R(70, 262 + i * 84, 470, 3, "#000", 0, 'opacity=".2"') + [0, 1, 2, 3].map((k) => R(84 + k * 114, 194 + i * 84, 100, 56, "#000", 3, 'opacity=".05"')).join("")).join("") + [0, 1, 2].map((k) => R(590, 230 + k * 100, 180, 9, "#6d4f38") + R(604, 186 + k * 100, 60, 44, ["#a4623f", "#5f7480", "#8a7a5c"][k], 4) + R(680, 196 + k * 100, 70, 34, ["#c9b27c", "#6e7f62", "#5d6067"][k], 4)).join("") + shade(110, 676, 420) + P("M112 640Q104 560 150 552L196 470Q206 452 232 452H408Q434 452 444 470L490 552Q536 560 528 640Z", "#3f5668") + P("M212 540L240 482Q244 474 254 474H386Q396 474 400 482L428 540Z", "#a9c0cc") + R(124, 582, 68, 26, "#e9e4d6", 12) + R(448, 582, 68, 26, "#e9e4d6", 12) + R(228, 588, 184, 34, "#27343f", 8) + R(132, 636, 68, 44, "#202327", 10) + R(440, 636, 68, 44, "#202327", 10) + pendant(320, 80, 90);
  } else if (kind === "media") {
    wall = "#7a746f"; floor = "#6b5444";
    body = R(190, 170, 420, 236, "#15181c", 6) + R(200, 180, 400, 216, "url(#rSky)", 2) + P("M200 330Q320 270 420 320T600 296V396H200Z", c.far) + [[80, "#3a3633"], [660, "#3a3633"]].map(([x, f]) => R(x, 250, 58, 190, f, 5) + E(x + 29, 296, 19, 19, "#17191c") + E(x + 29, 370, 24, 24, "#17191c")).join("") + R(150, 440, 500, 50, "#4d3b2d", 5) + rug(610, 330) + sofa(110, 556, 580, "#5f656d", "#535962") + lamp(738, 640, 170) + (lights.push([400, 160, 260]), "");
  } else if (kind === "hall") {
    wins = [win(500, 170, 130, 300)]; floor = "#b08d68";
    body = R(200, 170, 180, 410, "#ece6da") + R(214, 184, 152, 396, "#8a5a3c", 3) + R(238, 212, 104, 130, "url(#rSky)", 3) + R(238, 372, 104, 170, "#000", 3, 'opacity=".14"') + E(350, 400, 8, 8, "#d9c48c") + E(290, 640, 190, 30, "#a4623f") + E(290, 640, 168, 22, "#b9775a") + R(60, 380, 90, 10, "#6d4f38") + [74, 104, 134].map((x, i) => R(x, 390, 5, 16, "#3a332d") + P(`M${x - 14} 406H${x + 18}L${x + 22} ${510 + i * 8}H${x - 18}Z`, ["#5f7480", "#a4623f", "#6e7f62"][i])).join("") + shade(470, 660, 220) + table(470, 540, 220, 110) + lamp(648, 540, 60) + plant(520, 540, 0.65) + pendant(290, 90, 42);
  } else if (out) {
    lights.push([240, 250, 200], [560, 250, 200]);
    body = "";
  } else {
    wins = [win(110, 160, 150, 220), win(290, 160, 220, 220, 3), win(540, 160, 150, 220)];
    body = rug() + sofa(150, 420, 480) + lamp(92, 600, 230) + plant(716, 610, 1.35) + shade(270, 690, 260) + R(260, 600, 280, 20, "#7d5a3f", 6) + R(282, 620, 14, 66, "#5f4430") + R(504, 620, 14, 66, "#5f4430") + E(390, 596, 42, 11, "#5f4430") + R(450, 588, 62, 7, "#e9e2d6", 2) + R(454, 581, 54, 7, "#5f7480", 2);
  }
  const defs = `<defs><linearGradient id="rSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.sky[0]}"/><stop offset=".45" stop-color="${c.sky[1]}"/><stop offset=".85" stop-color="${c.sky[2]}"/></linearGradient><radialGradient id="rGl"><stop offset="0" stop-color="#ffdf9e" stop-opacity=".85"/><stop offset=".25" stop-color="#ffc56b" stop-opacity=".4"/><stop offset="1" stop-color="#ffb04a" stop-opacity="0"/></radialGradient><linearGradient id="rEdge" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".5"/><stop offset=".26" stop-color="#000" stop-opacity="0"/><stop offset=".78" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></linearGradient></defs>`;
  const glow = lit ? lights.map(([x, y, s]) => `<circle cx="${x}" cy="${y}" r="${s}" fill="url(#rGl)" opacity="${(0.45 + 0.55 * lit).toFixed(2)}"/>${E(x, y, out ? 5 : 13, out ? 6 : 8, "#fff3d2")}`).join("") : "";
  const head = `<svg viewBox="0 0 800 740" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${defs}`;
  if (out) { // terrace with a table, garden and a string of lights
    const bulbs = Array.from({ length: 15 }, (_, i) => { const x = 20 + i * 54, y = 236 + 34 * Math.sin((i / 14) * Math.PI * 2 - Math.PI / 2) ** 2; return `<circle cx="${x}" cy="${y.toFixed(0)}" r="5.5" fill="${lit ? "#ffe9b8" : "#8d8a80"}"/>`; }).join("");
    return `${head}${R(0, 0, 800, 740, "url(#rSky)")}${phase === "night" || phase === "dusk" ? Array.from({ length: 50 }, () => `<circle cx="${(r() * 800).toFixed(0)}" cy="${(r() * 230).toFixed(0)}" r="1.1" fill="#fff" opacity="${(r() * 0.8).toFixed(2)}"/>`).join("") : ""}${P("M0 380Q200 320 420 366T800 340V740H0Z", c.far)}${Array.from({ length: 13 }, (_, i) => pine(Math.round(i * 66 + r() * 26), 486, 150 + r() * 130, c.near, r)).join("")}${R(0, 470, 800, 270, c.grass)}
      ${P("M0 590H800V740H0Z", "#9a7a5c")}${Array.from({ length: 6 }, (_, i) => R(0, 590 + i * 26, 800, 2, "#000", 0, 'opacity=".22"')).join("")}${R(396, 330, 8, 270, "#5f4430")}${P("M220 372Q400 250 580 372Z", "#c9b79c")}${P("M220 372Q400 340 580 372L560 384Q400 354 240 384Z", "#a8957a")}${shade(250, 684, 300)}${table(250, 560, 300, 112, "#8a6a4c")}${[150, 580].map((x) => R(x, 500, 72, 100, "#6d5a49", 10) + R(x, 594, 72, 16, "#cabda8", 4) + R(x + 6, 610, 8, 66, "#4d3b2d") + R(x + 58, 610, 8, 66, "#4d3b2d")).join("")}${plant(700, 700, 1.2)}${plant(80, 700, 1.1)}
      ${R(0, 0, 800, 740, "#060a14", 0, `opacity="${(dark * 0.55).toFixed(2)}"`)}<path d="M0 236Q200 310 400 236T800 236" stroke="#2c2723" stroke-width="2" fill="none" opacity=".7"/>${bulbs}${glow}${R(0, 0, 800, 740, "url(#rEdge)")}</svg>`;
  }
  return `${head}${R(0, 0, 800, 560, wall)}${R(0, 0, 800, 62, "#e6dfd3")}${R(0, 58, 800, 8, "#000", 0, 'opacity=".12"')}${R(0, 536, 800, 26, "#e6dfd3")}${R(0, 560, 800, 180, floor)}${Array.from({ length: 6 }, (_, i) => R(0, 562 + i * i * 6, 800, 1.6, "#000", 0, 'opacity=".16"')).join("")}
    ${wins.map((w) => w[0] + w[1]).join("")}<g>${body}</g>${R(0, 0, 800, 740, "#070b16", 0, `opacity="${dark.toFixed(2)}"`)}${lit ? R(0, 0, 800, 740, "#ffb35a", 0, `opacity="${(0.13 * lit).toFixed(2)}"`) : ""}${glow}${R(0, 0, 800, 740, "url(#rEdge)")}</svg>`;
}


/* ---- energy ---- */
/** Date and hour in the home's own time zone, whatever the browser's is. */
export function localParts(ms, tz) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" }).formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
  return { day: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour) };
}

const dim = (m) => new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7), 0)).getUTCDate();
const sum = (l) => l.reduce((a, x) => a + x.v, 0);

/** Days, months and the usual day from recorder statistics. A last day without its evening is "partial" and left out of averages and comparisons. */
export function energyView(dayRows, hourRows, tz) {
  const days = (dayRows || []).filter((x) => x.change != null).map((x) => ({ k: localParts(x.start, tz).day, v: Math.max(0, x.change) }));
  if (!days.length) return null;
  const lastH = hourRows?.length ? localParts(hourRows.at(-1).start, tz) : null, last = days.at(-1);
  if (lastH && lastH.day === last.k && lastH.hour < 23) last.partial = true;
  const full = days.filter((d) => !d.partial), months = [];
  for (const d of days) {
    const k = d.k.slice(0, 7);
    if (months.at(-1)?.k !== k) months.push({ k, v: 0, n: 0 });
    const m = months.at(-1);
    m.v += d.v; m.n += 1;
  }
  for (const m of months) m.partial = m.n < dim(m.k) || (m === months.at(-1) && !!last.partial);
  const end = full.at(-1), cur = end && full.filter((d) => d.k.startsWith(end.k.slice(0, 7))), res = { days, months, last: end, partial: last.partial ? last : null };
  if (end) {
    const m = end.k.slice(0, 7), dd = +end.k.slice(8), pm = new Date(Date.UTC(+m.slice(0, 4), +m.slice(5) - 2, 1)).toISOString().slice(0, 7);
    const upto = Math.min(dd, dim(pm)), prev = full.filter((d) => d.k.startsWith(pm) && +d.k.slice(8) <= upto), same = cur.filter((d) => +d.k.slice(8) <= upto), w = full.slice(-7);
    res.month = sum(cur);
    res.avg = sum(full.slice(-30)) / Math.min(30, full.length);
    if (prev.length === upto && same.length === upto && sum(prev) > 0) res.compare = { pct: Math.round((sum(same) / sum(prev) - 1) * 100), month: pm, day: upto };
    if (cur.length === dd) res.expect = res.month + (sum(w) / w.length) * (dim(m) - dd);
  }
  if (hourRows?.length) {
    const h = Array.from({ length: 24 }, () => []);
    for (const x of hourRows) if (x.change != null) h[localParts(x.start, tz).hour].push(Math.max(0, x.change));
    if (h.every((l) => l.length)) res.hours = h.map((l, i) => ({ k: i, v: l.reduce((a, b) => a + b, 0) / l.length }));
  }
  return res;
}

/** Round axis top and its lines: 42 -> 60 in steps of 20. */
export function axis(max) {
  const raw = (max || 1) / 3, p = 10 ** Math.floor(Math.log10(raw)), step = [1, 2, 2.5, 5, 10].map((x) => x * p).find((x) => x >= raw - 1e-9);
  const n = Math.max(1, Math.ceil((max || 1) / step - 1e-9));
  return { top: step * n, ticks: Array.from({ length: n + 1 }, (_, i) => +(step * i).toFixed(6)) };
}

/** The button that takes a fresh picture with this camera, or with the same lens ("..._view_1") of it. */
export function snapButton(hass, cam) {
  const e = hass.entities || {}, dev = e[cam]?.device_id, lens = (i) => i.match(/_view_(\d+)$/)?.[1] || "";
  if (!dev) return null;
  return Object.keys(hass.states).find((i) => dom(i) === "button" && e[i]?.device_id === dev && !away(hass, i) && lens(i) === lens(cam)
    && /^(take_screenshot|take_snapshot|take_picture)/.test(e[i].translation_key || i.split(".")[1].match(/take_(screenshot|snapshot|picture)/)?.[0] || "")) || null;
}

/** The buttons that move this camera, {up, down, left, right}. A device with a fixed and a moving lens ("..._view_1") moves only the second. Null when it can't move. */
export function ptzOf(hass, cam) {
  const e = hass.entities || {}, dev = e[cam]?.device_id, lens = /_view_\d+$/, out = {};
  if (!dev || dom(cam) !== "camera") return null;
  const ids = Object.keys(hass.states).filter((i) => e[i]?.device_id === dev);
  if (!lens.test(cam) && ids.some((i) => dom(i) === "camera" && lens.test(i))) return null;
  for (const i of ids) {
    const k = dom(i) === "button" && !away(hass, i) && { tilt_up: "up", tilt_down: "down", pan_left: "left", pan_right: "right" }[e[i].translation_key];
    if (k) out[k] = i;
  }
  return Object.keys(out).length ? out : null;
}

/** Columns that give n cameras the biggest 16:9 pictures in a w x h space. */
export function bestCols(n, w, h) {
  let best = 1, size = 0;
  for (let c = 1; c <= n; c++) {
    const s = Math.min(w / c / 16, h / Math.ceil(n / c) / 9);
    if (s > size + 0.01) { size = s; best = c; }
  }
  return best;
}

/* ================================================================== */
/* The card                                                           */
/* ================================================================== */
const WX = { sunny: "weather-sunny", "clear-night": "weather-night", cloudy: "weather-cloudy", partlycloudy: "weather-partly-cloudy", rainy: "weather-rainy", pouring: "weather-pouring", snowy: "weather-snowy", "snowy-rainy": "weather-snowy-rainy", fog: "weather-fog", hail: "weather-hail", lightning: "weather-lightning", "lightning-rainy": "weather-lightning-rainy", windy: "weather-windy", "windy-variant": "weather-windy-variant", exceptional: "alert-circle-outline" };
const ICON = { light: "mdi:lightbulb-outline", fan: "mdi:fan", media_player: "mdi:speaker", cover: "mdi:garage-variant", lock: "mdi:lock-outline", valve: "mdi:sprinkler-variant", vacuum: "mdi:robot-vacuum", lawn_mower: "mdi:robot-mower-outline", switch: "mdi:toggle-switch-outline", input_boolean: "mdi:toggle-switch-outline", humidifier: "mdi:air-humidifier", script: "mdi:play-circle-outline" };
const hourName = (h) => `${h % 12 || 12} ${h < 12 ? "AM" : "PM"}`;
const ic = (n) => `<ha-icon icon="${esc(n)}"></ha-icon>`;
let frame = []; // the parts of Home Assistant that are hidden: [element, css]
const live = new Set(); // Dusk pages on screen
const NOTES = "Notifications";
const TV = "tv:"; // in front of the entity, when the remote is what is open
const CAM = "cam:"; // the same for a camera
const TALK_MAX = 120000; // a microphone left on by a tap turns itself off
/** What the talk button says: the microphone's state ("off", "connecting", "on", "denied") and whether it is being held. */
export const talkText = (state, held) => ({
  connecting: ["mdi:loading", "Connecting…", held ? "Keep holding" : "One moment"],
  on: ["mdi:microphone", "Talking", held ? "Let go to stop" : "Tap to stop"],
  denied: ["mdi:microphone-off", "No microphone", "Tap for help"],
}[state] || ["mdi:microphone", "Hold to talk", "or tap once"]);
/** Letting go: a short tap leaves the microphone on, holding ends with the finger. Anything that isn't a clean release turns it off. */
export const talkStays = (ms, clean) => clean && ms < 400;
/** The first element with this name inside another, through all shadow roots. */
const deep = (n, name) => { for (const c of [...(n.shadowRoot?.children || []), ...(n.children || [])]) { const v = c.localName === name ? c : deep(c, name); if (v) return v; } return null; };
const TALK = `<div class="tk" data-s="off" hidden><button class="rb" data-a="sound" aria-label="Sound on" aria-pressed="false">${ic("mdi:volume-off")}</button><button class="mic" data-a="talk" aria-label="Talk" aria-pressed="false">${ic("mdi:microphone")}</button><div class="tx" aria-live="polite"><b>Hold to talk</b><span>or tap once</span></div></div>`;
const boards = {}; // dashboard path -> {views, shared, tvs}, one copy for all pages

/* Swiping between pages: the next page follows the finger beside this one; menu, clock and background stand still.
   Home Assistant only keeps one view, so the page being left waits in a layer below until the swipe is decided. */
let film = null;
/** What a finished sideways drag means. dx and speed (px/ms) count towards the next page; w = width of the page. */
export const swipeDone = (dx, speed, w) => dx > w * 0.25 || (dx > 30 && speed > 0.45);
/** The page beside this one: dir 1 = next, -1 = previous; undefined at the ends. */
export const neighbour = (views, at, dir) => views[Math.max(0, views.findIndex((v) => v.path === at)) + dir];
/** Things that need the finger themselves: sliders, text, maps, drawing boards, rows that scroll sideways. */
function ownsSwipe(path, card) {
  for (const n of path) {
    if (n === card) return false;
    if (n?.nodeType !== 1) continue;
    if (/^(INPUT|TEXTAREA|SELECT|CANVAS|IFRAME|HA-MAP|HA-CODE-EDITOR)$/.test(n.tagName) || n.tagName.includes("SLIDER") || n.getAttribute("role") === "slider" || n.isContentEditable || n.hasAttribute("data-noswipe") || n.hasAttribute("data-panel-noswipe")) return true;
    if (n.scrollWidth > n.clientWidth + 2 && /auto|scroll/.test(getComputedStyle(n).overflowX)) return true;
  }
  return false;
}
class Film {
  constructor(card, dir, to) {
    Object.assign(this, { old: card, dir, to, dx: 0, w: card.shadowRoot.querySelector(".main").getBoundingClientRect().width, view: card._up(card, "hui-view"), box: card._root()?.shadowRoot });
    card.toggleAttribute("slide", true);
    if (!to || !this.view || !this.box) { this.to = null; return; } // first or last page: it only gives a little
    this.under = document.createElement("div");
    this.under.style.cssText = "position:fixed;inset:0;z-index:0;overflow:hidden;pointer-events:none";
    this.box.insertBefore(this.under, this.box.firstChild);
    this.fail = setTimeout(() => this.page || this.end(), 2000); // the other page never came
    history.pushState(null, "", `/${card._base}/${to.path}`);
    window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
  }
  left() { queueMicrotask(() => { if (film === this && !this.back && !this.view.isConnected) this.under.appendChild(this.view); }); } // before the next paint
  arrive(card) {
    if (this.back) return card === this.old && this.end();
    if (this.page || card === this.old) return;
    this.page = card;
    card.toggleAttribute("slide", true);
    card.toggleAttribute("guest", true);
    this.paint();
    if (this.wait != null) requestAnimationFrame(() => requestAnimationFrame(() => this.settle(this.wait)));
  }
  paint() {
    const put = (c, x) => { const z = Number(c.shadowRoot.querySelector(".app")?.style.zoom) || 1; c.style.setProperty("--sx", `${x / z}px`); c.style.setProperty("--sc", `${Math.max(0, -x) / z}px`); };
    put(this.old, this.dx);
    if (this.page) put(this.page, this.dx + this.dir * this.w);
    const k = Math.min(1, Math.abs(this.dx) / this.w);
    this.old.style.setProperty("--so", this.to ? Math.max(0, 1 - 2 * k) : 1);
    this.page?.style.setProperty("--so", Math.max(0, 2 * k - 1));
  }
  drag(dx) { this.dx = (this.dir > 0 ? Math.min(0, dx) : Math.max(0, dx)) * (this.to ? 1 : 0.25); this.paint(); }
  settle(go) {
    if (this.to && !this.page) { this.wait = go; return; }
    const cards = [this.old, this.page].filter(Boolean), ms = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 280;
    cards.forEach((c) => c.toggleAttribute("settle", true));
    this.dx = go && this.to ? -this.dir * this.w : 0;
    this.paint();
    setTimeout(() => {
      if (!this.to) return this.end();
      if (go) { this.page.removeAttribute("guest"); setTimeout(() => this.end(), 320); return; } // its background fades in over the old one
      this.back = true; // sprang back: Home Assistant takes the old page in again
      history.back();
      setTimeout(() => film === this && this.end(), 900);
    }, ms + 20);
  }
  end() {
    if (film !== this) return;
    film = null;
    clearTimeout(this.fail);
    this.under?.remove();
    for (const c of [this.old, this.page]) if (c) { ["slide", "guest", "settle"].forEach((a) => c.removeAttribute(a)); ["--sx", "--sc", "--so"].forEach((v) => c.style.removeProperty(v)); }
    for (const c of live) c._draw();
  }
}

class DuskDashboardCard extends Base {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._slots = {};
    this._pend = {};
    this._emb = [];
  }

  static getStubConfig() { return { page: "home" }; }
  getCardSize() { return 12; }

  setConfig(config) {
    const pages = ["home", "rooms", "lights", "climate", "security", "energy", "cards", "tv"];
    if (!pages.includes(config?.page || "home")) throw new Error(`'page' must be one of: ${pages.join(", ")}`);
    this._own = { page: "home", ...config };
    this._built = false;
    this._mix();
    if (this.isConnected) this._draw();
  }

  _mix() {
    const s = boards[this._base]?.shared || {};
    this.c = { ...s, ...this._own };
    if (this.c.picture_pack) usePack(this.c.picture_pack);
  }

  set hass(h) {
    setHouseZone(h);
    const first = !this._hass;
    this._hass = h;
    for (const e of this._emb) e.hass = h;
    if (first) this._draw();
    else if (!this._raf) this._raf = requestAnimationFrame(() => { this._raf = null; this._draw(); });
  }
  get hass() { return this._hass; }

  connectedCallback() {
    this._base = this._own?.dashboard || location.pathname.split("/")[1]; // on a TV the address says nothing about the dashboard
    this._clock = setInterval(() => this._draw(), 10000);
    this._ro && this.shadowRoot.querySelectorAll(".emb").forEach((x) => this._ro.observe(x));
    this._camT = setInterval(() => this._cams(), 20000);
    this._fit = () => this._size();
    window.addEventListener("resize", this._fit);
    this._ev = (ev) => { // from Dusk Companion: a room was asked for, or nobody touched the screen for a while
      this._hash = ev.type === "dusk-show" ? null : this._hash;
      this._all = null;
      this._pick = false;
      if (ev.type === "dusk-reset") this._tab = null;
      this._draw();
    };
    for (const e of ["dusk-show", "dusk-reset"]) window.addEventListener(e, this._ev);
    document.addEventListener("visibilitychange", this._quiet ||= () => { if (document.hidden) this._talk(false); }); // never talk from a screen nobody sees
    live.add(this);
    if (typeof ResizeObserver !== "undefined") {
      this._wo = new ResizeObserver(() => { if (this.clientWidth !== this._w) this._size(); });
      this._wo.observe(this);
    }
    if (film?.old === this && !film.back) return; // only waiting below while the next page slides in
    this._load();
    this._chrome(true);
    this._draw();
    requestAnimationFrame(this._fit);
    film?.arrive(this);
  }

  _swipe(ev) {
    const views = boards[this._base]?.views || [], t0 = ev.touches[0], path = ev.composedPath(), el = path[0];
    if (film || ev.touches.length !== 1 || this.c.swipe === false || views.length < 2 || this._all || this._pick || t0.clientX < 16 || this.closest?.("hui-card-preview") || ownsSwipe(path, this)) return;
    const x0 = t0.clientX, y0 = t0.clientY, pts = [[x0, performance.now()]];
    let f = null;
    const stop = () => { el.removeEventListener("touchmove", move); el.removeEventListener("touchend", up); el.removeEventListener("touchcancel", cancel); };
    const cancel = () => { stop(); f?.settle(false); };
    const move = (e) => { // heard on the touched element itself: it keeps the finger even when its page moves
      if (e.touches.length !== 1) return cancel();
      const { clientX: x, clientY: y } = e.touches[0], dx = x - x0, dy = y - y0;
      pts.push([x, performance.now()]);
      if (pts.length > 6) pts.shift();
      if (!f) {
        if (Math.abs(dy) > 12 && Math.abs(dx) <= 1.5 * Math.abs(dy)) return stop(); // scrolling
        if (Math.abs(dx) <= 12 || Math.abs(dx) <= 1.5 * Math.abs(dy)) return;
        const at = views.some((v) => v.path === location.pathname.split("/")[2]) ? location.pathname.split("/")[2] : views[0].path, dir = dx < 0 ? 1 : -1;
        f = film = new Film(this, dir, neighbour(views, at, dir));
      }
      if (e.cancelable) e.preventDefault();
      f.drag(dx);
    };
    const up = (e) => {
      stop();
      if (!f) return;
      if (e.cancelable) e.preventDefault(); // a swipe is not a tap
      const [xa, ta] = pts[0], [xb, tb] = pts[pts.length - 1], late = performance.now() - tb > 120;
      f.settle(swipeDone((xb - x0) * -f.dir, late ? 0 : ((xb - xa) / Math.max(1, tb - ta)) * -f.dir, f.w));
    };
    el.addEventListener("touchmove", move, { passive: false });
    el.addEventListener("touchend", up);
    el.addEventListener("touchcancel", cancel);
  }

  disconnectedCallback() {
    if (film?.old === this) film.left();
    clearInterval(this._clock);
    clearInterval(this._camT);
    clearInterval(this._evT);
    clearInterval(this._muT);
    this._evT = this._evKey = this._muT = null;
    window.removeEventListener("resize", this._fit);
    for (const e of ["dusk-show", "dusk-reset"]) window.removeEventListener(e, this._ev);
    document.removeEventListener("visibilitychange", this._quiet);
    this._wo?.disconnect();
    live.delete(this);
    setTimeout(() => { if (!live.size) this._chrome(false); }, 50); // not when just changing pages
    this._ro?.disconnect();
    this._unsubFc?.then?.((u) => u()).catch(() => {});
    this._unsubFc = null;
  }

  /* The dashboard's own views become the rail; the home page's settings are shared. */
  async _load() {
    if (!this._hass) return setTimeout(() => this.isConnected && this._load(), 200);
    try {
      const c = await this._hass.callWS({ type: "lovelace/config", url_path: this._base === "lovelace" ? null : this._base });
      const cards = (c.views || []).flatMap((v) => v.cards || []).filter((x) => x.type === "custom:dusk-dashboard-card");
      const { page, type, title, ...shared } = cards.find((x) => (x.page || "home") === "home") || {};
      boards[this._base] = { shared, views: (c.views || []).map((v, i) => ({ path: v.path || String(i), title: v.title || `Page ${i + 1}`, icon: v.icon || "mdi:circle-outline", sub: v.subview, badge: (v.cards || []).find((x) => x.type === "custom:dusk-dashboard-card")?.badge })).filter((v) => !v.sub), tvs: tvPages(this._base, c) };
      if (shared.tv_dashboard && shared.tv_dashboard !== this._base) { // the pages for TVs have a dashboard of their own
        const b = boards[this._base];
        this._hass.callWS({ type: "lovelace/config", url_path: shared.tv_dashboard }).then((t) => { b.tvs = [...tvPages(shared.tv_dashboard, t), ...b.tvs]; this._draw(); }).catch((err) => console.warn("dusk-dashboard: could not read the dashboard for TVs", err));
      }
      this._mix();
      this._draw();
      this._extras();
      this._chrome(true);
    } catch (err) { console.warn("dusk-dashboard: could not read the dashboard's views", err); this._alone = true; this._draw(); }
  }

  /* Full screen: hides Home Assistant's top bar and side bar while a Dusk page is open. "Menu" brings them back. */
  _root() { return this._up(this, "hui-root"); }

  _up(from, name) {
    let n = from;
    while (n) {
      if (n.localName === name) return n;
      n = n.assignedSlot || n.parentNode || n.host;
    }
    return null;
  }

  _chrome(on) {
    if (on) {
      const hui = this._root(), main = hui && this._up(hui, "home-assistant-main");
      frame = [[hui, ".header{display:none!important} hui-view-container,#view{padding-top:0!important;margin-top:0!important;min-height:100dvh!important}"],
        [main, ":host(:not([modal])){--ha-sidebar-width:0px!important}"],
        [main?.shadowRoot?.querySelector("ha-drawer"), ".sidebar-shell{display:none!important} .app-content{transition:none!important}"]];
    }
    const hide = on && this.c.full_screen !== false && !this._menu && !/[?&]edit=1/.test(location.search);
    for (const [el, css] of frame) {
      const sr = el?.shadowRoot;
      if (!sr) continue;
      sr.getElementById("dusk-full")?.remove();
      if (!hide) continue;
      const st = document.createElement("style");
      st.id = "dusk-full";
      st.textContent = css;
      sr.appendChild(st);
    }
    if (on) requestAnimationFrame(() => this._size());
  }

  /** The page is exactly as tall as the screen. Low screens shrink everything evenly; phones scroll. */
  _size() {
    const app = this.shadowRoot.querySelector(".app");
    if (!app) return;
    const top = Math.max(0, Math.round(this.getBoundingClientRect().top + (window.scrollY || 0)));
    if (this.c.page === "tv") { // drawn for 1280 x 720 and scaled to any TV
      this._w = this.clientWidth;
      const h = innerHeight - top, z = Math.min((this._w || innerWidth) / 1280, h / 720);
      app.style.zoom = z;
      app.style.setProperty("--z", z);
      app.style.height = `${h / z}px`;
      return this._fitAll();
    }
    this._w = this.clientWidth;
    const w = this._w || innerWidth, h = innerHeight - top;
    const was = this._phone;
    this._phone = w <= 760 || h < 470;
    if (was !== this._phone) requestAnimationFrame(() => this._draw()); // phones get their own picture
    const z = this._phone ? 1 : Math.max(0.6, Math.min(1, h / 770, w / 1180));
    app.classList.toggle("phone", this._phone);
    const hc = app.querySelector(".hc"), home = app.querySelector(this._phone ? ".main" : ".top"); // alerts: in the header, on phones above the page
    if (hc && hc.parentNode !== home) home.insertBefore(hc, this._phone ? home.firstChild : home.querySelector("[data-s=ib]"));
    app.style.zoom = z;
    app.style.setProperty("--z", z);
    app.style.height = this._phone ? `calc(100dvh - ${top}px)` : `${h / z}px`;
    this._fitAll();
    const rail = app.querySelector(".rail"), on = rail.querySelector(".nv.on"); // phones: the current page stays in sight
    if (this._phone && on && this._railOn !== on.dataset.v) { this._railOn = on.dataset.v; rail.scrollLeft += on.getBoundingClientRect().left - rail.getBoundingClientRect().left - (rail.clientWidth - on.offsetWidth) / 2; }
  }

  /** Lists show what fits plus "+n more"; blocks of controls and embedded cards shrink to fit. */
  _fitAll() {
    const sr = this.shadowRoot;
    sr.querySelectorAll(".cams").forEach((g) => g.style.setProperty("--n", bestCols(g.children.length || 1, g.clientWidth, g.clientHeight)));
    // cards that want a height can use var(--dusk-h) on "fill" pages
    sr.querySelectorAll(".cw.fill").forEach((x) => (this._phone ? x.style.removeProperty("--dusk-h") : x.style.setProperty("--dusk-h", `${x.clientHeight}px`)));
    sr.querySelectorAll("[data-ph]").forEach((x) => x.style.setProperty("--ph", `${sr.querySelector(".main").clientHeight - 12}px`));
    sr.querySelectorAll(".fit").forEach((box) => {
      const more = box.querySelector(".more"), items = [...box.children].filter((x) => x !== more);
      items.forEach((x) => (x.hidden = false));
      if (!more) return;
      more.hidden = true;
      if (this._phone) return;
      let n = items.length;
      while (n > 1 && box.scrollHeight > box.clientHeight + 1) {
        items[--n].hidden = true;
        more.hidden = false;
        more.textContent = `+${items.length - n} more`;
      }
    });
    sr.querySelectorAll(".zm").forEach((box) => this._zoom(box));
  }

  _zoom(box) {
    const inner = box.firstElementChild;
    if (!inner) return;
    inner.style.zoom = 1;
    inner.style.minHeight = "";
    box.classList.remove("tight");
    if (this._phone || box.closest(".fill")) return;
    const H = box.clientHeight;
    let lo = 0.6, z = 1;
    if (inner.offsetHeight > H) { // text rewraps when it shrinks, so search instead of dividing
      let hi = 1;
      for (let i = 0; i < 6; i++) { z = (lo + hi) / 2; inner.style.zoom = z; if (inner.getBoundingClientRect().height > box.getBoundingClientRect().height + 0.5) hi = z; else lo = z; }
      inner.style.zoom = z = lo;
      if (inner.getBoundingClientRect().height > box.getBoundingClientRect().height + 1) box.classList.add("tight"); // never cut anything off
    }
    if (inner.classList.contains("full")) inner.style.minHeight = `${H / z}px`; // neighbours end on the same line
  }

  /* ------------------------------ drawing ------------------------------ */
  _slot(name, html) {
    if (this._slots[name] === html) return;
    const el = this.shadowRoot.querySelector(`[data-s="${name}"]`);
    if (!el || (this._drag && el.contains(this._drag))) return;
    const keep = [...el.querySelectorAll("[data-keep]")].map((x) => [x.dataset.keep, x.scrollTop]);
    const pics = new Map([...el.querySelectorAll("img[data-cam]")].filter((x) => x.getAttribute("src")).map((x) => [x.dataset.cam, x]));
    el.innerHTML = html;
    for (const n of pics.size ? el.querySelectorAll("img[data-cam]") : []) { // the picture stays until the new one is here
      const x = pics.get(n.dataset.cam);
      if (x && pics.delete(n.dataset.cam)) { delete x.dataset.ok; n.replaceWith(x); }
    }
    for (const [k, top] of keep) { const n = el.querySelector(`[data-keep="${k}"]`); if (n) n.scrollTop = top; }
    this._slots[name] = html;
    if (el.querySelector(".fit,.zm,.cams") || el.closest(".zm")) this._refit = true;
  }

  _draw() {
    if (!this._hass || !this.c) return;
    if (film?.old === this && film.to && !film.back) return; // stands still while it is left
    if (!this._built) this._build();
    const h = this._hass, c = this.c, now = houseTime(), st = h.states;
    if (c.page === "tv") {
      this._back(h, c, now);
      this.shadowRoot.querySelector(".bg").style.setProperty("--br", phaseOf(st["sun.sun"], now) === "night" ? 1.45 : 1); // the house stays recognizable at night
      this._p_tv(h, c, now);
      if (this._refit) { this._refit = false; this._fitAll(); }
      return;
    }
    const view = boards[this._base]?.views?.find((v) => location.pathname.split("/")[2] === v.path);
    this._slot("title", `<h1 class="${c.page === "home" ? "gr" : ""}">${c.page === "home" ? hello(greeting(now.getHours()), firstName(h, c)) : esc(c.title || view?.title || cap(c.page))}</h1>${c.page === "home" ? `<p>${esc(this._summary())}</p>` : ""}`);
    const w = st[c.weather];
    this._slot("wx", w ? `${ic("mdi:" + (WX[w.state] || "thermometer"))}<span>${GONE.includes(w.state) ? "–" : Math.round(w.attributes.temperature)}°</span>` : "");
    this._slot("ck", `<b>${now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</b><span>${now.toLocaleDateString([], { weekday: "long", month: "short", day: "numeric" })}</span>`);
    this._inbox();
    this._slot("rail", this._rail());
    this._back(h, c, now);
    if (c.page !== "cards") this[`_p_${c.page}`](h, c, now);
    else this._columns();
    this._overlay();
    if (this._refit) { this._refit = false; this._fitAll(); }
  }

  /** The house behind everything. */
  _back(h, c, now) {
    const st = h.states, front = !c.photo && [this._phone && "frontp", "front"].find((x) => ART[x]);
    if (front) {
      const phase = phaseOf(st["sun.sun"], now), pics = artOf(h, c, houseModel(h, c), front, null, phase, this._doors()), el = this.shadowRoot.querySelector(".bg");
      if (c.page === "tv" && !this._noStill) this._still(el, pics, phase === "night" ? 1.45 : 1);
      else this._art(el, pics, () => this._house(now));
    } else if (this._ready()) this._slot("bg", this._house(now));
  }

  _build() {
    const c = this.c;
    this._slots = {};
    this._newsAt = 0;
    this._emb = [];
    this._wxCard = null;
    if (c.page === "tv") {
      this.shadowRoot.innerHTML = `<style>${CSS}</style><div class="app tvp"><div class="bg" data-s="bg"></div><div class="tvs"><div class="tbh"><div><div data-s="bck"></div><div class="tvh" data-s="tvh"></div></div><div class="tban"></div><div class="twx" data-s="bwx"></div></div>
        <div class="tvw"><div class="panel" data-s="tlook"></div><div class="panel" data-s="tnow"></div><div class="panel" data-s="tmus"></div><div class="panel" data-s="tday"></div><div class="panel" data-s="tcal"></div></div><div class="tnews"></div><div class="tst" data-s="tst"></div><div class="tbm" data-s="tbm"></div><div class="tcs"></div><div class="tcam" data-s="tcam"></div></div></div>`;
      this._built = true;
      return this._size();
    }
    const body = {
      home: `<div class="home"><div class="hero" data-s="hero"></div><div class="panel sec" data-s="sec"></div><div class="panel scn" data-s="scn"></div>
        <div class="panel third" data-s="lights"></div><div class="panel third" data-s="clim"></div><div class="panel third" data-s="now"></div></div>`,
      rooms: `<div class="rooms"><div class="doll"><div class="rp"></div><div class="hv"></div><div style="display:contents" data-s="doll"></div></div><div class="panel det"><div class="zm"><div data-s="det"></div></div></div></div>`,
      lights: `<div class="zm"><div class="lts" data-s="lts"></div></div>`,
      climate: `<div class="clim"><div class="wxl" data-s="wxl"></div><div class="zm"><div class="col" style="gap:10px"><div class="col" style="gap:10px" data-s="ths"></div><div class="set" data-e="settings_cards"></div></div></div></div>`,
      energy: `<div class="en" data-s="en"></div>`,
      security: `<div class="mtabs" data-s="mtabs"></div><div class="secw" data-s="secu"></div>`,
      cards: `<div class="cards" style="grid-template-columns:${(c.columns || [{}]).map((x) => `minmax(0,${Number(x.width) || 1}fr)`).join(" ")}">${(c.columns || []).map((x, i) => `<div class="cw zm ${c.fill || x.fill ? "fill" : ""}" ${x.phone_height === "page" ? "data-ph" : Number(x.phone_height) ? `style="--ph:${Number(x.phone_height)}px"` : ""}><div class="cc" data-c="${i}"></div></div>`).join("")}</div>`,
    }[c.page];
    this.shadowRoot.innerHTML = `<style>${CSS}${PHONE}</style><div class="app"><div class="bg ${["home", "lights", "climate"].includes(c.page) ? "" : "dim"}" data-s="bg"></div>
      <header class="top"><div class="tt" data-s="title"></div><div data-s="tabs"></div>${c.page === "home" ? `<div class="hc" data-e="home_cards"></div>` : ""}<div class="cmp"></div><div data-s="ib"></div><div class="wx" data-s="wx"></div><div class="ck" data-s="ck"></div></header>
      <nav class="rail" data-s="rail" aria-label="Pages"></nav><main class="main">${body}</main></div>`;
    this._built = true;
    const app = this.shadowRoot.querySelector(".app");
    app.addEventListener("click", (ev) => this._click(ev));
    app.addEventListener("keydown", (ev) => { if (ev.key === "Escape" && (this._pick || this._all)) { this._pick = false; this._all = null; this._draw(); } });
    app.addEventListener("touchstart", (ev) => this._swipe(ev), { passive: true });
    app.addEventListener("pointerover", (ev) => this._bar(ev));
    app.addEventListener("pointerdown", () => { this._touched = Date.now(); });
    app.addEventListener("pointerdown", (ev) => this._bar(ev));
    app.addEventListener("pointerdown", (ev) => { if (ev.target.type === "range") this._drag = ev.target; });
    app.addEventListener("pointerdown", (ev) => this._hold(ev));
    app.addEventListener("pointerdown", (ev) => this._talkDown(ev));
    app.addEventListener("pointerup", () => this._talkUp(true));
    app.addEventListener("pointercancel", () => this._talkUp(false));
    for (const e of ["pointerup", "pointercancel", "pointerleave"]) app.addEventListener(e, () => this._letGo());
    app.addEventListener("pointerout", (ev) => { if (this._held && ev.composedPath().includes(this._held) && !this._held.contains(ev.relatedTarget)) this._letGo(); });
    app.addEventListener("contextmenu", (ev) => { if (ev.composedPath().some((n) => n.dataset?.k || n.classList?.contains("mic"))) ev.preventDefault(); });
    app.addEventListener("submit", (ev) => { ev.preventDefault(); this._type(ev.target); });
    const drop = () => { this._drag = null; };
    app.addEventListener("pointerup", drop);
    app.addEventListener("pointercancel", drop);
    app.addEventListener("input", (ev) => { if (ev.target.type === "range") ev.target.style.setProperty("--p", `${ev.target.value}%`); });
    app.addEventListener("change", (ev) => this._range(ev));
    if (c.page === "cards") {
      (c.columns || []).forEach((col, i) => {
        const box = this.shadowRoot.querySelector(`[data-c="${i}"]`);
        box.classList.toggle("panel", !!col.panel);
        box.classList.toggle("full", col.panel === "full");
        if (col.title) box.insertAdjacentHTML("beforeend", `<h3>${col.icon ? ic(col.icon) : ""}${esc(col.title)}</h3>`);
        for (const k of col.cards || []) {
          if (k.heading) box.insertAdjacentHTML("beforeend", `<h3>${k.icon ? ic(k.icon) : ""}${esc(k.heading)}</h3>`);
          else if (k.panel) { // a group of cards with its own frame
            const p = document.createElement("div");
            p.className = "cc panel";
            p.innerHTML = k.title ? `<h3>${k.icon ? ic(k.icon) : ""}${esc(k.title)}</h3>` : "";
            box.appendChild(p);
            for (const x of k.cards || []) this._embed(p, x);
          } else this._embed(box, k);
        }
      });
    }
    this._size();
    // embedded cards settle on their own time: refit when they change height
    this._ro?.disconnect();
    this._ro = new ResizeObserver((es) => {
      const key = es.map((e) => Math.round(e.target.scrollHeight / 6)).join();
      if (key === this._roKey) return;
      this._roKey = key;
      clearTimeout(this._roT);
      this._roT = setTimeout(() => this._fitAll(), 60);
    });
    this.shadowRoot.querySelectorAll(".emb").forEach((x) => this._ro.observe(x));
    this._extras();
  }

  /** Extra cards of the home and climate pages. On other pages than "home" their settings arrive after the page is built. */
  _extras() {
    for (const k of ["home_cards", "settings_cards"]) {
      const box = this.shadowRoot.querySelector(`[data-e="${k}"]`), list = this.c[k] || [], key = JSON.stringify(list);
      if (!box || box._key === key) continue;
      box._key = key;
      box.replaceChildren();
      for (const x of list) this._embed(box, x);
      [...box.children].forEach((x) => this._ro.observe(x));
    }
  }

  _summary() {
    const h = this._hass, c = this.c, on = lightsOn(h, c), att = attention(h, c), mute = silent(h, c);
    const shell = att.length === 1 ? `${nameOf(h, c, att[0].id, false)}: ${att[0].text.toLowerCase()}` : att.length ? `${att.length} doors, windows or locks need a look` : mute.length ? `${mute.length} door or lock sensor${mute.length > 1 ? "s aren't" : " isn't"} reporting` : "Everything is closed and locked";
    return `${shell} · ${on.length ? `${on.length} light${on.length > 1 ? "s" : ""} on` : "all lights off"}`;
  }

  /** The envelope: always there, with a number when something is new. */
  _inbox() {
    const h = this._hass, c = this.c;
    if (c.inbox === false) return this._slot("ib", "");
    const l = inbox(h, c), n = sum(l.map((x) => ({ v: x.n }))), hot = l.some((x) => x.urgent);
    this._slot("ib", `<button class="ib ${n ? "new" : ""} ${hot ? "hot" : ""}" data-a="inbox" aria-label="Notifications${n ? `, ${n} new` : ""}">${ic(n ? "mdi:email" : "mdi:email-outline")}${n ? `<i>${n > 99 ? "99+" : n}</i>` : ""}</button>`);
    if (this._wxCard) this._wxCard.hass = h;
    if (this._all !== NOTES) return;
    this._loadLog();
    const tz = { timeZone: h.config?.time_zone }, time = (t) => { const d = new Date(t), today = d.toLocaleDateString([], tz) === new Date().toLocaleDateString([], tz); return d.toLocaleString([], { ...tz, ...(today ? {} : { weekday: "short" }), hour: "numeric", minute: "2-digit" }); };
    const where = (id) => c.names?.[id] || nameOf(h, c, id, false).replace(/\s*(detection|doorbell|events?)$/i, "") || nameOf(h, c, id, false);
    const fresh = l.map((x) => `<button class="b ${x.urgent ? "ur" : ""}" data-a="${x.weather ? "weather" : x.reset ? "reset" : x.clear ? "clear" : "more"}" data-v="${esc(x.clear || x.id)}">${ic(x.icon)}<span class="t"><b>${esc(x.name)}</b><span>${esc(x.text)}${x.reset || x.clear ? " · tap to clear" : ""}</span></span></button>`).join("");
    const log = this._log?.map((e) => { const [w, i] = SEEN[e.type] || [cap(e.type), "mdi:bell-outline"]; return `<button class="row" data-a="more" data-v="${esc(cameraOf(h, c, e.id) || e.id)}">${ic(i)}<span>${esc(w)} · ${esc(where(e.id))}${e.n > 1 ? ` <em>${e.n} times</em>` : ""}</span><time>${esc(time(e.t))}</time></button>`; }).join("");
    (this._lists ||= {})[NOTES] = `<div class="ibx">${fresh ? `<div class="col">${fresh}</div>${l.filter((x) => x.reset).length > 1 ? `<button class="b mid" data-a="resetall">Clear all counts</button>` : ""}` : `<div class="empty">Nothing new.</div>`}
      <h4>Doorbell and cameras, last 24 hours${this._log?.length ? " · tap to open the camera" : ""}</h4>${log == null ? `<div class="empty">${this._logErr ? "The history could not be read." : "Loading…"}</div>` : log || `<div class="empty">No doorbell or camera events.</div>`}</div>`;
  }

  /** Which lights people use most: the last ten days, read again every six hours. */
  async _loadUse() {
    if (Date.now() - (this._useT || 0) < 216e5) return;
    this._useT = Date.now();
    const h = this._hass, ids = Object.keys(h.states).filter((i) => dom(i) === "light" && !isHidden(h, this.c, i));
    if (!ids.length) return;
    try { this._use = lightUse(h, await h.callWS({ type: "logbook/get_events", start_time: new Date(Date.now() - 864e6).toISOString(), entity_ids: ids })); this._draw(); } catch { this._useT = Date.now() - 213e5; } // again in five minutes
  }

  async _loadLog() {
    const h = this._hass, ids = eventIds(h, this.c), key = ids.map((i) => h.states[i].state).join();
    if (this._logK === key && Date.now() - this._logT < 6e4) return;
    this._logK = key;
    this._logT = Date.now();
    const since = Date.now() - 864e5;
    try {
      this._log = ids.length ? eventLog(await h.callWS({ type: "history/history_during_period", start_time: new Date(since).toISOString(), entity_ids: ids, minimal_response: false, no_attributes: false }), since) : [];
      this._logErr = false;
    } catch { this._logErr = true; this._log = null; }
    this._draw();
  }

  /** The weather alerts card's own window, from any page. */
  _weather(id) {
    const cfg = (this.c.home_cards || []).find((x) => x.type === "custom:nws-alerts-card") || {};
    try {
      if (!this._wxCard) {
        this._wxCard = document.createElement("nws-alerts-card");
        this._wxCard.setConfig({ ...cfg, type: "custom:nws-alerts-card", entity: id });
        this._wxCard.hass = this._hass;
        this._wxCard.style.display = "none";
        this.shadowRoot.appendChild(this._wxCard);
      }
      this._wxCard._open();
    } catch {
      this._wxCard?.remove?.();
      this._wxCard = null;
      this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: id }, bubbles: true, composed: true }));
    }
  }

  /** Everything behind a "+n more". */
  _overlay() {
    const app = this.shadowRoot.querySelector(".app");
    let ov = app.querySelector(".ov");
    if (!this._all) { ov?.remove(); this._ovH = null; return; }
    const html = this._all.startsWith(TV) ? this._tvPanel(this._all.slice(TV.length)) : this._all.startsWith(CAM) ? this._camPanel(this._all.slice(CAM.length)) : `<div class="panel"><div class="ph">${esc(this._all)}<span class="sp"></span><button class="rb" data-a="close" aria-label="Close">${ic("mdi:close")}</button></div><div class="g">${this._lists[this._all] || ""}</div></div>`;
    if (!ov) { ov = document.createElement("div"); ov.className = "ov"; ov.dataset.a = "close"; app.appendChild(ov); }
    if (html !== this._ovH) { this._letGo(); ov.innerHTML = html; this._ovH = html; }
    if (this._all.startsWith(TV)) this._tvLive(ov);
    if (this._all.startsWith(CAM)) { this._cams(true); this._lives(); }
  }

  /** Every camera opens in this window: live, with arrows on the picture if it can be moved. Nothing in here may change by itself, or the video starts again. */
  _camPanel(id) {
    const name = nameOf(this._hass, this.c, id, false), p = ptzOf(this._hass, id), gone = away(this._hass, id), plays = !gone && (this._hass.states[id]?.attributes.supported_features & 2);
    const key = (k, label) => (p[k] ? `<button class="${k}" data-a="key" data-k="${k}" data-rep aria-label="${label}">${ic(`mdi:chevron-${k}`)}</button>` : "");
    return `<div class="panel tv onecam"><div class="ph">${ic("mdi:cctv")}<span>${esc(name)}</span><span class="sp"></span><button class="rb" data-a="info" data-v="${esc(id)}" aria-label="More about ${esc(name)}">${ic("mdi:dots-horizontal")}</button><button class="rb" data-a="close" aria-label="Close">${ic("mdi:close")}</button></div>
      <div class="pw"><div class="cam">${gone ? "<em>Camera unavailable</em>" : `<img alt="" data-cam="${esc(id)}">`}${plays ? `<i class="lv" data-live="${esc(id)}" data-fit="contain"></i><div class="wt">Connecting…</div>` : ""}</div>${plays ? TALK : ""}${p ? `<div class="pad">${key("up", "Up")}${key("left", "Left")}${key("right", "Right")}${key("down", "Down")}</div>` : ""}</div></div>`;
  }

  /* ---- talking through a camera ---- */
  /** The live picture plays. If this camera can be talked to, the button for it appears. Home Assistant's player does the talking. */
  async _talkReady(x, el) {
    const bar = this.shadowRoot.querySelector(".tk"), player = deep(el, "ha-web-rtc-player"), stream = deep(el, "ha-camera-stream");
    if (!bar || !x.closest(".onecam") || !player?.toggleMicrophone || !stream) return;
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) return; // no browser gives out the microphone without https
    const can = await this._hass.callWS({ type: "camera/capabilities", entity_id: x.dataset.live }).catch(() => null);
    if (!can?.two_way_audio || !bar.isConnected) return;
    this._mic = { bar, player, stream };
    player.addEventListener("microphone-changed", () => this._talkShow());
    bar.hidden = false;
    this._talkShow();
  }

  _talkShow() {
    const m = this._mic;
    if (!m) return;
    const s = m.player.microphoneState || "off", [icon, a, b] = talkText(s, !!m.at);
    const set = (n, t) => { if (n.textContent !== t) n.textContent = t; };
    m.bar.dataset.s = s;
    const mic = m.bar.querySelector(".mic"), i = mic.firstElementChild;
    if (i.getAttribute("icon") !== icon) i.setAttribute("icon", icon);
    mic.setAttribute("aria-pressed", String(s === "on"));
    set(m.bar.querySelector("b"), a); set(m.bar.querySelector(".tx span"), b);
    if (s !== "on") { clearTimeout(m.max); clearInterval(m.awake); m.max = m.awake = null; return this._level(); }
    if (m.max) return;
    m.max = setTimeout(() => this._talk(false), TALK_MAX);
    m.awake = setInterval(() => { if (!m.bar.isConnected) return clearInterval(m.awake); window.dispatchEvent(new Event("wheel")); }, 5000); // a tablet that goes home when nobody touches it waits
    this._sound(true); // the connection may be a new one
    this._level(m.player.microphoneTrack);
  }

  /** The ring around the button follows the voice, so one sees that the microphone hears something. */
  _level(track) {
    const m = this._mic;
    m.ctx?.close().catch(() => {}); m.ctx = null;
    const mic = m.bar.querySelector(".mic");
    mic.style.removeProperty("--lv");
    if (!track) return;
    try {
      const ctx = m.ctx = new AudioContext(), an = ctx.createAnalyser(), d = new Uint8Array(an.fftSize = 512);
      ctx.createMediaStreamSource(new MediaStream([track])).connect(an);
      const t = setInterval(() => {
        if (m.ctx !== ctx) return clearInterval(t);
        if (!m.bar.isConnected) { clearInterval(t); return ctx.close().catch(() => {}); }
        an.getByteTimeDomainData(d);
        mic.style.setProperty("--lv", (1.06 + Math.min(0.24, Math.max(...d.map((v) => Math.abs(v - 128))) / 180)).toFixed(2));
      }, 90);
    } catch { /* only the ring is missing */ }
  }

  /** Microphone on or off. */
  _talk(on) {
    const m = this._mic, s = m?.player.microphoneState;
    if (!m?.bar.isConnected || on === (s === "on" || s === "connecting")) return;
    if (s === "denied") {
      if (on) this.dispatchEvent(new CustomEvent("hass-notification", { detail: { message: "The microphone is blocked. Allow it for Home Assistant in the browser or app settings, then open the camera again." }, bubbles: true, composed: true }));
      return;
    }
    if (on) this._sound(true); // to hear the answer
    Promise.resolve(m.player.toggleMicrophone()).catch(() => {}).then(() => this._talkShow());
  }

  /** Sound of the live picture. It starts without. */
  _sound(on) {
    const m = this._mic;
    if (!m) return;
    m.stream.muted = !on;
    const v = m.player.videoElement, b = m.bar.querySelector(".rb");
    if (v) { v.muted = !on; if (on) v.play()?.catch((err) => { if (err?.name === "NotAllowedError") this._sound(false); }); }
    b.firstElementChild.setAttribute("icon", on ? "mdi:volume-high" : "mdi:volume-off");
    b.setAttribute("aria-label", on ? "Sound off" : "Sound on");
    b.setAttribute("aria-pressed", String(on));
  }

  _talkDown(ev) {
    const b = ev.composedPath().find((n) => n.classList?.contains("mic")), m = this._mic;
    if (!b || !m || ev.button) return;
    try { b.setPointerCapture(ev.pointerId); } catch { /* letting go is noticed anyway while on the button */ }
    const s = m.player.microphoneState;
    if (s === "on" || s === "connecting") return this._talk(false);
    m.at = Date.now();
    this._talk(true);
    this._talkShow();
  }

  _talkUp(clean) {
    const m = this._mic;
    if (!m?.at) return;
    const stays = talkStays(Date.now() - m.at, clean);
    m.at = 0;
    if (!stays) this._talk(false);
    this._talkShow();
  }

  /* ---- TV remote ---- */
  /** The buttons. Only what never changes while the TV is on, so that a button being held or a word being typed stays; the rest is in _tvLive. */
  _tvPanel(id) {
    const r = tvRemote(this._hass, this.c, id), name = nameOf(this._hass, this.c, id, false);
    const wait = this._waking?.id === id && Date.now() - this._waking.at < 15000;
    const head = `<div class="ph">${ic("mdi:television")}<span>${esc(name)}</span><span class="sp"></span>${r?.on ? `<button class="rb" data-a="tvoff" data-v="${esc(id)}" aria-label="Turn off">${ic("mdi:power")}</button>` : ""}<button class="rb" data-a="info" data-v="${esc(id)}" aria-label="More about ${esc(name)}">${ic("mdi:dots-horizontal")}</button><button class="rb" data-a="close" aria-label="Close">${ic("mdi:close")}</button></div>`;
    if (!r?.on) return `<div class="panel tv">${head}<div class="tvo">${!r || r.gone ? `${ic("mdi:television-off")}<b>Not reachable</b>The TV doesn't answer at the moment.` : r.canWake ? `<button data-a="tvon" data-v="${esc(id)}" aria-label="Turn on">${ic("mdi:power")}</button><b>${wait ? "Turning on…" : "Turn on"}</b>` : `${ic("mdi:television-off")}<b>The TV is off</b>It can only be turned on at the TV or with its own remote. The buttons appear here when it is on.`}</div></div>`;
    const k = r.keys, key = (n, icon, label, cls = "", rep) => (k[n] ? `<button class="${cls || "b"}" data-a="key" data-k="${n}" ${rep ? "data-rep" : ""} ${cls ? `aria-label="${label}"` : ""}>${icon ? ic(icon) : label}${cls || !icon ? "" : `<span>${label}</span>`}</button>` : "");
    const pill = (down, up, i1, i2, l1, l2, mid) => `<div class="pil">${key(down, i1, l1, down, true)}<span>${mid}</span>${key(up, i2, l2, up, true)}</div>`;
    return `<div class="panel tv">${head}<div class="tvb"><div class="tvl">
      <div class="pad">${key("up", "mdi:chevron-up", "Up", "up", true)}${key("left", "mdi:chevron-left", "Left", "left", true)}${key("ok", "", "OK", "ok")}${key("right", "mdi:chevron-right", "Right", "right", true)}${key("down", "mdi:chevron-down", "Down", "down", true)}</div>
      <div class="tvk">${key("back", "mdi:arrow-left", "Back")}${key("home", "mdi:home-outline", "Home")}${key("input", "mdi:import", "Input")}${key("settings", "mdi:cog-outline", "Settings")}</div>${r.cast && boards[this._base]?.tvs?.length ? `<button class="b cen ${r.shows ? "on" : ""}" data-a="cast" data-v="${esc(id)}">${ic(r.shows ? "mdi:cast-off" : "mdi:cast")}<span class="t"><b>${r.shows ? "Stop showing the house" : "Show the house on this TV"}</b></span></button>` : ""}</div>
      <div class="tvr"><div class="tvn"></div>
      ${pill("voldown", "volup", "mdi:minus", "mdi:plus", "Volume down", "Volume up", `Volume<b class="vol"></b>`)}
      <div class="tvk">${key("mute", "mdi:volume-mute", "Mute")}${key("rewind", "mdi:rewind", "Rewind")}${key("playpause", "mdi:play-pause", "Play")}${key("play", "mdi:play", "Play")}${key("pause", "mdi:pause", "Pause")}${key("forward", "mdi:fast-forward", "Forward")}</div>
      ${pill("chdown", "chup", "mdi:chevron-down", "mdi:chevron-up", "Channel down", "Channel up", `<b>Channel</b>`)}
      ${r.apps.length ? `<div class="tvk ap">${r.apps.map((x, i) => `<button class="b" data-a="app" data-v="${i}">${ic(x.icon || "mdi:apps")}${esc(x.name)}</button>`).join("")}</div>` : ""}
      ${r.text ? `<form class="tvt"><input type="text" name="t" placeholder="Type on the TV" aria-label="Type on the TV" autocomplete="off" enterkeyhint="send"><button class="b" type="submit">Send</button></form>` : ""}
      </div></div></div>`;
  }

  /** What changes: what is playing, volume, mute. */
  _tvLive(ov) {
    const r = tvRemote(this._hass, this.c, this._all.slice(TV.length)), box = ov.querySelector(".tvn");
    if (!r?.on || !box) return;
    const n = r.now, pic = n?.pic ? this._hass.hassUrl?.(n.pic) || n.pic : "";
    const html = `<span class="pc" ${pic ? `style="background-image:url('${esc(pic)}')"` : ""}>${pic ? "" : ic("mdi:television-play")}</span><span class="t"><b>${esc(n ? n.title : "On")}</b><span>${esc(n ? [n.sub, n.playing ? "" : "Paused"].filter(Boolean).join(" · ") : "The TV doesn't say what is playing")}</span></span>`;
    if (box._h !== html) box.innerHTML = box._h = html;
    const vol = r.muted ? "Muted" : r.volume == null ? "" : String(r.volume), v = ov.querySelector(".vol");
    if (v.textContent !== vol) v.textContent = vol;
    ov.querySelector("[data-k=mute]")?.classList.toggle("on", r.muted);
  }

  _key(name) {
    if (String(this._all).startsWith(CAM)) {
      const b = ptzOf(this._hass, this._all.slice(CAM.length))?.[name];
      return b ? this._call("button", "press", { entity_id: b }) : Promise.resolve();
    }
    const r = tvRemote(this._hass, this.c, String(this._all).slice(TV.length));
    if (!r?.keys[name]) return Promise.resolve();
    return this._call("remote", "send_command", { entity_id: r.remote, command: [r.keys[name]] });
  }

  /** Arrows, volume and channel repeat while they are held, never faster than the TV takes them and never for long. */
  _hold(ev) {
    this._letGo(); this._ran = false;
    const b = ev.composedPath().find((n) => n.dataset?.k);
    if (!b || b.dataset.rep == null || ev.button) return;
    this._held = b;
    let n = 0;
    const next = async () => { if (this._held !== b || !b.isConnected || ++n > 60) return this._letGo(); this._ran = true; await this._key(b.dataset.k); if (this._held === b) this._rep = setTimeout(next, String(this._all).startsWith(CAM) ? 350 : 130); }; // a camera needs a moment for each step
    this._rep = setTimeout(next, 450);
  }
  _letGo() { clearTimeout(this._rep); this._held = null; }

  /** A TV that refuses an app says so only by dropping the connection for a moment. */
  async _app(remote, app) {
    let ok = true;
    const t = setInterval(() => { if (ok && this._hass.states[remote]?.state === "unavailable") { ok = false; this.dispatchEvent(new CustomEvent("hass-notification", { detail: { message: `The TV refused to open ${app.name}.` }, bubbles: true, composed: true })); } }, 50);
    await this._call("remote", "turn_on", { entity_id: remote, activity: app.app });
    setTimeout(() => clearInterval(t), 2500);
  }

  async _type(form) {
    const f = form.elements?.t, text = f?.value, r = tvRemote(this._hass, this.c, String(this._all).slice(TV.length));
    if (!text || !r?.text) return;
    f.value = "";
    await this._call("remote", "send_command", { entity_id: r.remote, command: [`text:${text}`] });
  }

  /** A list that never scrolls (except on phones). */
  _fitList(name, items, cls = "") {
    (this._lists ||= {})[name] = items.join("");
    return `<div class="${cls || "col"} fit">${items.join("")}<button class="b more" data-a="all" data-v="${esc(name)}" hidden></button></div>`;
  }

  /** Cards of a device that doesn't answer are left out, and columns where no card is left (or all hide themselves) with them. */
  _columns() {
    const sr = this.shadowRoot, cols = [...sr.querySelectorAll(".cw")];
    let turned = false;
    for (const w of sr.querySelectorAll(".emb[data-dev]")) { const gone = away(this._hass, w.dataset.dev); if (w.classList.contains("gone") !== gone) { w.classList.toggle("gone", gone); turned = true; } }
    const show = cols.map((x) => { const e = [...x.querySelectorAll(".emb")]; return !e.length || e.some((w) => !w.classList.contains("gone") && !w.hidden); });
    if (!turned && cols.every((x, i) => x.hidden === !show[i])) return;
    cols.forEach((x, i) => (x.hidden = !show[i]));
    const g = sr.querySelector(".cards");
    g.style.gridTemplateColumns = (this.c.columns || []).filter((x, i) => show[i]).map((x) => `minmax(0,${Number(x.width) || 1}fr)`).join(" ");
    g.querySelector(".none")?.remove();
    if (cols.length && !show.some(Boolean)) g.insertAdjacentHTML("beforeend", `<div class="panel empty none">Nothing to control here right now.</div>`);
    this._refit = true;
  }

  /** Any Home Assistant card, with its own visibility rules. */
  async _embed(box, config) {
    const wrap = document.createElement("div");
    wrap.className = "emb";
    if (typeof config?.entity === "string" && [...CONTROLS, ...SWITCHES, "camera"].includes(dom(config.entity))) wrap.dataset.dev = config.entity;
    box.appendChild(wrap);
    let el;
    try {
      if (customElements.get("hui-card")) {
        el = document.createElement("hui-card");
        el.hass = this._hass;
        el.config = config;
        el.load?.();
        const sync = () => {
          const off = el.hidden || el.style.display === "none";
          if (wrap.hidden === off) return;
          wrap.hidden = off;
          if (this.shadowRoot.contains(wrap) && this.c.page === "cards") { this._columns(); this._size(); }
        };
        el.addEventListener("card-visibility-changed", sync);
        new MutationObserver(sync).observe(el, { attributes: true, attributeFilter: ["style", "hidden"] });
        sync();
      } else {
        el = (await window.loadCardHelpers()).createCardElement(config);
        el.hass = this._hass;
      }
      wrap.appendChild(el);
      this._emb.push(el);
    } catch (err) {
      wrap.innerHTML = `<div class="panel empty">This card could not be shown: ${esc(config?.type)} (${esc(err?.message || err)})</div>`;
    }
  }

  _rail() {
    const at = location.pathname.split("/")[2], v = boards[this._base]?.views || [];
    const cur = v.some((x) => x.path === at) ? at : v[0]?.path;
    const num = (x) => { const n = Math.floor(Number(this._hass.states[x.badge]?.state)); return n > 0 ? `<i aria-label="${n} new">${n > 99 ? "99+" : n}</i>` : ""; };
    return v.map((x) => `<button class="nv ${x.path === cur ? "on" : ""}" data-a="nav" data-v="${esc(x.path)}" ${x.path === cur ? 'aria-current="page"' : ""}>${ic(x.icon)}<span>${esc(x.title)}</span>${num(x)}</button>`).join("")
      + `<button class="nv menu" data-a="menu" title="Show or hide Home Assistant's own menus">${ic(this._menu ? "mdi:chevron-up" : "mdi:menu")}<span>Menu</span></button>`;
  }

  /** Are the shared settings here? Until then nobody knows if there are own pictures, so nothing is drawn. */
  _ready() { return !!boards[this._base] || !!this._alone; }
  _doors() { // garage doors, left to right: open or not
    const c = this.c, h = this._hass;
    return (c.garage || Object.keys(h.states).filter((i) => dom(i) === "cover" && h.states[i].attributes.device_class === "garage" && !isHidden(h, c, i))).filter((i) => h.states[i]).map((i) => ["open", "opening", "closing"].includes(h.states[i].state));
  }
  _house(now) {
    const c = this.c, h = this._hass;
    if (c.photo) return `<div style="position:absolute;inset:0;background:url('${encodeURI(c.photo)}') center/cover"></div>`;
    const m = houseModel(h, c), ins = m.filter((f) => !f.outdoor), out = m.find((f) => f.outdoor)?.rooms || [];
    return houseSvg(phaseOf(h.states["sun.sun"], now), ins.map((f) => ({ lit: f.rooms.filter((r) => r.lights).map((r) => r.lit > 0) })), { garage: this._doors(), porch: out.slice(0, 1).some((r) => r.lit), yard: out.slice(1).some((r) => r.lit), view: this._phone ? "165 -200 930 2010" : c.page === "home" ? "0 62 1880 1058" : "0 0 1600 900" });
  }
  /* The house behind the TV pages: painted once, out of focus, as one small picture. Another one only when the house looks different. */
  _still(el, pics, light) {
    const app = this.shadowRoot.querySelector(".app"), w = app.clientWidth, h = app.clientHeight, key = `${pics.map((p) => `${p.f}:${p.o}`)}|${light}|${w}x${h}`;
    if (!w || !h || el._key === key) return;
    el._key = key;
    const got = (this._stills ||= new Map()), load = (f) => {
      if (!got.has(f)) got.set(f, artUrl(this._hass, f).then((u) => { const i = new Image(); i.src = u; return i.decode().then(() => i); }));
      return got.get(f).catch(() => { got.delete(f); return null; });
    };
    Promise.all(pics.map((p) => load(p.f))).then((imgs) => {
      if (el._key !== key) return;
      const W = 480, H = Math.round((W * h) / w), sharp = new OffscreenCanvas(W, H), a = sharp.getContext("2d"), cv = document.createElement("canvas"), b = cv.getContext("2d");
      if (!("filter" in b)) { this._noStill = true; el._key = ""; return this._draw(); }
      if (!imgs[0]) { // no connection: what is there stays, and it tries again
        if (!el.children.length) el.innerHTML = this._house(houseTime());
        return setTimeout(() => { if (el._key === key) el._key = ""; }, 30000);
      }
      for (const f of got.keys()) if (!pics.some((p) => p.f === f)) got.delete(f);
      const shade = (x1, y1, stops) => { const g = a.createLinearGradient(0, 0, x1, y1); for (const [at, o] of stops) g.addColorStop(at, `rgba(6,10,18,${o})`); a.globalAlpha = 1; a.globalCompositeOperation = "source-over"; a.fillStyle = g; a.fillRect(0, 0, W, H); };
      imgs.forEach((i, k) => {
        if (!i) return;
        const z = Math.max(W / i.naturalWidth, H / i.naturalHeight), iw = i.naturalWidth * z, ih = i.naturalHeight * z;
        a.globalCompositeOperation = k ? "screen" : "source-over"; // the lamps shine on top
        a.globalAlpha = k ? pics[k].o : 1;
        a.drawImage(i, (W - iw) * 0.3, 0, iw, ih);
      });
      shade(0, H, [[0, 0.38], [0.22, 0], [0.66, 0], [1, 0.4]]);
      shade(W, 0, [[0.25, 0.3], [0.42, 0.55], [0.75, 0.5], [1, 0.35]]);
      cv.width = W; cv.height = H;
      b.filter = `blur(${W * 0.0085}px) brightness(${light})`;
      b.drawImage(sharp, -W * 0.025, -H * 0.025, W * 1.05, H * 1.05); // larger, so that the edges stay full
      el.classList.add("still");
      const old = [...el.children];
      el.append(cv);
      cv.offsetWidth; // the fade starts from here
      cv.classList.add("in");
      setTimeout(() => old.forEach((x) => x.remove()), 2200);
    });
  }
  /* Shows pictures in el. Another room or time of day fades in once it is loaded; lamps fade on and off in place. */
  _art(el, pics, draw, spin = [], crop = null) {
    if (!el) return;
    const key = `${pics.map((p) => `${p.f}:${p.o}`)}|${spin.map((x) => x.k)}`;
    if (el._key === key) return;
    el._key = key;
    const base = pics[0].f, load = (fr, p) => {
      const img = new Image();
      img.alt = "";
      img.dataset.f = p.f;
      fr.insertBefore(img, fr.querySelector(":scope > .mv")); // the lamps lie side by side, below what turns
      return artUrl(this._hass, p.f).then((u) => { img.src = u; return img.decode(); }).catch(() => { img.remove(); if (p.f === base && !fr._old) { fr.innerHTML = draw(); setTimeout(() => { fr.dataset.f = el._key = ""; }, 30000); /* then try again */ } });
    };
    let fr = [...el.children].find((x) => x.dataset?.f === base && !x._old);
    if (!fr) {
      fr = document.createElement("div");
      fr.className = crop ? "fr crop" : "fr";
      if (crop) ["--cx", "--cy", "--cw"].forEach((k, i) => fr.style.setProperty(k, Number(crop[i])));
      fr.dataset.f = base;
      const first = pics.map((p) => load(fr, p));
      fr._ready = Promise.all(first).then(() => {
        if (fr._old) return fr.remove();
        this._lamps(fr, fr._want);
        fr.classList.add("in");
        setTimeout(() => { for (const x of [...el.children]) if (x !== fr && x.compareDocumentPosition(fr) & Node.DOCUMENT_POSITION_FOLLOWING) x.remove(); }, 700);
      });
      for (const x of el.children) if (!x.classList.contains("in")) x._old = true;
      el.append(fr);
    }
    fr._want = pics;
    fr._spin = spin;
    for (const x of el.children) if (x !== fr && x.compareDocumentPosition(fr) & Node.DOCUMENT_POSITION_PRECEDING) { x._old = true; x.remove(); }
    fr._ready.then(() => Promise.all(pics.slice(1).filter((p) => ![...fr.children].some((i) => i.dataset.f === p.f)).map((p) => load(fr, p)))).then(() => requestAnimationFrame(() => this._lamps(fr, fr._want)));
    fr._ready.then(() => this._turn(fr));
  }
  /* Fans in the picture: they turn while the real one is on. Without all their strips the picture stays still. */
  _turn(fr) {
    const base = fr.querySelector(":scope > img");
    if (!base?.naturalHeight) return;
    for (const m of fr.querySelectorAll(".mv")) if (!fr._spin.some((x) => x.k === m.dataset.k)) m.classList.remove("on");
    for (const x of fr._spin) {
      let m = [...fr.querySelectorAll(".mv")].find((e) => e.dataset.k === x.k);
      if (!m) {
        m = document.createElement("div");
        m.className = "mv";
        m.dataset.k = x.k;
        m.innerHTML = `<div class="mw"><div class="st"></div></div>`;
        m.style.cssText = `--ar:${base.naturalWidth / base.naturalHeight};--n:${Number(x.n)};--t:${Number(x.t)}s`;
        ["left", "top", "width", "height"].forEach((p, i) => { m.firstChild.style[p] = `${Number(x.at[i])}%`; });
        fr.append(m);
      }
      const st = m.firstChild.firstChild, has = (f) => [...st.children].find((i) => i.dataset.f === f);
      Promise.all(x.pics.filter((p) => !has(p.f)).map((p) => {
        const img = new Image();
        img.alt = "";
        img.dataset.f = p.f;
        if (p === x.pics[0]) st.prepend(img); else st.append(img);
        return artUrl(this._hass, p.f).then((u) => { img.src = u; return img.decode(); }).catch((e) => { img.remove(); throw e; });
      })).then(() => requestAnimationFrame(() => {
        const now = fr._spin.find((y) => y.k === x.k);
        if (!now) return;
        for (const i of [...st.children].slice(1)) i.style.opacity = now.pics.find((p) => p.f === i.dataset.f)?.o ?? 0;
        m.classList.toggle("on", now.pics.every((p) => has(p.f)?.naturalWidth));
      }), () => m.classList.remove("on"));
    }
  }
  /* A drawing in place of pictures. */
  _drawing(el, svg) { if (el && el._key !== svg) { el._key = svg; el.innerHTML = svg; } }
  _lamps(fr, pics) { for (const i of fr.querySelectorAll(":scope > img + img")) i.style.opacity = pics.find((p) => p.f === i.dataset.f)?.o ?? 0; }

  /* ---- pieces ---- */
  _sure(key) { return this._ask === key && this._askSt === this._hass.states[key]?.state; }

  _item(id, { sub, sec, dim } = {}) {
    const h = this._hass, c = this.c, s = h.states[id];
    if (!s) return "";
    const d = dom(id), gone = GONE.includes(s.state) && !(d === "script"), name = nameOf(h, c, id, !sec), sure = this._sure(id);
    let on = ["on", "playing", "open", "opening", "cleaning", "mowing"].includes(s.state), act = "toggle", icon = s.attributes.icon || ICON[d] || "mdi:circle-outline", text = gone ? "Unavailable" : on ? "On" : "Off", cls = "";
    if (d === "lock") { on = false; act = "lock"; cls = s.state === "locked" ? "" : "warn"; icon = s.state === "locked" ? "mdi:lock" : "mdi:lock-open-variant"; text = sure ? "Tap again to unlock" : gone ? "Unavailable" : cap(s.state); }
    else if (d === "cover") { on = false; act = "cover"; const cl = s.state === "closed"; cls = cl ? "" : "warn"; icon = cl ? "mdi:garage-variant" : "mdi:garage-open-variant"; text = sure ? `Tap again to ${cl ? "open" : "close"}` : gone ? "Unavailable" : cap(s.state); }
    else if (d === "media_player") { act = "more"; text = gone ? "Unavailable" : s.state === "playing" ? [s.attributes.media_title, s.attributes.media_artist].filter(Boolean).join(" · ") || "Playing" : cap(s.state); if (/tv|canvas/i.test(id + name)) { icon = "mdi:television"; } }
    else if (["vacuum", "lawn_mower", "valve"].includes(d)) { act = "more"; text = gone ? "Unavailable" : cap(s.state); }
    else if (d === "switch") { act = "switch"; if (!s.attributes.icon && s.attributes.device_class === "outlet") icon = "mdi:power-socket-us"; text = sure ? `Tap again to turn ${on ? "off" : "on"}` : text; }
    const bright = d === "light" && !gone && (s.attributes.supported_color_modes || []).some((x) => !["onoff", "unknown"].includes(x));
    if (d === "light" && on && s.attributes.brightness) text = `${Math.round(s.attributes.brightness / 2.55)}%`;
    if (d === "light" && !gone && !on) text = "Tap to turn on";
    const btn = `<button class="b ${bright && (!sub || dim) ? "" : on ? "on" : ""} ${sure ? "sure" : cls}" data-a="${act}" data-v="${esc(id)}" ${gone ? "disabled" : ""} ${act === "toggle" ? `aria-pressed="${on}"` : ""}>${ic(icon)}<span class="t"><b>${esc(name)}</b><span>${esc(sub ? `${sub}${on && text !== "On" ? ` · ${text}` : ""}` : text)}</span></span></button>`;
    if (!bright || (sub && !dim)) return btn;
    const p = on ? Math.round((s.attributes.brightness || 0) / 2.55) : 0;
    return `<div class="sl ${on ? "on" : ""}">${btn}<div class="rg"><input type="range" min="0" max="100" value="${p}" style="--p:${p}%" data-r="light" data-v="${esc(id)}" aria-label="${esc(name)} brightness"></div></div>`;
  }

  _alarm() {
    const id = this.c.alarm, s = this._hass.states[id];
    if (!s) return "";
    const armed = s.state.startsWith("armed"), trig = ["triggered", "pending"].includes(s.state), gone = GONE.includes(s.state);
    const label = { armed_away: "Armed away", armed_home: "Armed home", armed_night: "Armed night", arming: "Arming…", pending: "Entry delay", triggered: "Alarm!", disarmed: "Alarm off", disarming: "Turning off…" }[s.state] || (gone ? "Alarm unavailable" : cap(s.state));
    const f = Number(s.attributes.supported_features || 0), b = [["home", "Home", 1], ["away", "Away", 2], ["night", "Night", 4]].filter((x) => f & x[2]);
    return `<button class="al ${trig ? "trig" : armed || s.state === "arming" ? "armed" : gone ? "gone" : ""}" data-a="more" data-v="${esc(id)}">${ic(trig ? "mdi:shield-alert" : armed ? "mdi:shield-lock" : "mdi:shield-off-outline")}${esc(label)}</button>`
      + (s.state === "disarmed" ? `<div style="display:grid;grid-template-columns:repeat(${b.length},1fr);gap:8px">${b.map(([k, l]) => `<button class="b cen" data-a="arm" data-v="${k}"><span class="t"><b>Arm ${l.toLowerCase()}</b></span></button>`).join("")}</div>`
        : gone ? "" : `<button class="b cen" data-a="more" data-v="${esc(id)}"><span class="t"><b>Turn off with code</b></span></button>`);
  }

  _thermo(id, mini) {
    const s = this._hass.states[id];
    if (!s) return "";
    const v = climateView(s, this._pend[id]), n = esc(this.c.names?.[id] || nameOf(this._hass, this.c, id, false).replace(/ thermostat$/i, "")), t = (x) => (x == null ? "–" : Math.round(x));
    const step = (key, val, lab) => `<div class="stp"><button class="rb" data-a="temp" data-v="${esc(id)}|${key}|-1" aria-label="${n} ${lab} lower">${ic("mdi:minus")}</button><div class="v">${mini ? "" : `<small>${lab}</small>`}${t(val)}°</div><button class="rb" data-a="temp" data-v="${esc(id)}|${key}|1" aria-label="${n} ${lab} higher">${ic("mdi:plus")}</button></div>`;
    if (mini) return `<div class="th mini ${v.kind}"><button class="nm" data-a="more" data-v="${esc(id)}"><b>${n}</b><span>${esc(v.label)}${v.dual && v.can ? ` · ${t(v.low)}–${t(v.high)}°` : ""}</span></button><span class="cur">${t(v.cur)}°</span>${v.can && !v.dual ? step("temperature", v.target, "Target") : ""}</div>`;
    const modes = (s.attributes.hvac_modes || []).filter((m) => ["off", "heat", "cool", "heat_cool", "auto"].includes(m));
    return `<div class="th ${v.kind}"><div class="hd"><b>${n}</b><span>${esc(v.label)}</span></div><div class="rw"><button class="rd" data-a="more" data-v="${esc(id)}"><b>${t(v.cur)}<sup>°</sup></b><small>${v.hum != null ? `${t(v.hum)}% humidity` : "Now"}</small></button>
      ${v.can ? (v.dual ? step("target_temp_low", v.low, "Heat to") + step("target_temp_high", v.high, "Cool to") : step("temperature", v.target, "Target")) : ""}</div>
      <div class="md">${modes.map((m) => `<button class="${s.state === m ? "on" : ""}" data-a="mode" data-v="${esc(id)}|${m}" aria-pressed="${s.state === m}">${{ off: "Off", heat: "Heat", cool: "Cool", heat_cool: "Auto", auto: "Auto" }[m]}</button>`).join("")}</div></div>`;
  }

  /* ---- pages ---- */
  _p_home(h, c) {
    const st = h.states, on = lightsOn(h, c), att = attention(h, c);
    const people = Object.keys(st).filter((i) => dom(i) === "person" && !isHidden(h, c, i));
    this._slot("hero", `<div class="chips">${people.map((i) => {
        const n = esc((c.names?.[i] || st[i].attributes.friendly_name || i).split(" ")[0]), pic = st[i].attributes.entity_picture, w = st[i].state;
        return `<button class="chip ${w === "home" ? "on" : ""}" data-a="more" data-v="${esc(i)}"><i ${pic ? `style="background-image:url('${esc(pic)}')"` : ""}>${pic ? "" : n[0]}</i><span>${n}${GONE.includes(w) ? "" : `<br><small>${w === "home" ? "Home" : w === "not_home" ? "Away" : esc(w)}</small>`}</span></button>`;
      }).join("")}${c.guest_mode && st[c.guest_mode] ? `<button class="chip ${st[c.guest_mode].state === "on" ? "on" : ""}" data-a="toggle" data-v="${esc(c.guest_mode)}" aria-pressed="${st[c.guest_mode].state === "on"}"><i>${ic("mdi:account-multiple-plus-outline")}</i><span>Guests<br><small>${st[c.guest_mode].state === "on" ? "Guest mode on" : "Off"}</small></span></button>` : ""}</div>`);
    const doors = Object.keys(st).filter((i) => (dom(i) === "lock" || (dom(i) === "cover" && st[i].attributes.device_class === "garage")) && !isHidden(h, c, i) && !away(h, i)).sort((a, b) => (dom(a) < dom(b) ? 1 : -1));
    const sensors = att.filter((a) => !doors.includes(a.id));
    this._slot("sec", `<div class="ph">${ic("mdi:shield-home-outline")}Security<span class="sp"></span>${this._link("security")}</div><div class="col">${this._alarm()}<div class="two">${doors.map((i) => this._item(i, { sec: true })).join("")}</div>
      ${sensors.length ? `<button class="b warn" data-a="${sensors.length > 1 ? "nav" : "more"}" data-v="${esc(sensors.length > 1 ? this._path("security") : sensors[0].id)}">${ic(sensors[0].icon)}<span class="t"><b>${esc(sensors.length > 1 ? `${sensors.length} open` : nameOf(h, c, sensors[0].id, false))}</b><span>${esc(sensors.length > 1 ? sensors.map((x) => nameOf(h, c, x.id, false)).join(", ") : sensors[0].text)}</span></span></button>` : ""}</div>`);
    const sc = (c.scenes || []).filter((x) => st[x.entity] && !(away(h, x.entity)));
    this.shadowRoot.querySelector('[data-s="scn"]').hidden = !sc.length;
    this._slot("scn", `<div class="sgrid">${sc.map((x) => {
      const k = `scene:${x.name}`, run = st[x.entity].state === "on" && dom(x.entity) === "script";
      return `<button class="b ${this._sure(k) ? "sure" : run ? "on" : ""}" data-a="scene" data-v="${esc(x.name)}">${ic(x.icon || "mdi:creation-outline")}<span class="t"><b>${esc(this._sure(k) ? "Tap again to run" : x.name)}</b>${run ? "<span>Running</span>" : ""}</span></button>`;
    }).join("")}</div>`);
    this._loadUse();
    let lamps = homeLights(h, c, this._use);
    const calm = 2500 - (Date.now() - (this._touched || 0));
    clearTimeout(this._sortT);
    if (calm > 0 && this._lampsWere) {
      lamps = holdOrder(lamps, this._lampsWere);
      this._sortT = setTimeout(() => this.isConnected && this._draw(), calm + 50);
    }
    this._lampsWere = lamps;
    const where = (i) => h.areas?.[c.rooms?.[i] || areaOf(h, i)]?.name || "";
    this._slot("lights", `<div class="ph">${ic("mdi:lightbulb-outline")}Lights<span class="sp"></span>${on.length ? `<button class="lk" data-a="alloff">${this._sure("alloff") ? "Tap again" : "All off"}</button>` : ""}${this._link("lights") || this._link("rooms")}</div>${lamps.length ? this._fitList("Lights", lamps.map((i) => this._item(i, { sub: where(i) || " " })), "two") : `<div class="empty">All lights are off. Open ${this._path("lights") ? "Lights" : "Rooms"} to turn one on.</div>`}`);
    const cl = this._climates();
    this._slot("clim", `<div class="ph">${ic("mdi:thermometer")}Climate<span class="sp"></span>${this._link("climate")}</div>${cl.length ? this._fitList("Climate", cl.map((i) => this._thermo(i, true))) : `<div class="empty">No thermostats found.</div>`}`);
    const ev = happening(h, c);
    this._slot("now", `<div class="ph">${ic("mdi:pulse")}Right now</div>${ev.length ? this._fitList("Right now", ev.map((x) => `<button class="b" data-a="${x.reset ? "reset" : x.clear ? "clear" : "more"}" data-v="${esc(x.clear || x.id)}">${ic(x.icon)}<span class="t"><b>${esc(x.name || nameOf(h, c, x.id, false))}</b><span>${esc(x.text)}${x.clear ? " · tap to clear" : ""}</span></span></button>`)) : `<div class="empty">All quiet. TVs, music, motion, appliances and low batteries show up here.</div>`}`);
  }

  /** A TV starts its screen saver after ten minutes, and that closes the page. Not while a video plays: a black one without sound, behind everything. */
  _awake() {
    if (!(document.querySelector("hc-main") || /CrKey/.test(navigator.userAgent))) return; // only on the TV itself
    let v = this._awV;
    if (!v) {
      v = this._awV = document.createElement("video");
      Object.assign(v, { muted: true, loop: true, playsInline: true, src: STILL_VIDEO });
      v.style.cssText = "position:fixed;inset:0;width:100%;height:100%;object-fit:fill;pointer-events:none";
      navigator.wakeLock?.request("screen").catch(() => {});
    }
    if (!v.isConnected) this.shadowRoot.prepend(v);
    if (v.paused) v.play().catch(() => {});
  }

  /** The page for a TV. */
  _p_tv(h, c, now) {
    if (!this._ready()) return;
    const st = h.states, tz = h.config?.time_zone, app = this.shadowRoot.querySelector(".app");
    const row = (icon, title, sub = "", cls = "", end = "") => `<div class="tr ${cls}">${ic(icon)}<span class="t"><b>${esc(title)}</b>${sub ? `<span>${esc(sub)}</span>` : ""}</span>${end}</div>`;
    const card = (title, rows) => (rows.length ? `<h3>${title}</h3>${rows.slice(0, rows.length > 3 ? 2 : 3).join("")}${rows.length > 3 ? `<div class="more">and ${rows.length - 2} more</div>` : ""}` : "");
    const time = (t) => new Date(t).toLocaleTimeString([], { hour: "numeric", minute: "2-digit", timeZone: tz });
    // the doorbell takes over
    const ev = tvEvent(h, c), was = app.classList.contains("ev");
    app.classList.toggle("ev", !!ev);
    const said = (e) => SEEN[e.type] || [cap(e.type), "mdi:motion-sensor"];
    if (ev) {
      this._loadLog();
      const [w, i] = said(ev), past = (this._log || []).filter((e) => e.t < ev.t - 1000 && cameraOf(h, c, e.id) === ev.cam).slice(0, 4);
      const key = `${ev.cam}|${ev.ring}`;
      if (this._evKey !== key) { this._evKey = key; this._slot("tcam", `<div class="${ev.ring ? "ring" : ""}"><div class="cam"><img alt="" data-cam="${esc(ev.cam)}"><i class="lv" data-live="${esc(ev.cam)}"></i></div></div><div class="tinf" data-s="tinf"></div>`); this._slots.tinf = null; }
      this._slot("tinf", `<div class="k">${ic(i)}</div><h2>${esc(w)}</h2><p>${esc(nameOf(h, c, ev.cam, false))} · ${esc(time(ev.t))}</p>${past.length ? `<ul>${past.map((e) => `<li><time>${esc(time(e.t))}</time>${esc(said(e)[0])}</li>`).join("")}</ul>` : ""}`);
      this._lives();
      if (!this._evT) { this._cams(true); this._evT = setInterval(() => { this._cams(); this._draw(); }, 5000); }
    } else if (was || this._evKey) {
      clearInterval(this._evT);
      this._evT = this._evKey = null;
      setTimeout(() => { if (!this._evKey) this._slot("tcam", ""); }, 1000); // ends the video once it has faded
    }
    // the picture stands still for hours: everything moves a little every minute
    const m = now.getMinutes();
    this.shadowRoot.querySelector(".tvs").style.translate = `${[0, 8, 14, 8, 0, -8, -14, -8][m % 8]}px ${[0, 5, 0, -5][m % 4]}px`;
    const p = now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }).split(/\s/);
    const clock = `<b>${esc(p[0])}${p[1] ? `<small>${esc(p[1])}</small>` : ""}</b>`, today0 = `<span>${esc(now.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" }))}</span>`;
    this._slot("tvh", `<h2>${esc(tvGreeting(h, now.getHours()))}</h2>`);
    this._slot("bck", clock + today0);
    const w = st[c.weather], sky = (x) => cap(x === "partlycloudy" ? "partly cloudy" : String(x).replace(/-/g, " "));
    this._forecast(h, c);
    const date = new Date().toLocaleDateString("en-CA", { timeZone: tz }), fc = this._fc || [], today = fc.find((d) => d.datetime.slice(0, 10) === date); // the date as written: it is a day, not a moment
    this._slot("bwx", w && !GONE.includes(w.state) ? `<div class="n">${ic("mdi:" + (WX[w.state] || "thermometer"))}${w.attributes.temperature == null ? "–" : Math.round(w.attributes.temperature)}°</div><p>${esc(sky(w.state))}${today?.temperature != null ? ` · ${Math.round(today.temperature)}°${today.templow != null ? ` / ${Math.round(today.templow)}°` : ""}` : ""}</p>` : "");
    this._chips([...inbox(h, c).filter((x) => !x.reset).slice(0, 3).map((x) => [x.urgent ? "ur" : "", `${ic(x.icon)}${esc(x.name)}<span>${esc(x.text)}</span>`]),
      ...tvSeen(h, c).map((e) => ["sn", `${ic(said(e)[1])}${esc(said(e)[0])}<span>${esc(nameOf(h, c, e.cam, false))} · ${esc(time(e.t))}</span>`])]);
    // the state of the house in one quiet line; only what needs a look gets a card
    const al = st[c.alarm], armed = al?.state.startsWith("armed"), bad = ["triggered", "pending"].includes(al?.state), att = attentionLines(h, c), mute = silent(h, c), line = [];
    const warm = this._climates().filter((i) => st[i].attributes.current_temperature != null);
    if (al) line.push(["mdi:shield-" + (bad ? "alert" : al.state === "armed_home" ? "home" : armed ? "lock" : "off-outline"), GONE.includes(al.state) ? "Alarm unavailable" : al.state === "disarmed" ? "Alarm off" : al.state === "triggered" ? "Alarm!" : al.state === "pending" ? "Entry delay" : cap(al.state), bad ? "bad" : ""]);
    if (!att.length) line.push(mute.length ? ["mdi:lock-question", `Nothing open, ${mute.length} sensor${mute.length > 1 ? "s aren't" : " isn't"} reporting`] : ["mdi:lock-check-outline", "Everything closed and locked", "ok"]);
    if (warm.length) line.push(["mdi:thermometer", warm.slice(0, 4).map((i) => `${nameOf(h, c, i, false).replace(/ thermostat$/i, "")} ${Math.round(st[i].attributes.current_temperature)}°`).join(" · ")]);
    this._slot("tst", line.map(([i, t, k = ""]) => `<span class="${k}">${ic(i)}${esc(t)}</span>`).join(""));
    const look = att.map((x) => row(x.icon, x.title, x.text, `${x.rank ? "warn" : "bad"}${x.many ? " many" : ""}`));
    if (al?.state === "triggered") look.unshift(row("mdi:shield-alert", "Alarm!", "", "bad"));
    this._slot("tlook", card("Needs a look", look));
    // what is on
    const on = lightsOn(h, c), rooms = [...new Set(on.map((i) => h.areas?.[c.rooms?.[i] || areaOf(h, i)]?.name || nameOf(h, c, i, false)))];
    const mu = tvMusic(h, c), now2 = happening(h, c).filter((x) => x.id !== mu?.id && !x.reset && !x.shows && !/battery/.test(x.icon) && !(c.notices || []).some((n) => n.entity === x.id)).map((x) => row(x.icon, x.name || nameOf(h, c, x.id, false), x.text));
    if (on.length) now2.unshift(row("mdi:lightbulb-on-outline", `${on.length} light${on.length > 1 ? "s" : ""} on`, rooms.join(", "), "gold many"));
    if (!now2.length && !look.length) now2.push(row("mdi:home-outline", "All quiet", "No lights on"));
    this._slot("tnow", card("Right now", now2));
    this._music(mu, h);
    this._seenCams(h, c, said, time);
    this._news = tvNews(h, c);
    if (!this._news.length || !this._newsAt) this._headline();
    if (!this._muT) this._muT = setInterval(() => this._turns(), 1000);
    this._turns();
    this._awake();
    // what comes next: the calendar, and the weather while no music plays: there are always at least three boxes
    this._loadAgenda(h, c);
    const ag = agenda(this._cal || [], Date.now(), tz, 3), key = (t) => new Date(t).toLocaleDateString("en-CA", { timeZone: tz }), day = (t) => (key(t) === key(Date.now()) || t < Date.now() ? "Today" : key(t) === key(Date.now() + 864e5) ? "Tomorrow" : new Date(t).toLocaleDateString([], { weekday: "long", timeZone: tz }));
    const plan = ag.length ? ag.map((e) => row(e.day ? "mdi:calendar-blank-outline" : "mdi:clock-outline", e.name, `${day(e.t)}${e.day ? "" : `, ${time(e.t)}`}`)) : this._cal?.length ? [row("mdi:calendar-blank-outline", "Nothing planned", "In the next seven days")] : [];
    this._slot("tcal", card("Coming up", plan));
    const days = fc.filter((d) => d.datetime.slice(0, 10) > date).slice(0, 3);
    this._slot("tday", days.length ? `<h3>The next days</h3><div class="tdy">${days.map((d) => `<div><span>${esc(new Date(`${d.datetime.slice(0, 10)}T12:00:00Z`).toLocaleDateString([], { weekday: "short", timeZone: "UTC" }))}</span>${ic("mdi:" + (WX[d.condition] || "weather-cloudy"))}<b>${Math.round(d.temperature)}°${d.templow != null ? ` <i>${Math.round(d.templow)}°</i>` : ""}</b></div>`).join("")}</div>` : "");
    const box = this.shadowRoot.querySelector(".tvw"), used = [look.length, now2.length, mu, 0, plan.length].map(Boolean);
    used[3] = !mu && days.length > 0 && used.filter(Boolean).length < 3;
    used.forEach((u, i) => box.children[i].classList.toggle("no", !u));
    box.className = `tvw n${used.filter(Boolean).length}`;
  }

  /** Music in the TV's room: a card on the page of the house, and a page of its own. */
  /** The messages of a TV page. Only the ones that are new or over change; the others are not touched. Then: how much room is left below. */
  _chips(list) {
    const box = this.shadowRoot.querySelector(".tban"), tvs = this.shadowRoot.querySelector(".tvs"), old = [...box.children];
    const now = list.map(([cls, html]) => {
      const k = `${cls}|${html}`, at = old.findIndex((x) => x._k === k);
      if (at >= 0) return old.splice(at, 1)[0];
      const el = document.createElement("div");
      el._k = k; el.className = cls; el.innerHTML = html;
      el.animate?.([{ opacity: 0 }, { opacity: 1 }], 900);
      return el;
    });
    old.forEach((x) => x.remove());
    now.forEach((el, i) => { if (box.children[i] !== el) box.insertBefore(el, box.children[i] || null); });
    const head = tvs.querySelector(".tbh"), top = head.offsetTop + head.offsetHeight + 20;
    this._room = tvs.clientHeight - top;
    tvs.style.setProperty("--top", `${top}px`);
    tvs.style.setProperty("--h", `${this._room}px`);
  }

  _music(mu, h) {
    this._mu = mu;
    if (!mu) return; // the page keeps its content while it fades
    const pic = mu.pic ? h.hassUrl?.(mu.pic) || mu.pic : "", cover = `<span class="cv">${ic("mdi:music")}${pic ? `<img alt="" src="${esc(pic)}" onload="this.animate([{opacity:0},{opacity:1}],600)" onerror="this.remove()">` : ""}</span>`, bar = mu.pos != null ? `<div class="tpos"><i></i></div>` : "";
    this._slot("tmus", `<div class="tmu">${cover}<div class="t"><h3>${esc(mu.room || "Music")}</h3><b>${esc(mu.title)}</b>${mu.sub ? `<span>${esc(mu.sub)}</span>` : ""}${bar}</div></div>`);
    const mid = this.shadowRoot.querySelector(".tbm"), other = mid.dataset.song && mid.dataset.song !== mu.title;
    mid.dataset.song = mu.title;
    if (other) mid.animate([{ opacity: 0, filter: "blur(18px)" }, { opacity: 1, filter: "blur(0)" }], { duration: 1300, easing: "ease-out" }); // the next song comes into focus too
    this._slot("tbm", `${cover}<div class="x"><h3>${esc(mu.room ? `Playing in ${mu.room}` : "Playing")}</h3><h1 class="${mu.title.length > 30 ? "l" : ""}">${esc(mu.title)}</h1>${mu.sub ? `<p>${esc(mu.sub)}</p>` : ""}${mu.album && mu.album !== mu.sub ? `<p>${esc(mu.album)}</p>` : ""}${bar}${bar && `<div class="ttm"><span></span><span></span></div>`}</div>`);
    mid.style.setProperty("--cv", `${Math.min(390, this._room)}px`);
  }

  /** The cameras that just saw something, with the picture they took. */
  _seenCams(h, c, said, time) {
    const l = this._tcs = tvCams(h, c), box = this.shadowRoot.querySelector(".tcs"), key = l.map((e) => e.cam).join();
    if (!l.length) return; // the page keeps its content while it fades
    if (box.dataset.k !== key) {
      box.dataset.k = key;
      box.className = `tcs n${l.length}`;
      box.innerHTML = l.map((e, i) => `<div class="c"><img alt="" data-cam="${esc(e.cam)}"><div data-s="tc${i}"></div></div>`).join("");
      l.forEach((e, i) => { this._slots[`tc${i}`] = null; });
      this._cams(true);
    }
    box.style.setProperty("--k", Math.min(1, this._room / [529, 331, 441][l.length - 1]).toFixed(3));
    l.forEach((e, i) => this._slot(`tc${i}`, `${ic(said(e)[1])}<b>${esc(nameOf(h, c, e.cam, false))}</b><span>${esc(said(e)[0])} · ${esc(time(e.t))}</span>`));
  }

  /** The next headline. It goes out of focus and the next one comes into focus; the card itself stays. */
  _headline() {
    const box = this.shadowRoot.querySelector(".tnews"), l = this._news || [];
    if (!l.length) { box.replaceChildren(); this._newsAt = 0; return; }
    const n = l[(l.findIndex((x) => x.id === this._newsId) + 1) % l.length], old = box.firstElementChild, key = `${n.source}|${n.title}`;
    this._newsAt = Date.now();
    this._newsId = n.id;
    if (old?._k === key) return;
    const el = document.createElement("div");
    el._k = key;
    el.innerHTML = `<h3>${esc(n.source)}<i>${l.length > 1 ? l.map((x) => `<u class="${x.id === n.id ? "on" : ""}"></u>`).join("") : ""}</i></h3><b>${esc(n.title)}</b>${n.text ? `<p>${esc(n.text)}</p>` : ""}`;
    if (n.logo) {
      const img = new Image();
      img.alt = "";
      img.onerror = () => img.remove(); // without a picture the name is enough
      img.src = this._hass.hassUrl?.(n.logo) || n.logo; // on a TV the page comes from another address
      el.prepend(img);
    }
    const show = () => {
      box.replaceChildren(el);
      const b = el.querySelector("b");
      box.classList.toggle("lng", b.offsetHeight > 40); // a long headline leaves room for one line of text
      if (old) el.animate([{ opacity: 0, filter: "blur(12px)" }, { opacity: 1, filter: "blur(0)" }], { duration: 800, easing: "ease-out" });
    };
    if (!old || this._page !== "house") return show();
    old.animate([{ opacity: 1, filter: "blur(0)" }, { opacity: 0, filter: "blur(12px)" }], { duration: 600, easing: "ease-in", fill: "forwards" }).finished.then(show, show);
  }

  /** Whose turn it is. A new song is shown at once. Motion: the cameras come five seconds later, when they have a new picture, and stay until 20 seconds after the last one.
      While the doorbell fills the screen, everything else waits. */
  _turns() {
    if (!this._hass || !this.isConnected) return;
    const now = Date.now(), mu = this._mu && tvMusic(this._hass, this.c), sr = this.shadowRoot, app = sr.querySelector(".app"), has = { music: !!mu, cams: !!this._tcs?.length && now - this._tcs[0].t < (Number(this.c.tv_motion) || 15) * 6e4, news: !!this._news?.length };
    if (app.classList.contains("ev")) { this._evAt ||= now; return; }
    if (this._evAt) { this._pageAt = (this._pageAt || now) + now - this._evAt; this._evAt = null; }
    const seen = Math.max(0, ...(this._tcs || []).filter((e) => !e.ring).map((e) => e.t));
    if (this._seenT == null) this._seenT = seen; // what was before the page opened is not news
    else if (seen > this._seenT) { this._seenT = seen; this._camAt ||= now + 5000; }
    let p = this._page || "house", came = false;
    if (this._camAt && now >= this._camAt) { this._camAt = null; came = has.cams; }
    if (came) { if (p === "cams") this._cams(); p = "cams"; this._pageAt = now; }
    else if (mu && this._muKey !== mu.title && p !== "cams") { p = "music"; this._pageAt = now; }
    else if ((p !== "house" && !has[p]) || now - (this._pageAt ||= now) >= tvStay(p, has) * 1000) { p = tvNext(p, has); this._pageAt = now; }
    this._muKey = mu ? mu.title : null;
    // a headline stays for 20 seconds; one that was cut short comes back with the page
    if (has.news && p !== this._page && this._page === "house") this._newsOut = now - this._newsAt >= 12e3 ? "read" : "cut";
    else if (has.news && p === "house" && this._page !== "house" && this._newsOut) { if (this._newsOut === "read") this._headline(); else this._newsAt = now; this._newsOut = null; }
    else if (has.news && p === "house" && now - this._newsAt >= 2e4 && tvStay(p, has) * 1000 - (now - this._pageAt) > 15e3) this._headline();
    if (p === "cams" && this._page !== p) this._cams();
    this._page = p;
    app.classList.toggle("big", p === "music");
    app.classList.toggle("cams", p === "cams");
    app.classList.toggle("alt", p !== "house");
    if (mu?.pos != null) {
      const mmss = (x) => `${Math.floor(x / 60)}:${String(Math.floor(x % 60)).padStart(2, "0")}`;
      sr.querySelectorAll(".tpos i").forEach((i) => { i.style.width = `${(mu.pos / mu.len) * 100}%`; });
      sr.querySelectorAll(".ttm span").forEach((x, i) => { x.textContent = mmss(i ? mu.len : mu.pos); });
    }
  }

  async _loadAgenda(h, c) {
    if (Date.now() - (this._calT || 0) < 6e5) return;
    this._calT = Date.now();
    const ids = c.tv_calendars || Object.keys(h.states).filter((i) => dom(i) === "calendar" && !isHidden(h, c, i) && !GONE.includes(h.states[i].state));
    const span = `?start=${new Date().toISOString()}&end=${new Date(Date.now() + 7 * 864e5).toISOString()}`;
    this._cal = await Promise.all(ids.map((i) => h.callApi("GET", `calendars/${i}${span}`).catch(() => [])));
    if (this.isConnected) this._draw();
  }

  _forecast(h, c) {
    if (!h.states[c.weather] || this._unsubFc) return;
    this._unsubFc = h.connection.subscribeMessage((m) => { this._fc = m.forecast; this._draw(); }, { type: "weather/subscribe_forecast", forecast_type: "daily", entity_id: c.weather });
    this._unsubFc.catch?.(() => {});
  }

  _climates() {
    const h = this._hass, lv = (i) => { const f = h.areas?.[areaOf(h, i)]?.floor_id; return h.floors?.[f]?.level ?? { second_floor: 2, first_floor: 1, basement: -1 }[f] ?? 0; };
    return Object.keys(h.states).filter((i) => dom(i) === "climate" && !isHidden(h, this.c, i) && !away(h, i)).sort((a, b) => lv(b) - lv(a));
  }

  get firstPage() { return boards[this._base]?.views?.[0]?.path || ""; }

  _path(page) { // the view that shows a given page
    const v = boards[this._base]?.views || [];
    return v.find((x) => x.path === (this.c.links?.[page] || page))?.path;
  }
  _link(page) { const p = this._path(page); return p ? `<button class="lk" data-a="nav" data-v="${esc(p)}">View all${ic("mdi:chevron-right")}</button>` : ""; }

  _p_rooms(h, c) {
    const floors = houseModel(h, c), all = floors.flatMap((f) => f.rooms);
    if (!all.length) return this._slot("doll", `<div class="panel empty">No rooms yet. Give your devices an area in Settings → Areas, and they show up here.</div>`);
    const want = decodeURIComponent(location.hash.slice(1));
    if (want && this._hash !== want) { // #kitchen, or #floor:upstairs for the first room there
      const fp = floorPack()?.list.find((f) => want === `floor:${f.id}`), to = want.startsWith("floor:") ? all.find((r) => r.floor === want.slice(6) && !r.outdoor) : all.find((r) => r.id === want);
      if (fp || to) { if (to) this._room = to.id; this._at = fp ? fp.id : "room"; this._hash = want; this._pick = false; }
    }
    const sel = all.find((r) => r.id === this._room) || all.find((r) => r.lit) || all.find((r) => r.id === c.start_room) || all[0];
    this._room = sel.id;
    const hp = floorPack(), lvl = hp ? (this._at ??= "") : "room";
    this._stack(hp, all, lvl);
    if (lvl !== "room") return this._floorPage(hp, floors, all, lvl);
    const playing = sel.items.find((i) => h.states[i].state === "playing"), rp = this.shadowRoot.querySelector(".rp"), scene = sceneFor(floors, sel, c);
    rp.classList.toggle("ph0", !!sel.picture);
    rp.style.backgroundImage = sel.picture ? `url("${encodeURI(sel.picture)}")` : "";
    if (sel.picture) { rp.replaceChildren(); rp._key = ""; } else {
      const ph = phaseOf(h.states["sun.sun"]), lit = sel.lights ? sel.lit / sel.lights : 0, k = roomKind(sel.name, sel.outdoor);
      const draw = () => ["porch", "drive"].includes(k) ? this._house(houseTime()) : roomSvg({ kid: "bed", laundry: "bath", basement: "media", patio: "yard" }[k] || k, ph, lit && 0.45 + 0.55 * lit);
      if (scene) {
        const pics = artOf(h, c, floors, scene, sel, ph, this._doors());
        this._art(rp, pics, draw, spinOf(h, c, scene, sel, pics), ART[scene].phone);
      }
      else if (this._ready()) this._drawing(rp, draw());
    }
    const chip = (i, x) => (x ? `<span>${ic(i)}${esc(x)}</span>` : "");
    this._slot("doll", `${hp ? this._backBtn(hp.list.find((f) => f.rooms?.[sel.id])?.id || "") : ""}<button class="rs" data-a="pick" aria-haspopup="listbox" aria-expanded="${!!this._pick}"><span>${esc(sel.name)}</span>${ic("mdi:chevron-down")}</button>
      ${sel.lights ? `<button class="ra ${sel.lit ? "on" : ""}" data-a="roomlight" data-v="${esc(sel.id)}" aria-pressed="${!!sel.lit}" aria-label="${sel.lit ? "Turn all lights off here" : "Turn all lights on here"}">${ic(sel.lit ? "mdi:lightbulb-on" : "mdi:lightbulb-outline")}</button>` : ""}
      <div class="ri">${chip("mdi:thermometer", sel.temp != null && `${Math.round(sel.temp)}°`)}${chip("mdi:water-percent", sel.humidity != null && `${Math.round(sel.humidity)}%`)}${chip("mdi:lightbulb", sel.lit && `${sel.lit} light${sel.lit > 1 ? "s" : ""} on`)}${chip("mdi:motion-sensor", sel.motion && "Motion")}${chip("mdi:door-open", sel.open && `${sel.open} open`)}${chip("mdi:music", playing && (h.states[playing].attributes.media_title || "Playing"))}</div>
      ${this._pick ? this._roomList(floors, sel.id) : ""}`);
    const grp = (t, ds) => { const l = sel.items.filter((i) => ds.includes(dom(i))); return l.length ? `<div class="grp">${t}${t === "Lights" && sel.lit ? `<button class="lk" data-a="roomoff" data-v="${esc(sel.id)}">All off</button>` : ""}</div><div class="col ${ds[0] !== "climate" && l.length > 1 && sel.items.length > 4 ? "duo" : ""}">${l.map((i) => (dom(i) === "climate" ? this._thermo(i) : this._item(i))).join("")}</div>` : ""; };
    this._slot("det", `${grp("Lights", ["light"])}${grp("Climate", ["climate"])}${grp("Air & fans", ["fan", "humidifier"])}${grp("Doors", ["lock", "cover"])}${grp("Sound & TV", ["media_player"])}${grp("Devices", ["vacuum", "lawn_mower", "valve"])}${grp("Plugs & switches", SWITCHES)}`);
  }

  _roomList(floors, at) {
    const row = (r) => `<button class="${r.id === at ? "sel" : ""}" role="option" aria-selected="${r.id === at}" data-a="room" data-v="${esc(r.id)}"><span>${esc(r.name)}</span>${r.motion ? ic("mdi:motion-sensor") : ""}${r.open ? ic("mdi:door-open") : ""}${r.lit ? ic("mdi:lightbulb") : ""}${r.temp != null ? `<em>${Math.round(r.temp)}°</em>` : ""}</button>`;
    return `<div class="pk" role="listbox" aria-label="Rooms">${floors.map((f) => `<div><small>${esc(f.name)}</small>${f.rooms.map(row).join("")}</div>`).join("")}</div>`;
  }

  /* ---- the house, floor by floor ---- */
  _backBtn(to) { return `<button class="bk" data-a="level" data-v="${esc(to)}" aria-label="${to ? "Back to the floor" : "Back to the whole house"}">${ic("mdi:arrow-left")}</button>`; }
  _floorSum(f, all) { // what a floor has to say: rooms on it, warmth, lights
    const own = all.filter((r) => f.rooms?.[r.id]), rooms = own.filter((r) => !r.outdoor), t = (rooms.some((r) => r.stat) ? rooms.filter((r) => r.stat) : rooms).map((r) => r.temp).filter((x) => x != null), lit = rooms.reduce((n, r) => n + r.lit, 0), lo = Math.round(Math.min(...t)), hi = Math.round(Math.max(...t));
    return { rooms, out: own.filter((r) => r.outdoor), lit, open: rooms.reduce((n, r) => n + r.open, 0), temp: t.length ? (lo === hi ? `${lo}°` : `${lo}–${hi}°`) : "", name: this._hass.floors?.[f.id]?.name || f.name || f.id };
  }
  /** The floor pictures. They stay in the page, so going up and down only moves them. */
  _stack(hp, all, lvl) {
    const hv = this.shadowRoot.querySelector(".hv"), doll = hv?.parentNode;
    if (!hv) return;
    const h = this._hass, list = hp?.list || [], show = !!hp && lvl !== "room", asp = (hp?.size?.[1] || 925) / (hp?.size?.[0] || 1000), key = list.map((f) => f.id).join();
    doll.classList.toggle("tall", show);
    if (show && hv._key !== key) {
      hv._key = key;
      hv.innerHTML = [...list].reverse().map((f) => `<div class="fl" data-f="${esc(f.id)}"><div class="fp"${f.view ? ` style="inset:auto;left:${f.view[0] / 10}%;top:${f.view[1] / 10 / asp}%;width:${f.view[2] / 10}%;height:${f.view[3] / 10 / asp}%"` : ""}></div><svg viewBox="0 0 1000 ${1000 * asp}"></svg><div class="ms"></div></div>`).join("");
      hv._ro = new ResizeObserver(() => this._place());
      hv._ro.observe(doll);
    }
    hv.classList.toggle("in", show);
    if (!show) return;
    const ph = phaseOf(h.states["sun.sun"]);
    for (const el of hv.children) {
      const f = list.find((x) => x.id === el.dataset.f), at = (x) => x.at.map((p) => p.join()).join(" ");
      this._art(el.firstChild, floorArt(h, this.c, f, all, ph), () => "");
      const svg = lvl === f.id ? Object.entries(f.rooms).map(([id, x]) => [all.find((r) => r.id === id), x]).filter(([r]) => r).map(([r, x]) => `<polygon points="${at(x)}" data-a="room" data-v="${esc(r.id)}" tabindex="0" role="button" aria-label="${esc(r.name)}"><title>${esc(r.name)}</title></polygon>`).join("")
        : `<polygon points="${(f.shape || [[f.box[0], f.box[1]], [f.box[2], f.box[1]], [f.box[2], f.box[3]], [f.box[0], f.box[3]]]).map((p) => p.join()).join(" ")}" data-a="level" data-v="${esc(f.id)}"><title>${esc(this._floorSum(f, all).name)}</title></polygon>`;
      if (el._svg !== svg) el.children[1].innerHTML = el._svg = svg;
      const mk = lvl !== f.id ? "" : Object.entries(f.rooms).filter(([id]) => all.find((r) => r.id === id)?.open).map(([, x]) => `<span class="mk" style="left:${x.at.reduce((n, p) => n + p[0], 0) / x.at.length / 10}%;top:${x.at.reduce((n, p) => n + p[1], 0) / x.at.length / 10 / asp}%">${ic("mdi:door-open")}</span>`).join("");
      if (el._mk !== mk) el.children[2].innerHTML = el._mk = mk;
    }
    this._place();
  }
  _place() {
    const hv = this.shadowRoot.querySelector(".hv"), hp = floorPack(), w = hv?.clientWidth, h = hv?.clientHeight;
    if (!hp || !w || this._at === "room") return;
    const at = this._at || "", ph = this._phone, asp = (hp.size?.[1] || 925) / (hp.size?.[0] || 1000);
    const pl = floorPlaces(hp.list, w, h, at, at ? [ph ? 70 : 88, 14, ph ? 56 : 66, 14] : [ph ? 66 : 24, 14, 20, 14]);
    const first = !hv._placed;
    hv._placed = true;
    if (first) hv.classList.add("now");
    hp.list.forEach((f, i) => {
      const el = hv.querySelector(`[data-f="${globalThis.CSS.escape(f.id)}"]`), base = el._s ||= w * 1.1; // drawn once at this size, then only scaled
      Object.assign(el.style, { width: `${base}px`, height: `${base * asp}px`, transform: `translate(${pl[i].x}px,${pl[i].y}px) scale(${pl[i].s / base})` });
      el.style.setProperty("--k", base / pl[i].s);
      el.classList.toggle("off", !!at && at !== f.id);
    });
    if (first) requestAnimationFrame(() => requestAnimationFrame(() => hv.classList.remove("now")));
  }
  _floorPage(hp, floors, all, lvl) {
    const h = this._hass, c = this.c, chip = (i, x) => (x ? `<span>${ic(i)}${esc(x)}</span>` : ""), n = (x) => `${x} light${x > 1 ? "s" : ""} on`;
    const f = hp.list.find((x) => x.id === lvl), sum = f && this._floorSum(f, all), pick = this._pick ? this._roomList(floors, "") : "";
    const drop = (name) => `<button class="rs" data-a="pick" aria-haspopup="listbox" aria-expanded="${!!this._pick}"><span>${esc(name)}</span>${ic("mdi:chevron-down")}</button>`;
    const room = (r) => `<button class="b ${r.lit ? "on" : ""}" data-a="room" data-v="${esc(r.id)}">${ic(h.areas[r.id]?.icon || ROOM_ICON[roomKind(r.name, r.outdoor)])}<span class="t"><b>${esc(r.name)}</b><span>${esc([r.temp != null && `${Math.round(r.temp)}°`, r.lit && n(r.lit), r.open && `${r.open} open`, r.motion && "Motion"].filter(Boolean).join(" · ") || "All quiet")}</span></span></button>`;
    if (!f) {
      const sums = hp.list.map((x) => [x, this._floorSum(x, all)]), rest = all.filter((r) => r.outdoor || !hp.list.some((x) => x.rooms?.[r.id])), lit = all.reduce((k, r) => k + r.lit, 0);
      this._slot("doll", `${drop("House")}${pick}`);
      const lights = sums.map(([x, s]) => `<button class="b ${s.lit ? "on" : ""}" data-a="level" data-v="${esc(x.id)}">${ic("mdi:layers-outline")}<span class="t"><b>${esc(s.name)}</b><span>${esc([s.temp, s.lit ? n(s.lit) : "Lights off", s.open && `${s.open} open`].filter(Boolean).join(" · "))}</span></span>${ic("mdi:chevron-right")}</button>`).join("");
      this._slot("det", `<div class="grp">Floors${lit ? `<button class="lk" data-a="everyoff">${this._sure("everyoff") ? "Tap again" : "All lights off"}</button>` : ""}</div><div class="col">${lights}</div>${rest.length ? `<div class="grp">${rest.every((r) => r.outdoor) ? "Outside" : "More"}</div><div class="rooml">${rest.map(room).join("")}</div>` : ""}`);
    } else {
      this._slot("doll", `${this._backBtn("")}${drop(sum.name)}<div class="ri">${chip("mdi:thermometer", sum.temp)}${chip("mdi:lightbulb", sum.lit && n(sum.lit))}${chip("mdi:door-open", sum.open && `${sum.open} open`)}</div>${pick}`);
      const cl = sum.rooms.flatMap((r) => r.items).filter((i) => dom(i) === "climate");
      this._slot("det", `<div class="grp">Rooms${sum.lit ? `<button class="lk" data-a="leveloff" data-v="${esc(f.id)}">${this._sure(`level:${f.id}`) ? "Tap again" : "All lights off"}</button>` : ""}</div><div class="rooml">${sum.rooms.map(room).join("")}</div>${sum.out.length ? `<div class="grp">Outside</div><div class="rooml">${sum.out.map(room).join("")}</div>` : ""}${cl.length ? `<div class="grp">Climate</div><div class="col">${cl.map((i) => this._thermo(i, cl.length > 1)).join("")}</div>` : ""}`);
    }
    this._place();
  }

  _p_lights(h, c) {
    const fl = lightFloors(h, c), on = fl.flatMap((f) => f.on).length, n = fl.flatMap((f) => f.lights).length;
    const off = (key, act, v, few) => (few ? `<button class="lk" data-a="${act}" data-v="${esc(v)}">${this._sure(key) ? "Tap again" : "All off"}</button>` : "");
    const floor = (f) => `<div class="panel"><div class="ph">${ic(f.id === "_outside" ? "mdi:tree-outline" : "mdi:lightbulb-group-outline")}${esc(f.name)}<span class="sp"></span>${off(`floor:${f.id}`, "flooroff", f.id, f.on.length)}</div><div class="lg" style="--k:${f.cols}">${f.lights.map((x) => this._item(x.id, { sub: x.room, dim: true })).join("")}</div></div>`;
    const sum = `<div class="lsum"><div class="huge">${on}</div><div class="cond">${on === 1 ? "light" : "lights"} on · ${n} in total</div>${on ? `<button class="b" data-a="everyoff">${ic("mdi:lightbulb-off-outline")}<span class="t"><b>${this._sure("everyoff") ? "Tap again" : "Turn all off"}</b></span></button>` : ""}</div>`;
    const el = this.shadowRoot.querySelector(".lts");
    if (el) el.style.gridTemplateColumns = fl.map((f) => `minmax(0,${f.cols}fr)`).join(" ");
    this._slot("lts", fl.length ? fl.map((f, i) => (i ? floor(f) : `<div class="lf">${floor(f)}${sum}</div>`)).join("") : `<div class="panel empty">No lights found in your areas.</div>`);
  }

  _p_climate(h, c) {
    const w = h.states[c.weather];
    this._forecast(h, c);
    const a = w?.attributes || {}, days = (this._fc || []).slice(0, 6);
    this._slot("wxl", w ? `<div><div class="huge">${a.temperature == null ? "–" : Math.round(a.temperature)}<sup>°</sup></div><div class="cond">${esc(cap(w.state === "partlycloudy" ? "partly cloudy" : w.state.replace("-", " ")))}${a.wind_speed != null ? ` · wind ${Math.round(a.wind_speed)} ${esc(a.wind_speed_unit || "")}` : ""}</div></div>
      ${days.length ? `<div class="panel fc">${days.map((d) => `<div><small>${dayName(d.datetime)}</small>${ic("mdi:" + (WX[d.condition] || "weather-cloudy"))}<br><b>${Math.round(d.temperature)}°</b> <em>${d.templow != null ? Math.round(d.templow) + "°" : ""}</em>${d.precipitation_probability ? `<small>${Math.round(d.precipitation_probability)}% rain</small>` : ""}</div>`).join("")}</div>` : ""}` : `<div class="empty">Set "weather" on the Home page's card to see the forecast.</div>`);
    this._slot("ths", this._climates().map((i) => this._thermo(i)).join(""));
  }

  _p_security(h, c) {
    const groups = c.cameras || [], tab = this._tab || "o", st = h.states;
    const tabs = `<div class="tabs" role="tablist"><button class="${tab === "o" ? "on" : ""}" data-a="tab" data-v="o">${ic("mdi:shield-home-outline")}Overview</button>${groups.map((g, i) => `<button class="${tab === String(i) ? "on" : ""}" data-a="tab" data-v="${i}">${ic(g.icon || "mdi:cctv")}${esc(g.name)}</button>`).join("")}</div>`;
    this._slot("tabs", tabs);
    this._slot("mtabs", tabs);
    const list = (g) => (g?.entities || Object.keys(st).filter((i) => dom(i) === "camera" && h.entities?.[i]?.platform === g?.integration)).filter((i) => st[i] && !isHidden(h, c, i) && !away(h, i));
    const cam = (i, live) => {
      const dev = h.entities?.[i]?.device_id, mv = dev && Object.keys(st).some((x) => h.entities?.[x]?.device_id === dev && dom(x) === "binary_sensor" && ["motion", "occupancy"].includes(st[x].attributes.device_class) && st[x].state === "on");
      return `<div class="cam ${mv ? "mv" : ""}"><button class="open" data-a="more" data-v="${esc(i)}">${GONE.includes(st[i].state) && st[i].state !== "unknown" ? "<em>Camera unavailable</em>" : `<img alt="" loading="lazy" data-cam="${esc(i)}">${live === true ? `<i class="lv" data-live="${esc(i)}"></i>` : ""}`}<span>${esc(nameOf(h, c, i, false))}${mv ? " · Motion" : ""}</span></button>${snapButton(h, i) ? `<button class="snap" data-a="snap" data-v="${esc(i)}" title="New picture" aria-label="New picture, ${esc(nameOf(h, c, i, false))}">${ic("mdi:camera-retake")}</button>` : ""}</div>`;
    };
    if (tab !== "o") this._slot("secu", `<div class="cams">${list(groups[+tab]).map((i) => cam(i, groups[+tab]?.live)).join("") || `<div class="panel empty">No cameras in this group.</div>`}</div>`);
    else {
      const sens = Object.keys(st).filter((i) => dom(i) === "binary_sensor" && ["door", "window", "garage_door", "opening"].includes(st[i].attributes.device_class) && !isHidden(h, c, i))
        .sort((a, b) => (st[b].state === "on") - (st[a].state === "on") || (st[a].attributes.device_class === "window") - (st[b].attributes.device_class === "window") || nameOf(h, c, a, false).localeCompare(nameOf(h, c, b, false)));
      const openN = sens.filter((i) => st[i].state === "on").length, mute = sens.filter((i) => GONE.includes(st[i].state)).length;
      const doors = Object.keys(st).filter((i) => (dom(i) === "lock" || (dom(i) === "cover" && st[i].attributes.device_class === "garage")) && !isHidden(h, c, i) && !away(h, i)).sort((a, b) => (dom(a) < dom(b) ? 1 : -1));
      const main = (c.main_cameras || list(groups[0]).slice(0, 4)).filter((i) => st[i] && !away(h, i));
      this._slot("secu", `<div class="secu"><div class="col" style="gap:12px"><div class="panel col">${this._alarm()}</div><div class="panel"><div class="ph">${ic("mdi:lock-outline")}Locks & garage</div><div class="two">${doors.map((i) => this._item(i, { sec: true })).join("")}</div></div>
        <div class="panel grow"><div class="ph">${ic("mdi:door")}Doors & windows<span class="sp"></span><span class="lk">${[openN && `${openN} open`, mute && `${mute} not reporting`].filter(Boolean).join(" · ") || "All closed"}</span></div>${this._fitList("Doors & windows", sens.filter((i) => !GONE.includes(st[i].state)).map((i) => { const o = st[i].state === "on", win = st[i].attributes.device_class === "window"; return `<button class="row ${o ? "w" : ""}" data-a="more" data-v="${esc(i)}">${ic(win ? (o ? "mdi:window-open-variant" : "mdi:window-closed-variant") : o ? "mdi:door-open" : "mdi:door-closed")}<span>${esc(nameOf(h, c, i, false))}</span>${o ? "<b>Open</b>" : `<b class="ok" role="img" aria-label="Closed"></b>`}</button>`; }), "drs")}</div></div>
        <div class="cams">${main.map((i) => cam(i)).join("")}</div></div>`);
    }
    this._cams(true);
    this._lives();
    this._snaps();
  }

  /* ---- energy page ---- */
  async _loadEnergy() {
    const h = this._hass, c = this.c.energy || {};
    const key = JSON.stringify(c);
    if (this._enK === key && Date.now() - this._enT < 15 * 60000) return;
    this._enK = key;
    this._enT = Date.now();
    try {
      const prefs = await h.callWS({ type: "energy/get_prefs" }).catch(() => ({})), g = (prefs.energy_sources || []).find((x) => x.type === "grid") || {};
      const grid = c.grid || g.stat_energy_from, price = c.price ?? g.number_energy_price;
      const meters = JSON.stringify(prefs.energy_sources || []); // the house's own meters are not plugs
      const plugs = Object.keys(h.states).filter((i) => i !== grid && dom(i) === "sensor" && h.states[i].attributes.device_class === "energy" && h.states[i].attributes.state_class === "total_increasing" && !meters.includes(`"${i}"`) && !(this.c.hide || []).includes(i));
      const ask = (period, days, ids) => h.callWS({ type: "recorder/statistics_during_period", start_time: new Date(Date.now() - days * 864e5).toISOString(), statistic_ids: ids, period, types: ["change"], units: { energy: "kWh" } });
      const [d, hr] = await Promise.all([ask("day", 366, [grid, ...plugs].filter(Boolean)), grid ? ask("hour", 31, [grid]) : {}]);
      this._en = { view: energyView(d[grid], hr[grid], h.config?.time_zone), price, plugs: plugs.map((id) => ({ id, v: (d[id] || []).filter((x) => x.start > Date.now() - 30 * 864e5).reduce((a, x) => a + Math.max(0, x.change || 0), 0) })).sort((a, b) => b.v - a.v) };
    } catch (err) { this._en ||= { error: err?.message || String(err) }; this._enT = Date.now() - 14 * 60000; }
    this._draw();
  }

  _p_energy() {
    this._loadEnergy();
    const e = this._en, h = this._hass, v = e?.view;
    if (!v) return this._slot("en", `<div class="panel empty big">${!e ? "Loading…" : e.error ? `The energy history could not be read: ${esc(e.error)}` : "No electricity history yet. Set up Home Assistant's Energy dashboard first, or name a statistic under energy: grid."}</div>`);
    const n0 = (x) => Math.round(x).toLocaleString(), usd = (x) => (e.price == null ? "" : (x * e.price).toLocaleString([], { style: "currency", currency: h.config?.currency || "USD", maximumFractionDigits: x * e.price < 10 ? 2 : 0 }));
    const day = (k, o = { month: "short", day: "numeric" }) => new Date(`${k}T12:00:00Z`).toLocaleDateString([], { timeZone: "UTC", ...o }), mon = (k, o = { month: "short" }) => day(`${k}-15`, o);
    const cost = (x) => (e.price == null ? "" : ` · about ${usd(x)}`), L = v.last, cmp = v.compare;
    const tile = (a, b, u, s) => `<div class="panel kp"><small>${a}</small><b>${b}${u ? ` <i>${u}</i>` : ""}</b><span>${s}</span></div>`;
    const tiles = !L ? "" : tile(mon(L.k.slice(0, 7), { month: "long" }), n0(v.month), "kWh", `${e.price == null ? "" : `About ${usd(v.month)} · `}up to ${day(L.k)}`)
      + tile("Expected by month end", v.expect == null ? "–" : n0(v.expect), v.expect == null ? "" : "kWh", v.expect == null ? "Some days are missing" : `${e.price == null ? "" : `About ${usd(v.expect)} · `}at last week's pace`)
      + tile(cmp ? `Compared with ${mon(cmp.month, { month: "long" })}` : "Compared with last month", cmp ? (cmp.pct ? `${Math.abs(cmp.pct)}%` : "Same") : "–", cmp?.pct ? (cmp.pct > 0 ? "more" : "less") : "", cmp ? `First ${cmp.day} days of both months` : "Not enough history yet")
      + tile(day(L.k, { weekday: "long", month: "short", day: "numeric" }), n0(L.v), "kWh", `30-day average: ${n0(v.avg)} kWh`);
    const chart = (name, rows, lab) => {
      const a = axis(Math.max(...rows.map((x) => x.v)));
      (this._bars ||= {})[name] = rows;
      return `<div class="ct"><div class="ax">${a.ticks.map((x) => `<span style="bottom:${(x / a.top) * 100}%">${x.toLocaleString()}</span>`).join("")}</div>
        <div class="pt" role="img" aria-label="${esc(name)}, kWh. All values are under Table.">${a.ticks.map((x) => `<hr style="bottom:${(x / a.top) * 100}%">`).join("")}${rows.map((x, i) => `<div class="bc ${x.partial ? "pa" : ""}" data-b="${name}|${i}"><i style="height:${(x.v / a.top) * 100}%"></i></div>`).join("")}</div>
        <div class="xl">${rows.map((x, i) => `<span>${lab(x, i)}</span>`).join("")}</div></div>`;
    };
    const span = this._span || "d", every = this._phone ? 7 : 3;
    const rows = span === "d" ? v.days.slice(-30).map((x) => ({ ...x, t: `${day(x.k, { weekday: "short", month: "short", day: "numeric" })}: ${n0(x.v)} kWh${cost(x.v)}${x.partial ? " · day not complete" : ""}` }))
      : v.months.slice(-12).map((x) => ({ ...x, t: `${mon(x.k, { month: "long", year: "numeric" })}: ${n0(x.v)} kWh${cost(x.v)}${x.partial ? ` · ${x.n} days` : ""}` }));
    const total = sum(rows), hrs = (v.hours || []).map((x) => ({ ...x, t: `${hourName(x.k)} to ${hourName((x.k + 1) % 24)}: ${x.v.toFixed(1)} kWh` })), peak = hrs.length ? hrs.reduce((a, b) => (b.v > a.v ? b : a)) : null;
    const table = (name, l) => { (this._lists ||= {})[name] = l.map((x) => { const [a, ...b] = x.t.split(": "); return `<div class="tb"><span>${esc(a)}</span><b>${esc(b.join(": "))}</b></div>`; }).join(""); return `<button class="lk" data-a="all" data-v="${name}">Table</button>`; };
    const watts = (id) => { const dev = h.entities?.[id]?.device_id, p = dev && Object.keys(h.states).find((i) => h.entities?.[i]?.device_id === dev && h.states[i].attributes.device_class === "power" && h.states[i].attributes.unit_of_measurement === "W" && !/demand/.test(i)); return p && !GONE.includes(h.states[p].state) ? `${Math.round(h.states[p].state)} W now` : ""; };
    const plugs = e.plugs.map((x) => { const s = h.states[x.id], name = this.c.names?.[x.id] || String(s?.attributes.friendly_name || x.id).replace(/\s*(summation delivered|energy|total energy)$/i, "").replace(/\s+/g, " "); return `<button class="row" data-a="more" data-v="${esc(x.id)}">${ic("mdi:power-socket-us")}<span>${esc(name)}</span><em>${watts(x.id)}</em><b>${x.v < 0.05 ? "0" : x.v.toFixed(1)} kWh</b></button>`; });
    this._slot("en", `${tiles}
      <div class="panel big pan"><div class="ph">${ic("mdi:lightning-bolt-outline")}Electricity<span class="sp"></span><span class="ro" data-ro="${span === "d" ? "Days" : "Months"}" data-rest="${span === "d" ? "Last 30 days" : `Last ${rows.length} months`}: ${n0(total)} kWh${cost(total)}"></span><div class="tabs"><button class="${span === "d" ? "on" : ""}" data-a="span" data-v="d" aria-pressed="${span === "d"}">Days</button><button class="${span === "m" ? "on" : ""}" data-a="span" data-v="m" aria-pressed="${span === "m"}">Months</button></div>${table(span === "d" ? "Days" : "Months", [...rows].reverse())}</div>
        ${chart(span === "d" ? "Days" : "Months", rows, (x, i) => (span === "m" ? mon(x.k) : (rows.length - 1 - i) % every === 0 ? day(x.k) : ""))}</div>
      <div class="panel us pan"><div class="ph">${ic("mdi:clock-outline")}A usual day<span class="sp"></span>${peak ? `<span class="ro" data-ro="Hours" data-rest="Most used around ${hourName(peak.k)}"></span>${table("Hours", hrs)}` : ""}</div>${peak ? chart("Hours", hrs, (x) => (x.k % 3 === 0 ? hourName(x.k) : "")) : `<div class="empty">Needs hourly data.</div>`}</div>
      <div class="panel pl pan"><div class="ph">${ic("mdi:power-socket-us")}Smart plugs<span class="sp"></span><span class="lk">Last 30 days</span></div>${plugs.length ? this._fitList("Smart plugs", plugs) : `<div class="empty">No plug that measures energy.</div>`}</div>`);
    this.shadowRoot.querySelectorAll("[data-ro]").forEach((x) => { if (!x.textContent) x.textContent = x.dataset.rest; });
  }

  /** Touch or point at a column: its value replaces the summary above the chart. */
  _bar(ev) {
    if (this.c.page !== "energy") return;
    const b = ev.composedPath().find((n) => n.dataset?.b), sr = this.shadowRoot;
    sr.querySelectorAll(".bc.sel").forEach((x) => x !== b && x.classList.remove("sel"));
    const [name, i] = b ? b.dataset.b.split("|") : [];
    b?.classList.add("sel");
    sr.querySelectorAll("[data-ro]").forEach((x) => { x.textContent = x.dataset.ro === name ? this._bars[name][i].t : x.dataset.rest; });
  }

  /** A fresh picture from the camera itself. Battery cameras wake up first, that can take up to a minute. */
  async _snap(cam) {
    const id = snapButton(this._hass, cam), busy = (this._shots ||= new Map());
    if (!id || busy.get(cam) === "busy") return;
    const show = (x) => { if (x) busy.set(cam, x); else busy.delete(cam); this._snaps(); };
    show("busy");
    let end = "done", t;
    try {
      await Promise.race([this._hass.callService("button", "press", { entity_id: id }), new Promise((_, no) => { t = setTimeout(() => no(new Error("the camera didn't answer")), 90000); })]);
    } catch (err) {
      end = "fail";
      this.dispatchEvent(new CustomEvent("hass-notification", { detail: { message: `No new picture: ${err?.message || err}` }, bubbles: true, composed: true }));
    }
    clearTimeout(t);
    this._cams(false, cam);
    show(end);
    setTimeout(() => { if (busy.get(cam) === end) { show(null); this._cams(false, cam); } }, 4000);
  }

  /** Only the buttons change, so the pictures don't blink. */
  _snaps() {
    this.shadowRoot.querySelectorAll(".snap").forEach((b) => {
      const x = this._shots?.get(b.dataset.v) || "";
      if ((b.dataset.x || "") === x) return;
      b.dataset.x = x;
      b.setAttribute("aria-busy", String(x === "busy"));
      b.innerHTML = ic({ busy: "mdi:loading", done: "mdi:check", fail: "mdi:alert-circle-outline" }[x] || "mdi:camera-retake");
    });
  }

  /** Groups with `live: true`: Home Assistant's own live view on top of the picture, seen as soon as it plays. */
  async _lives() {
    const spots = [...this.shadowRoot.querySelectorAll("[data-live]")];
    for (const x of spots) if (x.firstChild) x.firstChild.hass = this._hass;
    const fresh = spots.filter((x) => !x.dataset.on);
    if (!fresh.length) return;
    for (const x of fresh) x.dataset.on = "wait";
    try {
      (await window.loadCardHelpers()).createCardElement({ type: "picture-entity", entity: fresh[0].dataset.live, camera_view: "live" }); // loads hui-image
      await customElements.whenDefined("hui-image");
    } catch { return; } // the refreshed picture stays
    for (const x of fresh) {
      if (!x.isConnected) continue;
      const el = document.createElement("hui-image");
      Object.assign(el, { hass: this._hass, cameraImage: x.dataset.live, cameraView: "live", fitMode: x.dataset.fit || "cover", aspectRatio: `${x.clientWidth || 16}x${x.clientHeight || 9}` });
      x.append(el);
      const t = setInterval(() => {
        if (!x.isConnected) return clearInterval(t);
        const v = deep(el, "video");
        if (v?.readyState >= 2 && v.currentTime > 0) { x.dataset.on = "play"; clearInterval(t); this._talkReady(x, el); }
      }, 400);
    }
  }

  /** Camera pictures: loaded when new, refreshed every 20 s while visible. */
  _cams(onlyNew, one) {
    if (!this._hass || document.hidden) return;
    this.shadowRoot.querySelectorAll("img[data-cam]").forEach((img) => {
      if ((onlyNew && img.dataset.ok) || (one && img.dataset.cam !== one)) return;
      const p = this._hass.states[img.dataset.cam]?.attributes.entity_picture;
      if (!p) return;
      img.dataset.ok = "1";
      const n = new Image();
      n.onload = () => { img.src = n.src; img.style.visibility = ""; };
      n.onerror = () => { if (!img.getAttribute("src")) img.style.visibility = "hidden"; };
      n.src = this._hass.hassUrl ? this._hass.hassUrl(`${p}${p.includes("?") ? "&" : "?"}t=${Date.now()}`) : p;
    });
  }

  /* ------------------------------ actions ------------------------------ */
  /** Second tap within 4 s. If the thing changed in between (a garage door just finished closing), it asks again. */
  _confirm(key) {
    const now = this._hass.states[key]?.state;
    if (this._ask === key && this._askSt === now) { this._ask = null; clearTimeout(this._askT); return true; }
    this._ask = key;
    this._askSt = now;
    clearTimeout(this._askT);
    this._askT = setTimeout(() => { this._ask = null; this._draw(); }, 4000);
    this._draw();
    return false;
  }

  _call(d, s, data) {
    return Promise.resolve(this._hass.callService(d, s, data)).catch((err) => {
      this.dispatchEvent(new CustomEvent("hass-notification", { detail: { message: `That didn't work: ${err?.message || err}` }, bubbles: true, composed: true }));
    });
  }

  _info(id) { this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: id }, bubbles: true, composed: true })); }

  _click(ev) {
    const b = ev.composedPath().find((n) => n.dataset?.a);
    if (this._pick && !["pick", "room"].includes(b?.dataset.a)) { // a tap next to the open room list only closes it
      if (ev.composedPath().some((n) => n.classList?.contains("pk"))) return;
      this._pick = false;
      if (b?.dataset.a !== "nav") return this._draw();
    }
    if (!b || b.disabled || (b.classList.contains("ov") && ev.composedPath()[0] !== b)) return;
    const v = b.dataset.v, h = this._hass, st = h.states[v]?.state;
    const go = {
      nav: () => { history.pushState(null, "", `/${this._base}/${v}`); window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } })); },
      menu: () => { this._menu = !this._menu; this._chrome(true); },
      more: () => { if (tvRemote(h, this.c, v)) this._all = TV + v; else if (dom(v) === "camera") this._all = CAM + v; else this._info(v); },
      info: () => { this._all = null; this._info(v); },
      key: () => { if (this._ran && ev.detail) this._ran = false; else this._key(b.dataset.k); }, // letting go after holding is not one more press
      talk: () => { if (!ev.detail) this._talk(!["on", "connecting"].includes(this._mic?.player.microphoneState)); }, // the keyboard; fingers are in _talkDown
      sound: () => this._sound(!!this._mic?.stream.muted),
      app: () => { const r = tvRemote(h, this.c, this._all.slice(TV.length)); this._app(r.remote, r.apps[v]); },
      cast: () => { const r = tvRemote(h, this.c, v); if (r.shows) this._call("media_player", "turn_off", { entity_id: r.cast }); else { const p = tvPageFor(boards[this._base].tvs, areaOf(h, v)); this._call("cast", "show_lovelace_view", { entity_id: r.cast, dashboard_path: p.dash, view_path: p.path }); } },
      tvon: () => { this._waking = { id: v, at: Date.now() }; setTimeout(() => this._draw(), 15100); this._call("remote", "turn_on", { entity_id: tvRemote(h, this.c, v).remote }); },
      tvoff: () => { this._waking = null; this._call("remote", "turn_off", { entity_id: tvRemote(h, this.c, v).remote }); },
      snap: () => { this._snap(v); },
      toggle: () => this._call("homeassistant", "toggle", { entity_id: v }),
      switch: () => this._confirm(v) && this._call("homeassistant", "toggle", { entity_id: v }),
      lock: () => (st === "locked" ? this._confirm(v) && this._call("lock", "unlock", { entity_id: v }) : this._call("lock", "lock", { entity_id: v })),
      cover: () => this._confirm(v) && this._call("cover", st === "closed" ? "open_cover" : "close_cover", { entity_id: v }),
      arm: () => this._call("alarm_control_panel", `alarm_arm_${v}`, { entity_id: this.c.alarm }),
      reset: () => this._call("counter", "reset", { entity_id: v }),
      clear: () => this._call("button", "press", { entity_id: v }),
      alloff: () => this._confirm("alloff") && this._call("light", "turn_off", { entity_id: lightsOn(h, this.c) }),
      everyoff: () => this._confirm("everyoff") && this._call("light", "turn_off", { entity_id: lightFloors(h, this.c).flatMap((f) => f.on) }),
      flooroff: () => this._confirm(`floor:${v}`) && this._call("light", "turn_off", { entity_id: lightFloors(h, this.c).find((f) => f.id === v)?.on || [] }),
      roomoff: () => { const r = houseModel(h, this.c).flatMap((f) => f.rooms).find((x) => x.id === v); this._call("light", "turn_off", { entity_id: r.items.filter((i) => dom(i) === "light" && h.states[i].state === "on") }); },
      room: () => { this._room = v; this._at = "room"; this._pick = false; },
      level: () => { this._at = v; this._pick = false; },
      leveloff: () => { const f = floorPack().list.find((x) => x.id === v); return this._confirm(`level:${v}`) && this._call("light", "turn_off", { entity_id: houseModel(h, this.c).flatMap((x) => x.rooms).filter((r) => f.rooms[r.id] && !r.outdoor).flatMap((r) => r.items).filter((i) => dom(i) === "light" && h.states[i].state === "on") }); },
      pick: () => { this._pick = !this._pick; },
      roomlight: () => { const r = houseModel(h, this.c).flatMap((f) => f.rooms).find((x) => x.id === v), l = r.items.filter((i) => dom(i) === "light" && !GONE.includes(h.states[i].state)); this._call("light", r.lit ? "turn_off" : "turn_on", { entity_id: r.lit ? l.filter((i) => h.states[i].state === "on") : l }); },
      tab: () => { this._tab = v; },
      span: () => { this._span = v; },
      all: () => { this._all = v; },
      inbox: () => { this._all = NOTES; },
      weather: () => { this._all = null; this._weather(v); },
      resetall: () => this._call("counter", "reset", { entity_id: inbox(h, this.c).filter((x) => x.reset).map((x) => x.id) }),
      close: () => { this._all = null; },
      scene: () => { const x = this.c.scenes.find((s) => s.name === v); if (x.confirm && !this._confirm(`scene:${v}`)) return; const d = dom(x.entity); this._call(d, d === "script" ? x.entity.split(".")[1] : "turn_on", d === "script" ? x.data || {} : { entity_id: x.entity }); },
      mode: () => { const [id, m] = v.split("|"); this._call("climate", "set_hvac_mode", { entity_id: id, hvac_mode: m }); },
      temp: () => this._temp(...v.split("|")),
    }[b.dataset.a];
    go?.();
    this._draw();
  }

  /** Several taps on +/- are sent as one change. */
  _temp(id, key, dir) {
    const a = this._hass.states[id].attributes, p = (this._pend[id] ||= {}), step = a.target_temp_step || 1;
    p[key] = Math.min(a.max_temp ?? 95, Math.max(a.min_temp ?? 40, (p[key] ?? a[key]) + step * Number(dir)));
    clearTimeout(this[`_t${id}`]);
    this[`_t${id}`] = setTimeout(async () => {
      const send = key === "temperature" ? { temperature: p.temperature } : { target_temp_low: p.target_temp_low ?? a.target_temp_low, target_temp_high: p.target_temp_high ?? a.target_temp_high };
      await this._call("climate", "set_temperature", { entity_id: id, ...send });
      setTimeout(() => { delete this._pend[id]; this._draw(); }, 1500);
    }, 800);
  }

  _range(ev) {
    const r = ev.target;
    if (r.dataset?.r !== "light") return;
    this._drag = null;
    const p = Number(r.value);
    this._call("light", p ? "turn_on" : "turn_off", p ? { entity_id: r.dataset.v, brightness_pct: p } : { entity_id: r.dataset.v });
  }
}

/* ================================================================== */
/* A small stats card in the same style (for "cards" pages)           */
/* ================================================================== */
class DuskStatsCard extends Base {
  constructor() { super(); this.attachShadow({ mode: "open" }); }
  setConfig(c) { if (!Array.isArray(c?.entities)) throw new Error("List the sensors under 'entities'"); this.c = c; this._h = null; }
  getCardSize() { return 4; }
  set hass(h) {
    setHouseZone(h);
    this._hass = h;
    const html = this.c.entities.map((e) => (typeof e === "string" ? { entity: e } : e)).map((e) => {
      const s = h.states[e.entity], n = Number(s?.state), bar = e.max && Number.isFinite(n), p = bar ? Math.min(100, (n / e.max) * 100) : 0, hot = e.warn != null && n >= e.warn;
      const val = !s || GONE.includes(s.state) ? "–" : (s.attributes.device_class === "timestamp" || /^\d{4}-\d\d-\d\dT/.test(s.state)) ? houseTime(s.state).toLocaleDateString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : Number.isFinite(n) ? `${n >= 100 ? Math.round(n).toLocaleString() : Math.round(n * 10) / 10}${s.attributes.unit_of_measurement ? " " + s.attributes.unit_of_measurement : ""}` : cap(s.state);
      return `<button data-v="${esc(e.entity)}"><span>${esc(e.name || s?.attributes.friendly_name || e.entity)}</span><b class="${hot ? "hot" : ""}">${esc(val)}</b>${bar ? `<i class="${hot ? "hot" : ""}" style="--p:${p}%"></i>` : ""}</button>`;
    }).join("");
    if (html === this._h) return;
    this._h = html;
    this.shadowRoot.innerHTML = `<style>:host{display:block}.p{background:linear-gradient(135deg,rgba(70,72,76,.9),rgba(36,38,42,.94));border:1px solid rgba(255,255,255,.11);border-radius:17px;padding:14px 16px 8px;color:#edf1f6;font-family:"Dusk Sans",system-ui,sans-serif;box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 10px 26px rgba(0,0,0,.28)}
      .h{display:flex;gap:9px;align-items:center;font-size:17px;font-weight:500;margin-bottom:6px}.h ha-icon{--mdc-icon-size:21px;color:#f2ce78}button{all:unset;box-sizing:border-box;width:100%;display:grid;grid-template-columns:1fr auto;gap:8px 12px;align-items:center;min-height:46px;padding:9px 0;border-top:1px solid rgba(255,255,255,.1);font-size:14px;cursor:pointer}.h+button{border:0}span{color:#c9d0d8}b{font-weight:600;font-variant-numeric:tabular-nums}.hot{color:#ffb38a}
      i{grid-column:1/-1;height:6px;border-radius:3px;background:linear-gradient(90deg,#f2ce78 var(--p),rgba(10,14,22,.5) var(--p))}i.hot{background:linear-gradient(90deg,#e58a5c var(--p),rgba(10,14,22,.5) var(--p))}</style>
      <div class="p"><div class="h">${this.c.icon ? ic(this.c.icon) : ""}${esc(this.c.title || "")}</div>${html}</div>`;
    this.shadowRoot.querySelectorAll("button").forEach((b) => (b.onclick = () => this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: b.dataset.v }, bubbles: true, composed: true }))));
  }
}

/* ---- devices that don't answer ---- */
const MAIN = [...CONTROLS, "camera", "alarm_control_panel", "siren", "water_heater"];
const SIDE = ["button", "event", "update", "scene", "notify", "tts", "stt", "conversation"];

/** Devices whose main entities are all unavailable: [{key, name, area, platform, ids, main}]. One dead extra of a working device doesn't count. */
export function offline(hass, cfg = {}) {
  const by = {}, out = [];
  for (const [id, st] of Object.entries(hass.states)) {
    const e = hass.entities?.[id];
    if (!e) continue;
    if (e.device_id) (by[e.device_id] ||= []).push(id);
    else if (st.state === "unavailable" && [...MAIN, "switch"].includes(dom(id))) out.push({ key: id, name: nameOf(hass, cfg, id, false), area: hass.areas?.[e.area_id]?.name, platform: e.platform, ids: [id], main: id });
  }
  const dead = (i) => hass.states[i].state === "unavailable";
  for (const [key, ids] of Object.entries(by)) {
    const d = hass.devices?.[key] || {};
    if (d.entry_type === "service" || !ids.some(dead)) continue;
    const top = ids.filter((i) => MAIN.includes(dom(i)) && !hass.entities[i].entity_category), main = top.length ? top : ids.filter((i) => !SIDE.includes(dom(i)));
    if (!main.length || !main.every(dead)) continue;
    const plat = (i) => hass.entities[i].platform;
    out.push({ key, device: true, name: String(d.name_by_user || d.name || nameOf(hass, cfg, main[0], false)).replace(/\s+/g, " "), area: hass.areas?.[d.area_id || hass.entities[main[0]].area_id]?.name, platform: ids.map(plat).find((p) => p && p !== "switch_as_x") || plat(main[0]), ids: ids.filter(dead), main: main[0] });
  }
  return out.filter((x) => !(cfg.hide || []).includes(x.key) && !(cfg.hide || []).includes(x.main));
}

/** From a history: when the entity last had a value ({t}), or since when it surely hasn't ({before}). Times in ms. */
export function lastValue(rows) {
  let t = 0;
  const at = (r) => (r.lc ?? r.lu) * 1000;
  for (let i = 0; i + 1 < (rows || []).length; i++) if (!["unavailable", "unknown", ""].includes(rows[i].s)) t = Math.max(t, at(rows[i + 1]));
  return t ? { t } : rows?.length ? { before: at(rows[0]) } : {};
}

/** "2026-12-21T16:47:48" as Home Assistant writes local times without a zone. */
export function zoned(text, tz) {
  const u = Date.parse(/Z|[+-]\d\d:?\d\d$/.test(text) ? text : `${text}Z`);
  if (!tz || u !== Date.parse(`${text}Z`)) return u;
  const off = (x) => { const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric" }).formatToParts(x).map((q) => [q.type, +q.value])); return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - x; };
  return u - off(u - off(u));
}

export function ago(ms) {
  const m = Math.round(ms / 6e4), h = Math.round(m / 60), d = Math.round(h / 24), n = (x, w) => `${x} ${w}${x === 1 ? "" : "s"} ago`;
  return m < 2 ? "Just now" : m < 60 ? n(m, "minute") : h < 36 ? n(h, "hour") : d < 60 ? n(d, "day") : n(Math.round(d / 30.4), "month");
}

/** A list of rows {key, a, b, c, d}: name and place on the left, two lines on the right. More than `max` rows open in a window. */
class DuskList extends Base {
  constructor() { super(); this.attachShadow({ mode: "open" }); }
  setConfig(c) { this.c = c || {}; this._h = null; }
  getCardSize() { return 6; }
  _show(head, rows) {
    const max = Number(this.c.max) || 99, row = (x) => `<button data-v="${esc(x.key)}"><span><b>${esc(x.a)}</b><small>${esc(x.b)}</small></span><span class="r"><b>${esc(x.c)}</b><small>${esc(x.d)}</small></span></button>`;
    const cut = rows.length > max ? max - 1 : rows.length, left = rows.length - cut;
    const html = `<p>${esc(head)}</p>${rows.slice(0, cut).map(row).join("")}${left ? `<button class="m" data-m>+${left} more</button>` : ""}`, all = rows.map(row).join("");
    if (html + all === this._h) return;
    this._h = html + all;
    const open = this.shadowRoot.querySelector("dialog")?.open;
    this.shadowRoot.innerHTML = `<style>:host{display:block}:host,dialog{color:#edf1f6;font-family:"Dusk Sans",system-ui,sans-serif}p{margin:0 0 4px;font-size:13.5px;color:#c9d0d8}button{all:unset;box-sizing:border-box;width:100%;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,auto);gap:12px;align-items:center;min-height:46px;padding:6px 0;border-top:1px solid rgba(255,255,255,.1);cursor:pointer}button:focus-visible{outline:2px solid #f2ce78;border-radius:8px}
      b,small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}b{font-size:14px;font-weight:600}small{font-size:12.5px;color:#c9d0d8}.r{text-align:right}.m{display:block;text-align:center;font-size:14px;font-weight:600;color:#f2ce78;line-height:34px}
      dialog{box-sizing:border-box;width:min(560px,calc(100vw - 24px));max-height:calc(100dvh - 48px);overflow:auto;padding:16px 20px;border:1px solid rgba(255,255,255,.14);border-radius:20px;background:#36383d}dialog::backdrop{background:rgba(8,12,18,.6)}</style>${html}<dialog aria-label="${esc(head)}"><p>${esc(head)}</p>${all}<button class="m" data-x>Close</button></dialog>`;
    const dl = this.shadowRoot.querySelector("dialog");
    this.shadowRoot.querySelectorAll("[data-v]").forEach((b) => (b.onclick = () => { dl.close(); this._open(b.dataset.v); }));
    const m = this.shadowRoot.querySelector("[data-m]");
    if (m) m.onclick = () => dl.showModal();
    dl.querySelector("[data-x]").onclick = () => dl.close();
    dl.onclick = (ev) => { if (ev.target === dl) dl.close(); };
    if (open && left) dl.showModal();
  }
}

/** Updates that wait to be installed: [{id, name, from, to, busy}] */
export function updates(hass, cfg = {}) {
  return Object.entries(hass.states).filter(([id, s]) => dom(id) === "update" && s.state === "on" && !hass.entities?.[id]?.hidden && !(cfg.hide || []).includes(id)).map(([id, s]) => {
    const a = s.attributes, f = String(a.friendly_name || id).replace(/\s+(update|firmware)$/i, "");
    return { id, name: f || a.title, from: a.installed_version || "?", to: a.latest_version || "?", busy: a.in_progress === true || typeof a.in_progress === "number", platform: hass.entities?.[id]?.platform };
  }).sort((x, y) => x.name.localeCompare(y.name));
}

class DuskUpdatesCard extends DuskList {
  set hass(h) {
    setHouseZone(h);
    this._hass = h;
    const l = updates(h, this.c);
    this._show(l.length ? `${l.length} waiting · tap to read or install` : "Everything is up to date.", l.map((x) => ({ key: x.id, a: x.name, b: h.localize?.(`component.${x.platform}.title`) || cap(x.platform), c: x.busy ? "Installing…" : x.to, d: `now ${x.from}` })));
  }
  _open(id) { this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: id }, bubbles: true, composed: true })); }
}

class DuskOfflineCard extends DuskList {
  constructor() { super(); this._seen = {}; }
  set hass(h) {
    setHouseZone(h);
    this._hass = h;
    if (this._st === h.states) return;
    this._st = h.states;
    this._list = offline(h, this.c);
    const key = this._list.map((x) => x.key).sort().join();
    if (key !== this._key || Date.now() - this._t > 15 * 6e4) { this._key = key; this._t = Date.now(); this._load(); }
    this._draw();
  }

  async _load() {
    const h = this._hass, l = this._list, ids = l.flatMap((x) => x.ids), start = (days) => new Date(Date.now() - days * 864e5).toISOString();
    if (!ids.length) return;
    const sens = ids.filter((i) => h.states[i].attributes.state_class);
    const [his, sta, zha] = await Promise.all([
      h.callWS({ type: "history/history_during_period", start_time: start(60), entity_ids: ids, minimal_response: true, no_attributes: true, significant_changes_only: false }).catch(() => ({})),
      sens.length ? h.callWS({ type: "recorder/statistics_during_period", start_time: start(730), statistic_ids: sens, period: "day", types: ["state", "mean"] }).catch(() => ({})) : {},
      l.some((x) => x.platform === "zha") ? h.callWS({ type: "zha/devices" }).catch(() => []) : [],
    ]);
    for (const x of l) {
      const z = zha.find?.((d) => d.device_reg_id === x.key)?.last_seen, v = x.ids.map((i) => lastValue(his[i])), t = Math.max(0, ...v.map((q) => q.t || 0));
      const s = Math.max(0, ...x.ids.map((i) => sta[i]?.at(-1)?.start || 0)), b = v.map((q) => q.before).filter(Boolean);
      const zt = typeof z === "number" ? z * 1000 : z ? zoned(z, h.config?.time_zone) : 0;
      this._seen[x.key] = zt ? { t: zt } : t ? { t } : s ? { t: s, day: true } : b.length ? { before: Math.min(...b) } : {};
    }
    this._draw();
  }

  _draw() {
    const h = this._hass, tz = h.config?.time_zone, now = Date.now(), seen = (x) => this._seen[x.key] || {};
    const date = (t, time) => new Date(t).toLocaleString([], { month: "short", day: "numeric", ...(now - t > 300 * 864e5 ? { year: "numeric" } : {}), ...(time ? { hour: "numeric", minute: "2-digit" } : {}), timeZone: tz });
    const l = [...this._list].sort((a, b) => (seen(b).t || 0) - (seen(a).t || 0) || a.name.localeCompare(b.name));
    this._show(l.length ? `${l.length} device${l.length > 1 ? "s" : ""} · last contact` : "Every device answers.", l.map((x) => {
      const s = seen(x), w = s.t ? [ago(now - s.t), date(s.t, !s.day)] : s.before ? [`Before ${date(s.before)}`, "No older record"] : this._seen[x.key] ? ["Unknown", "No record"] : ["…", ""];
      return { key: x.key, a: x.name, b: [x.area, h.localize?.(`component.${x.platform}.title`) || cap(x.platform)].filter(Boolean).join(" · "), c: w[0], d: w[1] };
    }));
  }

  /** Admins get the device's own settings page, everybody else its details. */
  _open(key) {
    const x = this._list.find((q) => q.key === key);
    if (!x) return;
    if (x.device && this._hass.user?.is_admin) {
      history.pushState(null, "", `/config/devices/device/${key}`);
      window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
    } else this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: x.main }, bubbles: true, composed: true }));
  }
}

if (typeof customElements !== "undefined") {
  if (!document.getElementById("dusk-font")) {
    const s = document.createElement("style");
    s.id = "dusk-font";
    s.textContent = `@font-face{font-family:"Dusk Sans";font-weight:200 800;font-display:swap;src:url(data:font/woff2;base64,${FONT()}) format("woff2")}`;
    document.head.appendChild(s);
  }
  if (!customElements.get("dusk-dashboard-card")) customElements.define("dusk-dashboard-card", DuskDashboardCard);
  if (!customElements.get("dusk-stats-card")) customElements.define("dusk-stats-card", DuskStatsCard);
  if (!customElements.get("dusk-offline-card")) customElements.define("dusk-offline-card", DuskOfflineCard);
  if (!customElements.get("dusk-updates-card")) customElements.define("dusk-updates-card", DuskUpdatesCard);
  (window.customCards ||= []).push({ type: "dusk-updates-card", name: "Dusk Updates", description: "Updates that wait to be installed.", preview: false }, { type: "dusk-offline-card", name: "Dusk Not Responding", description: "Devices that do not answer, and when they last did.", preview: false }, { type: "dusk-dashboard-card", name: "Dusk Dashboard", description: "A full-screen page: home, rooms, climate, security or your own cards.", preview: false }, { type: "dusk-stats-card", name: "Dusk Stats", description: "Sensor values with bars.", preview: false });
  console.info(`%c DUSK %c ${VERSION} `, "background:#c9a24b;color:#2a2112;border-radius:3px 0 0 3px", "background:#333;color:#fff;border-radius:0 3px 3px 0");
}

/* Manrope (latin), SIL Open Font License 1.1, see LICENSE-FONT.txt */
function FONT() { return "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"; }
