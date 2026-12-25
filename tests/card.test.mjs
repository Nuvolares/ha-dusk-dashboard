import test from "node:test";
import assert from "node:assert/strict";
import { areaOf, attention, axis, bestCols, cap, climateView, dayName, energyView, esc, greeting, happening, houseModel, houseSvg, isHidden, lightsOn, localParts, nameOf, phaseOf, roomKind, roomSvg, shortName, silent } from "../dusk-dashboard-card.js";

const s = (state, attributes = {}) => ({ state, attributes });
const hass = () => ({
  states: {
    "light.den_lamp": s("on", { friendly_name: "Den Lamp" }), "light.den_ceiling": s("off", { friendly_name: "Den Ceiling" }), "light.secret": s("on"),
    "light.path": s("on", { friendly_name: "Path" }), "climate.den": s("heat", { current_temperature: 70, current_humidity: 44, temperature: 71, hvac_action: "heating" }),
    "binary_sensor.den_window": s("on", { device_class: "window" }), "binary_sensor.leak": s("on", { device_class: "moisture" }), "binary_sensor.old_door": s("unavailable", { device_class: "door" }),
    "lock.front": s("unlocked"), "cover.garage": s("opening", { device_class: "garage" }), "switch.den_pump": s("off", { friendly_name: "Den Pump" }), "light.attic": s("off"),
    "sensor.door_battery": s("9", { device_class: "battery" }), "counter.motion": s("3"), "media_player.den": s("playing", { media_title: "Song", media_artist: "Band" }),
  },
  entities: {
    "light.den_lamp": { area_id: "den" }, "light.den_ceiling": { device_id: "d1" }, "light.secret": { area_id: "den", labels: ["hide_from_home"] }, "light.path": { area_id: "garden" },
    "climate.den": { area_id: "den" }, "binary_sensor.den_window": { area_id: "den" }, "switch.den_pump": { area_id: "den" }, "light.attic": { area_id: "attic" }, "media_player.den": { area_id: "den" },
  },
  devices: { d1: { area_id: "den" } },
  areas: { den: { name: "Den", floor_id: "g" }, garden: { name: "Garden", floor_id: "g" }, attic: { name: "Loft", floor_id: "t" } },
  floors: { g: { name: "Ground", level: 0 }, t: { name: "Top", level: 2 } },
});
const cfg = { outdoor: ["garden"], extra: ["switch.den_pump"], notices: [{ entity: "counter.motion", name: "Motion" }] };

test("text helpers", () => {
  assert.equal(esc(`<a href="x">'&`), "&lt;a href=&quot;x&quot;&gt;&#39;&amp;");
  assert.equal(cap("heat_cool"), "Heat cool");
  assert.equal(shortName("Dining Room Light", "Dining Room"), "Light");
  assert.equal(shortName("Kid’s Room Lamp", "Kid's Room"), "Lamp");
  assert.equal(shortName("Dining Room", "Dining Room"), "Dining Room");
  assert.deepEqual([3, 9, 13, 19, 23].map(greeting), ["Good night", "Good morning", "Good afternoon", "Good evening", "Good night"]);
});

test("time of day follows the sun, or the clock without one", () => {
  const sun = (elevation, rising) => s("x", { elevation, rising });
  assert.deepEqual([phaseOf(sun(30)), phaseOf(sun(-20)), phaseOf(sun(0, true)), phaseOf(sun(0, false))], ["day", "night", "dawn", "dusk"]);
  assert.equal(phaseOf(undefined, new Date(2026, 1, 1, 12)), "day");
});

test("rooms come from areas and floors, top floor first, outside last", () => {
  const m = houseModel(hass(), cfg);
  assert.deepEqual(m.map((f) => f.name), ["Top", "Ground", "Outside"]);
  const den = m[1].rooms[0];
  assert.deepEqual([den.lights, den.lit, den.open, den.temp, den.humidity], [2, 1, 1, 70, 44]);
  assert.ok(den.items.includes("switch.den_pump"));
  assert.ok(!den.items.includes("light.secret"));
  assert.equal(areaOf(hass(), "light.den_ceiling"), "den");
  assert.equal(nameOf(hass(), {}, "light.den_lamp"), "Lamp");
  assert.equal(nameOf(hass(), { names: { "light.den_lamp": "Big one" } }, "light.den_lamp"), "Big one");
});

test("hidden things stay out", () => {
  assert.ok(isHidden(hass(), {}, "light.secret"));
  assert.ok(isHidden(hass(), { hide: ["light.path"] }, "light.path"));
  assert.deepEqual(lightsOn(hass(), {}), ["light.den_lamp", "light.path"]);
});

test("water comes first, unlocked and open things are listed, silent sensors are not called closed", () => {
  const a = attention(hass(), {});
  assert.equal(a[0].text, "Water detected");
  assert.deepEqual(a.slice(1).map((x) => x.id).sort(), ["binary_sensor.den_window", "cover.garage", "lock.front"]);
  assert.deepEqual(silent(hass(), {}), ["binary_sensor.old_door"]);
});

test("right now", () => {
  const h = happening(hass(), cfg);
  assert.deepEqual(h.map((x) => x.text), ["Battery 9%", "Song · Band", "3 new · tap to clear"]);
  assert.ok(h.at(-1).reset);
});

test("thermostats", () => {
  const v = climateView(hass().states["climate.den"]);
  assert.deepEqual([v.kind, v.label, v.target, v.can, v.dual], ["heat", "Heating", 71, true, false]);
  assert.equal(climateView(hass().states["climate.den"], { temperature: 73 }).target, 73);
  assert.deepEqual([climateView(s("off")).kind, climateView(s("unavailable")).label, climateView(s("unavailable")).can], ["off", "Unavailable", false]);
});

test("cameras use the space", () => {
  assert.deepEqual([bestCols(1, 800, 600), bestCols(4, 800, 600), bestCols(3, 1600, 300), bestCols(3, 400, 900)], [1, 2, 3, 1]);
});

test("the house can be drawn for every time of day", () => {
  for (const style of ["modern", "gables"]) for (const p of ["night", "dusk", "dawn", "day"]) {
    const svg = houseSvg(p, [{ lit: [true, false] }, { lit: [] }], { garage: [true, false], porch: true, yard: true, style });
    assert.match(svg, /<svg[\s\S]*<\/svg>/);
    assert.doesNotMatch(svg, /NaN|undefined/);
  }
});

test("a daily forecast keeps its date in every time zone", () => {
  const fri = new Date(2026, 11, 25, 12).toLocaleDateString([], { weekday: "short" });
  assert.equal(dayName("2026-12-25T00:00:00+00:00"), fri);
  assert.equal(dayName("2026-12-25T00:00:00Z"), fri);
  assert.equal(dayName(new Date(2026, 11, 25, 12).toISOString()), fri);
});

const T = (day, h = 0) => Date.parse(`${day}T05:00:00Z`) + h * 36e5; // midnight in New York, winter
const NY = "America/New_York";
const range = (month, from, to, v) => Array.from({ length: to - from + 1 }, (_, i) => ({ start: T(`${month}-${String(from + i).padStart(2, "0")}`), change: v }));

test("energy: days and hours are the home's, not the browser's", () => {
  assert.deepEqual(localParts(T("2026-12-24"), NY), { day: "2026-12-24", hour: 0 });
  assert.deepEqual(localParts(T("2026-12-24", 23), NY), { day: "2026-12-24", hour: 23 });
});

test("energy: an unfinished last day stays out of sums and comparisons", () => {
  const v = energyView([...range("2026-11", 1, 30, 20), ...range("2026-12", 1, 10, 30), { start: T("2026-12-11"), change: 4 }], [{ start: T("2026-12-11", 6), change: 1 }], NY);
  assert.equal(v.last.k, "2026-12-10");
  assert.equal(v.partial.v, 4);
  assert.equal(v.month, 300);
  assert.deepEqual(v.compare, { pct: 50, month: "2026-11", day: 10 });
  assert.equal(Math.round(v.expect), Math.round(300 + ((3 * 20 * 0 + 7 * 30) / 7) * 21));
  assert.deepEqual(v.months.map((m) => [m.k, m.v, m.partial]), [["2026-11", 600, false], ["2026-12", 304, true]]);
});

test("energy: missing days give no comparison and no forecast, resets never count negative", () => {
  const v = energyView([...range("2026-11", 5, 30, 20), ...range("2026-12", 3, 10, 30), { start: T("2026-12-11"), change: -500 }], [], NY);
  assert.equal(v.compare, undefined);
  assert.equal(v.expect, undefined);
  assert.equal(v.last.v, 0);
  assert.equal(energyView([], [], NY), null);
});

test("energy: axis", () => {
  assert.deepEqual(axis(42), { top: 60, ticks: [0, 20, 40, 60] });
  assert.equal(axis(1953).top, 2000);
  assert.ok(axis(0).top > 0);
});

test("rooms get a fitting picture", () => {
  const k = (n, o) => roomKind(n, o);
  assert.deepEqual([k("Master Bedroom"), k("Sam’s Room"), k("Bathroom"), k("Media Room"), k("Dining Room"), k("Entrance"), k("Something")], ["bed", "bed", "bath", "media", "dining", "hall", "living"]);
  assert.deepEqual([k("Patio", true), k("Porch", true), k("Driveway", true), k("Kitchen garden", true)], ["yard", "porch", "drive", "yard"]);
  for (const kind of ["bed", "bath", "kitchen", "dining", "gym", "office", "garage", "media", "hall", "living", "yard"]) for (const p of ["night", "day"]) for (const lit of [0, 1]) {
    const svg = roomSvg(kind, p, lit);
    assert.match(svg, /^<svg[\s\S]*<\/svg>$/);
    assert.doesNotMatch(svg, /NaN|undefined|@/);
  }
});
