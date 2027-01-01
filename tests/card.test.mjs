import test from "node:test";
import assert from "node:assert/strict";
import { tvNews, tvNext, tvStay, tvCams, tvGreeting, tvPages, tvPageFor, attentionLines, tvMusic, tvEvent, tvSeen, agenda, tvRemote, airSensors, swipeDone, neighbour, floorArt, floorPack, floorPlaces, cameraOf, lightUse, homeLights, holdOrder, lightFloors, firstName, talkStays, talkText, ptzOf, snapButton, updates, ago, away, lastValue, offline, zoned, inbox, eventIds, eventLog, artFiles, artOf, spinOf, realSwitch, roomSvg, sceneFor, usePack, areaOf, attention, axis, bestCols, cap, climateView, dayName, energyView, esc, greeting, happening, houseModel, houseSvg, isHidden, lightsOn, localParts, nameOf, phaseOf, roomKind, shortName, silent } from "../dusk-dashboard-card.js";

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

test("cameras that can be moved", () => {
  const ids = ["camera.two", "camera.two_view_1", "camera.one", "camera.fixed", "button.two_up", "button.two_left", "button.one_right", "button.one_down", "button.fixed_restart"];
  const tk = { "button.two_up": "tilt_up", "button.two_left": "pan_left", "button.one_right": "pan_right", "button.one_down": "tilt_down", "button.fixed_restart": "restart" };
  const h = { states: Object.fromEntries(ids.map((i) => [i, s("unknown")])), entities: Object.fromEntries(ids.map((i) => [i, { device_id: i.split(".")[1].split("_")[0], translation_key: tk[i] }])) };
  h.states["button.one_down"] = s("unavailable");
  assert.deepEqual(ptzOf(h, "camera.two_view_1"), { up: "button.two_up", left: "button.two_left" });
  assert.deepEqual(ptzOf(h, "camera.one"), { right: "button.one_right" });
  assert.deepEqual(["camera.two", "camera.fixed", "camera.none", "button.two_up"].map((i) => ptzOf(h, i)), [null, null, null, null]);
});

test("talk button", () => {
  assert.deepEqual(talkText("off", false), ["mdi:microphone", "Hold to talk", "or tap once"]);
  assert.equal(talkText("on", true)[2], "Let go to stop");
  assert.equal(talkText("on", false)[2], "Tap to stop");
  assert.equal(talkText("denied", false)[0], "mdi:microphone-off");
  assert.deepEqual([talkStays(120, true), talkStays(900, true), talkStays(120, false)], [true, false, false]);
});

test("right now", () => {
  const h = happening(hass(), cfg);
  assert.deepEqual(h.map((x) => x.text), ["Battery 9%", "Song · Band"]); // counters are history: envelope only
  assert.ok(happening(hass(), { ...cfg, inbox: false }).at(-1).reset);
  const m = hass(), has = () => happening(m, cfg).some((x) => x.id === "binary_sensor.cam_motion");
  m.states["binary_sensor.cam_motion"] = s("on", { device_class: "motion" });
  assert.ok(has());
  m.states["binary_sensor.cam_motion"] = s("off", { device_class: "motion" });
  assert.ok(!has());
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
  for (const p of ["night", "dusk", "dawn", "day"]) {
    const svg = houseSvg(p, [{ lit: [true, false] }, { lit: [] }], { garage: [true, false], porch: true, yard: true });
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
  assert.deepEqual([k("Master Bedroom"), k("Sam’s Room"), k("Bathroom"), k("Basement Bathroom"), k("Media Room"), k("Basement"), k("Laundry Room"), k("Dining Room"), k("Entrance"), k("Something")], ["bed", "kid", "bath", "bath", "media", "basement", "laundry", "dining", "hall", "living"]);
  assert.deepEqual([k("Patio", true), k("Porch", true), k("Driveway", true), k("Kitchen garden", true), k("Backyard", true)], ["patio", "porch", "drive", "yard", "yard"]);
});

const DOORS = { s: ["garage", "flood", "path"], d: ["garage", "flood", "path"], sd: ["garage", "flood", "path"] }, HOUSE = { house: true, own: ["path", "porch", "in", "up", "below", "garage", "flood"], lamps: { flood: "flood", garage: "garage", path: "." }, more: DOORS };
const PACK = { folder: "/media/local/x", scenes: {
  living: { lamps: { tree: "christmas", main: "." }, tv: true, more: { tree: ["main", "tv", "tree"] }, only: { tree: "tree" } },
  kitchen: { lamps: { bar: "\\bbar\\b", nook: "nook", main: "." } }, office: { lamps: { printer: "chamber", main: "." } }, gym: {}, kid1: {}, kid2: {}, yard: { lamps: { flood: "." } },
  garage: { lamps: { single: "single", double: "door", main: "." }, more: { s: ["main", "double", "single"], d: ["main", "double", "single"], sd: ["main", "double", "single"] } },
  basement: { lamps: { hall: "hall", game: "game", media: "." } }, patio: { lamps: { string: "string", main: "." } }, drive: { ...HOUSE, own: HOUSE.own.filter((x) => x !== "below") }, front: HOUSE, porch: { house: true, own: HOUSE.own.filter((x) => x !== "below"), lamps: { porch: "." } },
} };

test("without own pictures, rooms are drawn", () => {
  const a = art({ Kitchen: { "light.bar": "on" } });
  assert.equal(sceneFor(a.floors, a.room("Kitchen"), a.cfg), "");
  for (const k of ["living", "kitchen", "bed", "garage", "yard"]) assert.match(roomSvg(k, "night", 1), /<svg/);
  assert.deepEqual(Object.keys(usePack(PACK)), Object.keys(PACK.scenes));
  assert.deepEqual(artFiles("gym"), ["gym-day", "gym-dawn", "gym-dusk", "gym-night", "gym+main"]);
});

const art = (rooms) => { // rooms: name -> {entity: state or [state, attributes]}
  const h = { states: {}, entities: {}, devices: {}, areas: {}, floors: { up: { name: "Up", level: 2 }, main: { name: "Main", level: 1 }, low: { name: "Low", level: -1 } } }, outdoor = [];
  for (const [n, { floor = "main", out, ...ents }] of Object.entries(rooms)) {
    h.areas[n] = { area_id: n, name: n, floor_id: floor };
    if (out) outdoor.push(n);
    for (const [id, v] of Object.entries(ents)) { const [state, attributes = {}] = [v].flat(); h.states[id] = { entity_id: id, state, attributes: { friendly_name: id.split(".")[1].replace(/_/g, " "), ...attributes } }; h.entities[id] = { entity_id: id, area_id: n }; }
  }
  const cfg = { outdoor }, floors = houseModel(h, cfg), room = (n) => floors.flatMap((f) => f.rooms).find((r) => r.id === n);
  return { h, cfg, floors, room, show: (n, c = {}, doors = [], phase = "night") => { const r = room(n), all = { ...cfg, ...c }; return artOf(h, all, floors, sceneFor(floors, r, all), r, phase, doors).map((x) => x.f); }, h2: (scene, doors) => artOf(h, cfg, floors, scene, null, "dusk", doors).map((x) => x.f) };
};

test("each light turns on its own lamp in the picture", () => {
  const a = art({
    Kitchen: { "light.bar_lights": "on", "light.breakfast_nook_light": "off", "light.recessed_lights": ["on", { brightness: 128 }] },
    Office: { "light.office_light": "off", "light.printer_chamber_light": "on" },
    Basement: { floor: "low", "light.hallway": "on", "light.game_area_lights": "off", "light.media_room_lights": "off" },
    Garage: { "light.double_garage_light": "off", "light.x_single_garage_door_light": "on", "light.y_double_garage_door_light": "off" },
    Patio: { out: true, "light.string_lights": "off", "light.ceiling_light": "on" },
  });
  assert.deepEqual(a.show("Kitchen"), ["kitchen-night", "kitchen+bar", "kitchen+main"]);
  assert.deepEqual(a.show("Office"), ["office-night", "office+printer"]);
  assert.deepEqual(a.show("Basement"), ["basement-night", "basement+hall"]);
  assert.deepEqual(a.show("Garage"), ["garage-night", "garage+single"]);
  assert.deepEqual(a.show("Garage", {}, [false, true]), ["garaged-night", "garaged+single"]);
  assert.deepEqual(a.show("Patio"), ["patio-night", "patio+main"]);
  assert.deepEqual(a.show("Office", { lamps: { "light.printer_chamber_light": "main" } }), ["office-night", "office+main"]);
  assert.deepEqual(a.show("Office", { pictures: { Office: "gym" } }), ["gym-night", "gym+main"]);
  const dim = artOf(a.h, a.cfg, a.floors, "kitchen", a.room("Kitchen"), "day").find((x) => x.f === "kitchen+main").o;
  assert.ok(dim > 0.4 && dim < 0.8);
});

test("the living room shows a tree only while there is one, and the TV when it is on", () => {
  assert.deepEqual(art({ Living: { "light.christmas_tree": "off", "light.recessed": "on" } }).show("Living"), ["livingtree-night", "livingtree+main"]);
  assert.deepEqual(art({ Living: { "light.christmas_tree": "unavailable", "media_player.living_tv": "playing", "media_player.speaker": "playing" } }).show("Living"), ["living-night", "living+tv"]);
});

test("rooms that are open to each other show each other's light", () => {
  const near = { kitchen: { ...PACK.scenes.kitchen, near: { living: { room: "Living", lights: "recessed" } } }, living: { ...PACK.scenes.living, near: { nbar: { room: "Kitchen", lights: "\\bbar\\b" }, nmain: { room: "Kitchen" } } } };
  usePack({ ...PACK, scenes: { ...PACK.scenes, ...near } });
  const a = art({ Kitchen: { "light.bar_lights": "on", "light.ceiling": ["on", { brightness: 26 }] }, Living: { "light.recessed": "on", "light.christmas_tree": "on" }, Office: { "light.office": "on" } });
  assert.ok(artFiles("living").includes("living+nbar"));
  assert.deepEqual(a.show("Living"), ["livingtree-night", "livingtree+tree", "livingtree+main", "living+nbar", "living+nmain"]);
  assert.deepEqual(a.show("Kitchen"), ["kitchen-night", "kitchen+bar", "kitchen+main", "kitchen+living"]);
  assert.ok(artOf(a.h, a.cfg, a.floors, "living", a.room("Living"), "night").find((x) => x.f === "living+nmain").o < 0.5);
  a.h.states["light.recessed"].state = "unavailable";
  assert.deepEqual(a.show("Kitchen"), ["kitchen-night", "kitchen+bar", "kitchen+main"]);
  usePack(PACK);
});

test("outside, every lamp and door is its own", () => {
  const a = art({
    Bedroom: { floor: "up", "light.bed": "on" }, Kitchen: { "light.k": "off" }, Garage: { "light.inside_garage": "on" }, Basement: { floor: "low", "light.b": "on" },
    Porch: { out: true, "light.porch_light": "off" }, Driveway: { out: true, "light.driveway_flood_light": "on", "light.garage_outdoor_light": "off", "light.driveway_lights": "off" }, Backyard: { out: true, "light.yard_flood_light": "on" },
  });
  assert.deepEqual(a.show("Driveway"), ["drive-night", "drive+up", "drive+flood"]);
  assert.deepEqual(a.h2("front", [true, false]), ["fronts-dusk", "front+up", "front+below", "fronts+flood"]);
  assert.deepEqual(a.show("Backyard"), ["yard-night", "yard+flood"]);
  assert.deepEqual(a.show("Porch"), ["porch-night", "porch+up", "porch+flood"]);
});

test("children's rooms take turns", () => {
  const a = art({ "Sam’s Room": { "light.a": "on" }, "Kim's Room": { "light.b": "on" } });
  assert.deepEqual(new Set([a.show("Sam’s Room")[0], a.show("Kim's Room")[0]]), new Set(["kid1-night", "kid2-night"]));
});

test("new devices and rooms show up by themselves", () => {
  const { h, cfg } = art({ Office: { "light.desk": "off" }, Balcony: { floor: null, "light.string": "off" } });
  const put = (id, device_id, more = {}, reg = {}) => { h.states[id] = { entity_id: id, state: "off", attributes: { friendly_name: id.split(".")[1].replace(/_/g, " "), ...more } }; h.entities[id] = { entity_id: id, device_id, area_id: "Office", platform: "x", ...reg }; };
  put("switch.heater_plug", "plug", { device_class: "outlet" });
  put("switch.wall_switch", "wall");
  put("vacuum.robot", "robot"); put("switch.robot_auto_drying", "robot");
  put("light.zone_1", "strip", {}, { platform: "switch_as_x" }); put("switch.zone_2", "strip");
  put("switch.tablet_do_not_disturb", "tablet");
  put("switch.plug_child_lock", "plug", {}, { entity_category: "config" });
  put("switch.old_plug", "old", { device_class: "outlet" }, { labels: ["hide_from_home"] });
  put("switch.robot_boost", "robot", {}, { labels: ["show_in_room"] });
  put("humidifier.desk", "hum"); put("input_boolean.focus", null);
  h.areas.New = { area_id: "New", name: "Hobby room", floor_id: "up" }; put("switch.saw", "saw", {}, { area_id: "New" });
  const floors = houseModel(h, cfg), room = (n) => floors.flatMap((f) => f.rooms).find((r) => r.id === n);
  assert.deepEqual(room("Office").items.filter((i) => /^(switch|input|hum)/.test(i)), ["humidifier.desk", "switch.heater_plug", "switch.robot_boost", "switch.wall_switch", "switch.zone_2", "input_boolean.focus"]);
  assert.deepEqual(room("New").items, ["switch.saw"]);
  assert.equal(room("Balcony").outdoor, true);
  assert.equal(realSwitch(h, cfg, "switch.robot_auto_drying"), false);
});

test("envelope: what is new, and the event list", () => {
  const h = hass(), later = new Date(Date.now() + 36e5).toISOString(), gone = new Date(Date.now() - 36e5).toISOString();
  h.states["sensor.nws"] = s("2", { Alerts: [{ Event: "Tornado Warning", Expires: later }, { Event: "Wind Advisory", Expires: gone }] });
  h.states["event.bell"] = s("x", { device_class: "doorbell", event_types: ["ring"] });
  h.states["event.cam"] = s("x", { event_types: ["person", "pet"] });
  h.states["event.button"] = s("x", { event_types: ["press"] });
  const l = inbox(h, cfg);
  assert.deepEqual(l.map((x) => [x.id, x.n, !!x.urgent]), [["binary_sensor.leak", 1, true], ["sensor.nws", 1, true], ["counter.motion", 3, false]]);
  assert.deepEqual(eventIds(h, cfg), ["event.bell", "event.cam"]);
  const T = Date.parse("2026-01-02T12:00:00Z"), r = (m, type) => ({ s: new Date(T - m * 6e4).toISOString(), a: { event_type: type } });
  const log = eventLog({ "event.cam": [r(3000, "person"), r(45, "person"), r(20, "person"), r(0, "person"), r(0, "person"), r(10, "pet")], "event.bell": [r(5, "ring"), { s: "unavailable" }] }, T - 864e5);
  assert.deepEqual(log.map((x) => [x.type, x.n]), [["person", 3], ["ring", 1], ["pet", 1]]);
});

test("what doesn't answer is left out, and listed for repair", () => {
  const h = hass(), put = (id, state, device_id, more = {}) => { h.states[id] = { state, attributes: { friendly_name: id.split(".")[1] } }; h.entities[id] = { device_id, area_id: "den", platform: "zha", ...more }; };
  h.devices.lamp = { name: "Old lamp", area_id: "den" }; h.devices.robot = { name: "Robot" }; h.devices.leak = { name: "Leak", name_by_user: "Leak sensor" }; h.devices.svc = { name: "Cloud", entry_type: "service" };
  put("light.dead", "unavailable", "lamp"); put("button.dead_identify", "unknown", "lamp", { entity_category: "diagnostic" });
  put("vacuum.robot", "docked", "robot"); put("switch.robot_extra", "unavailable", "robot");
  put("sensor.leak_battery", "unavailable", "leak"); put("sensor.cloud", "unavailable", "svc"); put("switch.alone", "unavailable", null);
  assert.deepEqual([away(h, "light.dead"), away(h, "light.den_lamp"), away(h, "vacuum.robot")], [true, false, false]);
  const den = houseModel(h, cfg).flatMap((f) => f.rooms).find((r) => r.id === "den");
  assert.ok(!den.items.includes("light.dead") && den.items.includes("light.den_lamp") && !den.items.includes("switch.alone"));
  assert.deepEqual(offline(h, cfg).map((x) => x.name).sort(), ["Leak sensor", "Old lamp", "alone"]);
  assert.deepEqual(offline(h, { hide: ["lamp"] }).map((x) => x.name).sort(), ["Leak sensor", "alone"]);
  h.states["light.den_ceiling"].state = h.states["light.den_lamp"].state = "unavailable"; h.states["climate.den"].state = h.states["media_player.den"].state = h.states["switch.den_pump"].state = "unavailable";
  assert.ok(houseModel(h, cfg).flatMap((f) => f.rooms).some((r) => r.id === "den" && !r.items.filter((i) => !i.startsWith("vacuum")).length));
});

test("when a device last answered", () => {
  assert.deepEqual(lastValue([{ s: "on", lu: 100 }, { s: "unavailable", lu: 200 }, { s: "unknown", lu: 300 }, { s: "unavailable", lu: 400 }]), { t: 200000 });
  assert.deepEqual(lastValue([{ s: "unavailable", lu: 100 }, { s: "unavailable", lu: 200 }]), { before: 100000 });
  assert.deepEqual(lastValue([]), {});
  assert.equal(new Date(zoned("2026-12-21T16:47:48", "America/New_York")).toISOString(), "2026-12-21T21:47:48.000Z");
  assert.equal(zoned("2026-12-21T16:47:48+00:00", "America/New_York"), Date.parse("2026-12-21T16:47:48Z"));
  assert.deepEqual([ago(3e4), ago(5 * 6e4), ago(3 * 36e5), ago(4 * 864e5), ago(97 * 864e5)], ["Just now", "5 minutes ago", "3 hours ago", "4 days ago", "3 months ago"]);
});

test("updates that wait", () => {
  const h = hass(), u = (id, state, more) => { h.states[id] = { state, attributes: { friendly_name: `${id.slice(7)} Update`, installed_version: "1", latest_version: "2", ...more } }; };
  u("update.b", "on"); u("update.a", "on", { in_progress: 40 }); u("update.done", "off"); u("update.gone", "unavailable"); u("update.secret", "on"); h.entities["update.secret"] = { hidden: true };
  assert.deepEqual(updates(h).map((x) => [x.name, x.from, x.to, x.busy]), [["a", "1", "2", true], ["b", "1", "2", false]]);
});

test("new picture button belongs to the same camera and lens", () => {
  const e = (device_id, translation_key) => ({ device_id, translation_key });
  const h = { states: Object.fromEntries(["camera.a", "camera.a_view_1", "camera.b", "camera.c", "button.a_event", "button.a_2", "button.a_take_screenshot_view_1", "button.b_take_snapshot"].map((i) => [i, s("unknown")])),
    entities: { "camera.a": e("a"), "camera.a_view_1": e("a"), "camera.b": e("b"), "camera.c": e("c"), "button.a_event": e("a", "refresh_last_event"), "button.a_2": e("a", "take_screenshot"), "button.a_take_screenshot_view_1": e("a", "take_screenshot_view"), "button.b_take_snapshot": e("b") } };
  assert.deepEqual(["camera.a", "camera.a_view_1", "camera.b", "camera.c", "camera.none"].map((i) => snapButton(h, i)), ["button.a_2", "button.a_take_screenshot_view_1", "button.b_take_snapshot", null, null]);
  h.states["button.a_2"] = s("unavailable");
  assert.equal(snapButton(h, "camera.a"), null);
});

test("the greeting knows people, not shared logins", () => {
  const h = { user: { id: "u1", name: "Login" }, states: { "person.kim": s("home", { user_id: "u1", friendly_name: "Kim Doe" }), "person.pet": s("home", { friendly_name: "Rex" }) } };
  assert.equal(firstName(h), "Kim");
  assert.equal(firstName(h, { names: { "person.kim": "Kimmy" } }), "Kimmy");
  assert.equal(firstName(h, { greet_names: false }), "");
  assert.equal(firstName({ ...h, user: { id: "wall" } }), "");
  assert.equal(firstName({ states: h.states }), "");
});

test("lights page: all lights by floor, without hidden or silent ones", () => {
  const h = hass(), f = lightFloors(h, cfg);
  assert.deepEqual(f.map((x) => [x.name, x.lights.map((l) => l.id).sort(), x.on, x.cols]), [["Top", ["light.attic"], [], 1], ["Ground", ["light.den_ceiling", "light.den_lamp"], ["light.den_lamp"], 1], ["Outside", ["light.path"], ["light.path"], 1]]);
  h.states["light.attic"] = s("unavailable");
  assert.equal(lightFloors(h, cfg).some((x) => x.name === "Top"), false);
  for (let i = 0; i < 9; i++) { h.states[`light.x${i}`] = s("off"); h.entities[`light.x${i}`] = { area_id: "den" }; }
  assert.equal(lightFloors(h, cfg).find((x) => x.name === "Ground").cols, 2);
});

test("the home page lists the lights people use most", () => {
  const h = { states: {}, areas: {}, devices: {}, entities: { "light.opener": { device_id: "d" }, "cover.door": { device_id: "d" } } };
  for (const [i, s] of Object.entries({ "light.a": "off", "light.b": "off", "light.c": "on", "light.gone": "unavailable", "light.opener": "off", "light.auto": "off" })) h.states[i] = { entity_id: i, state: s, attributes: {} };
  let w = 0;
  const on = (i, x = {}) => [{ when: ++w, entity_id: i, state: "off" }, { when: ++w, entity_id: i, state: "on", ...x }];
  const ev = [...on("light.a"), ...on("light.b"), ...on("light.b", { context_user_id: "u", context_domain: "light" }), ...on("light.gone"), ...on("light.opener"), ...on("light.opener"), ...on("light.opener", { context_user_id: "u" }),
    ...on("light.auto", { context_event_type: "automation_triggered" }), ...on("light.auto", { context_domain: "script" }), ...on("light.auto", { context_entity_id: "automation.x" }),
    { when: ++w, entity_id: "light.a", state: "unavailable" }, { when: ++w, entity_id: "light.a", state: "on" }];
  const use = lightUse(h, ev);
  assert.deepEqual(use, { "light.a": 1, "light.b": 2, "light.gone": 1, "light.opener": 1 });
  assert.deepEqual(homeLights(h, {}, use), ["light.c", "light.b", "light.a", "light.opener"]);
  assert.deepEqual(homeLights(h, { favorite_lights: ["light.a"] }, use, 2), ["light.c", "light.a", "light.b"]);
  h.states["light.b"].state = h.states["light.opener"].state = "on";
  assert.deepEqual(homeLights(h, {}, use), ["light.b", "light.opener", "light.c", "light.a"]);
  assert.deepEqual(homeLights(h, { favorite_lights: ["light.opener"] }, use), ["light.opener", "light.b", "light.c", "light.a"]);
  assert.deepEqual(holdOrder(["light.b", "light.c", "light.a"], ["light.a", "light.x", "light.b"]), ["light.a", "light.b", "light.c"]);
  h.states["light.b"].state = h.states["light.opener"].state = "off";
  assert.deepEqual(homeLights(h, {}), ["light.c"]);
});

test("an event opens the camera of its device", () => {
  const cam = (state) => ({ state, attributes: {} }), dev = (device_id) => ({ device_id });
  const hass = { states: { "event.yard": cam("x"), "event.door": cam("x"), "event.odd": cam("x"), "event.gone": cam("x"), "camera.yard_ptz": cam("idle"), "camera.yard": cam("idle"), "camera.door": cam("idle"), "camera.gone": cam("unavailable") },
    entities: { "event.yard": dev("a"), "camera.yard": dev("a"), "camera.yard_ptz": dev("a"), "event.door": dev("b"), "camera.door": dev("b"), "event.gone": dev("c"), "camera.gone": dev("c") }, devices: {}, areas: {} };
  assert.equal(cameraOf(hass, {}, "event.yard"), "camera.yard");
  assert.equal(cameraOf(hass, { main_cameras: ["camera.yard_ptz"] }, "event.yard"), "camera.yard_ptz");
  assert.equal(cameraOf(hass, {}, "event.door"), "camera.door");
  assert.equal(cameraOf(hass, {}, "event.odd"), null);
  assert.equal(cameraOf(hass, {}, "event.gone"), null);
});

const STACK = { size: [1000, 900], list: [["up", ["bed"]], ["ground", ["kitchen", "den"]], ["down", ["gym"]]].map(([id, r], i) => ({ id, scene: `f${i}`, box: [100, 100, 900, 700], rooms: Object.fromEntries(r.map((x) => [x, { lamp: x, at: [[1, 1], [2, 1], [2, 2]] }])) })) };

test("the house view is an option and lights up room by room", () => {
  usePack(PACK);
  assert.equal(floorPack(), null);
  usePack({ ...PACK, floors: STACK });
  assert.equal(floorPack().list.length, 3);
  const hass = { states: { "light.a": { state: "on", attributes: { brightness: 255 } }, "light.b": { state: "on", attributes: { brightness: 51 } }, "light.c": { state: "off", attributes: {} } } };
  assert.deepEqual(floorArt(hass, {}, STACK.list[1], [{ id: "kitchen", items: ["light.b", "light.a"] }, { id: "den", items: ["light.c"] }], "dusk"), [{ f: "f1-dusk", o: 1 }, { f: "f1+kitchen", o: 1 }]);
  const drive = { scene: "f1", rooms: { drive: { lamps: { flood: "flood", path: "lights" }, at: [] } } }, on = { state: "on", attributes: {} };
  const lit = { states: { "light.flood_light": on, "light.drive_lights": on, "light.sign": on }, entities: {}, devices: {}, areas: {} };
  assert.deepEqual(floorArt(lit, {}, drive, [{ id: "drive", items: Object.keys(lit.states) }], "day").map((x) => x.f), ["f1-day", "f1+flood", "f1+path"]);
  usePack(PACK);
});

test("floors stand above each other and one fills the box", () => {
  const fits = (p, w, h) => { const [x0, y0, x1, y1] = [0.1, 0.1, 0.9, 0.7].map((v) => v * p.s); return p.x + x0 >= -0.01 && p.y + y0 >= -0.01 && p.x + x1 <= w + 0.01 && p.y + y1 <= h + 0.01; };
  for (const [w, h] of [[730, 680], [366, 460], [1000, 860]]) {
    const all = floorPlaces(STACK.list, w, h, "", [0, 0, 0, 0]);
    assert.ok(all.every((p) => fits(p, w, h)));
    assert.ok(all[0].y < all[1].y && all[1].y < all[2].y && all[0].x > all[1].x && all[1].x > all[2].x);
    const one = floorPlaces(STACK.list, w, h, "ground", [0, 0, 0, 0]);
    assert.ok(fits(one[1], w, h) && one[1].s > all[1].s && one[0].y < one[1].y && one[2].y > one[1].y);
  }
});

test("a swipe turns the page when it is far or fast enough", () => {
  assert.ok(swipeDone(260, 0, 1000) && swipeDone(60, 0.9, 1000));
  assert.ok(!swipeDone(200, 0.1, 1000) && !swipeDone(20, 2, 1000) && !swipeDone(-400, -2, 1000));
  const v = [{ path: "home" }, { path: "rooms" }, { path: "lights" }];
  assert.equal(neighbour(v, "rooms", 1).path, "lights");
  assert.equal(neighbour(v, "rooms", -1).path, "home");
  assert.equal(neighbour(v, "home", -1), undefined);
  assert.equal(neighbour(v, "lights", 1), undefined);
});

test("a fan in the picture turns while the real one is on", () => {
  usePack({ scenes: { gym: { lamps: { main: "." }, spin: { fan: { when: "\\bfan\\b", at: [2, 26, 18, 20] } } }, office: { lamps: { main: "." } } } });
  const look = (ents, scene = "gym") => { const a = art({ Gym: ents }), r = a.room("Gym"); return spinOf(a.h, a.cfg, scene, r, artOf(a.h, a.cfg, a.floors, scene, r, "night")); };
  const on = look({ "fan.gym_fan": "on", "light.gym_lights": ["on", { brightness: 128 }] });
  assert.deepEqual(on.map((x) => [x.k, x.n, x.t, x.pics.map((p) => p.f)]), [["fan", 6, 0.2, ["gym-night@fan", "gym+main@fan"]]]);
  assert.ok(on[0].pics[1].o < 0.7); // as dimmed as the lamp
  assert.deepEqual(look({ "fan.gym_fan": "off", "light.gym_lights": "on" }), []);
  assert.deepEqual(look({ "fan.gym_fan": "unavailable" }), []);
  assert.deepEqual(look({ "light.fan_light": "on" }), []); // a lamp is no fan
  assert.deepEqual(look({ "fan.gym_fan": "on" }, "office"), []);
  usePack({ scenes: { gym: { lamps: { main: "." }, spin: { fan: { at: [2, 26, 18, 20] } } } } }); // without words: the room's fan
  for (const id of ["fan.gym_ceiling", "fan.gym", "switch.gym_ceiling_fan"]) assert.equal(look({ [id]: "on" }).length, 1, id);
  for (const id of ["fan.gym_air_purifier", "fan.gym_diffuser", "fan.gym_exhaust_fan", "switch.gym_purifier_fan", "switch.gym_outlet", "light.gym_fan"]) assert.equal(look({ [id]: "on" }).length, 0, id);
  usePack(PACK);
});

test("rooms without a thermostat use their own sensor", () => {
  const h = hass(), add = (id, st, a, e) => { h.states[id] = s(st, a); h.entities[id] = e; }, T = { device_class: "temperature", unit_of_measurement: "°F" }, H = { device_class: "humidity", unit_of_measurement: "%" };
  h.config = { unit_system: { temperature: "°F" } };
  add("sensor.path_t", "40.1", T, { area_id: "garden", device_id: "hy" }); add("sensor.path_h", "81.2", H, { area_id: "garden", device_id: "hy" }); add("sensor.a_single", "99", T, { area_id: "garden", device_id: "one" });
  add("sensor.den_t", "60", T, { area_id: "den", device_id: "echo" });
  const room = (c = cfg) => Object.fromEntries(houseModel(h, c).flatMap((f) => f.rooms).map((r) => [r.id, [r.temp, r.humidity]]));
  assert.deepEqual(room().garden, [40.1, 81.2]);
  assert.deepEqual(room().den, [70, 44]); // the thermostat wins
  assert.deepEqual(room({ ...cfg, hide: ["sensor.path_t", "sensor.a_single"] }).garden, [null, 81.2]);
  // not the air of the room: oven, printer in °C with its humidity, no reading
  add("sensor.oven_upper_temperature", "350", T, { area_id: "attic", device_id: "ov" }); add("sensor.gonzo_t", "19.8", { ...T, unit_of_measurement: "°C" }, { area_id: "attic", device_id: "pr" }); add("sensor.gonzo_h", "38", H, { area_id: "attic", device_id: "pr" }); add("sensor.x", "unavailable", T, { area_id: "attic", device_id: "x" });
  assert.deepEqual(room().attic, [null, null]);
  assert.deepEqual(airSensors(h, cfg).attic, { temp: null, humidity: null });
});

import { houseTime } from "../dusk-dashboard-card.js";
test("clock follows the house, not the browser", () => {
  const t = Date.UTC(2026, 11, 28, 4, 30); // Dec 27, 11:30 PM in New York
  const f = (z) => { const d = houseTime(t, z); return [d.getDate(), d.getHours(), d.getMinutes()]; };
  assert.deepEqual(f("America/New_York"), [27, 23, 30]);
  assert.deepEqual(f("Europe/Berlin"), [28, 5, 30]);
  assert.equal(+houseTime(t, "No/Zone"), t);
});

test("TVs that are on are listed first", () => {
  const h = hass();
  h.states["media_player.tv"] = s("on", { device_class: "tv" }); h.states["media_player.tv2"] = s("off", { device_class: "tv" }); h.states["media_player.tv3"] = s("unavailable", { device_class: "tv" });
  h.states["media_player.tv4"] = s("playing", { device_class: "tv", media_title: "Film" }); h.states["media_player.tv5"] = s("standby", { device_class: "tv" });
  assert.deepEqual(happening(h, cfg).map((x) => x.text), ["On", "Film", "Battery 9%", "Song · Band"]);
});

test("the TV page shows the camera that saw something", () => {
  const now = Date.parse("2026-01-01T12:00:00Z"), at = (sec) => new Date(now - sec * 1000).toISOString(), types = { event_types: ["person", "ring"] };
  const h = (a, b, type = "person") => ({ states: { "event.a": s(at(a), { ...types, event_type: type }), "event.b": s(at(b), { ...types, event_type: "person" }), "camera.a": s("idle"), "camera.b": s("idle") }, entities: { "event.a": { device_id: "a" }, "camera.a": { device_id: "a" }, "event.b": { device_id: "b" }, "camera.b": { device_id: "b" } }, areas: {} });
  assert.equal(tvEvent(h(20, 5), {}, now), null); // motion changes nothing
  assert.equal(tvEvent(h(80, 5, "ring"), {}, now).cam, "camera.a");
  assert.equal(tvEvent(h(95, 5, "ring"), {}, now), null);
  assert.equal(tvEvent(h(95, 5, "ring"), { tv_hold: 120 }, now).cam, "camera.a");
  assert.equal(tvEvent(h(5, 5, "ring"), { tv_cameras: ["camera.b"] }, now), null);
  assert.deepEqual(tvSeen(h(20, 5), {}, now).map((e) => e.cam), ["camera.b", "camera.a"]);
  assert.deepEqual(tvCams(h(800, 400), {}, now).map((e) => e.cam), ["camera.b", "camera.a"]);
  assert.deepEqual(tvCams(h(1000, 400), {}, now).map((e) => e.cam), ["camera.b"]);
  assert.deepEqual(tvCams(h(1000, 950), {}, now), []); // nothing in the last 15 minutes: no page
  assert.deepEqual(tvSeen(h(20, 400), {}, now).map((e) => e.cam), ["camera.a"]);
  assert.deepEqual(tvSeen(h(20, 200), { tv_motion: 3 }, now).map((e) => e.cam), ["camera.a"]);
  assert.equal(tvSeen(h(20, 200), { tv_motion: 10 }, now).length, 2);
  assert.equal(tvEvent(h(50, 400, "ring"), { tv_hold: 45 }, now), null);
  assert.equal(tvEvent(h(40, 400, "ring"), { tv_hold: 45 }, now).cam, "camera.a");
  assert.deepEqual(tvSeen(h(5, 400, "package_stranded"), {}, now), []);
});

test("several open doors and windows are one line", () => {
  const w = (n, c) => s("on", { friendly_name: n, device_class: c }), one = { states: { "binary_sensor.a": w("Window A", "window") }, entities: {}, areas: {} };
  assert.deepEqual(attentionLines(one, {}).map((x) => [x.title, x.text]), [["Window A", "Open"]]);
  const h = { states: { ...one.states, "binary_sensor.b": w("Window B", "window"), "binary_sensor.d": w("Back Door", "door"), "cover.g": s("opening", { friendly_name: "Garage", device_class: "garage" }), "lock.f": s("unlocked", { friendly_name: "Front Lock" }), "binary_sensor.l": w("Sink", "moisture") }, entities: {}, areas: {} };
  assert.deepEqual(attentionLines(h, {}).map((x) => [x.title, x.text]), [["Sink", "Water detected"], ["2 windows, 1 door, 1 garage open", "Garage, Back Door, Window A, Window B"], ["Front Lock", "Unlocked"]]);
});

test("the TV page shows the music of its own room", () => {
  const now = Date.parse("2026-01-01T12:00:00Z"), song = { media_title: "Song", media_artist: "Band", media_duration: 200, media_position: 30, media_position_updated_at: "2026-01-01T11:59:50Z" };
  const h = (den, gym, app = "A078F6B0") => ({ states: { "media_player.tv": s("on", { device_class: "tv" }), "remote.tv": s("on"), "media_player.tv_cast": s("playing", { app_id: app, media_title: "x" }), "media_player.den": s(den, song), "media_player.gym": s(gym, song) },
    entities: { "media_player.tv": { platform: "androidtv_remote", device_id: "a", area_id: "den" }, "remote.tv": { device_id: "a" }, "media_player.tv_cast": { platform: "cast", device_id: "b", area_id: "den" }, "media_player.den": { area_id: "den" }, "media_player.gym": { area_id: "gym" } },
    devices: { a: { model: "M" }, b: { model: "M" } }, areas: { den: { name: "Den" }, gym: { name: "Gym" } } });
  const m = tvMusic(h("playing", "playing"), {}, now);
  assert.deepEqual([m.id, m.room, m.title, m.sub, m.pos, m.len], ["media_player.den", "Den", "Song", "Band", 40, 200]);
  assert.equal(tvMusic(h("paused", "playing"), {}, now), null); // other rooms stay in the list
  assert.equal(tvMusic(h("playing", "playing"), { room: "gym" }, now).id, "media_player.gym"); // each page has its room
  assert.equal(tvMusic(h("playing", "idle", "other"), {}, now).id, "media_player.den"); // no TV shows it: a browser
});

test("every TV gets the page of its room", () => {
  const card = (x) => ({ cards: [{ type: "custom:dusk-dashboard-card", ...x }] });
  const p = tvPages("my-tvs", { views: [{ path: "den", title: "Den", ...card({ page: "tv", room: "den" }) }, { title: "Gym", ...card({ page: "tv", room: "gym" }) }, { path: "x", ...card({ page: "home" }) }] });
  assert.deepEqual(p, [{ dash: "my-tvs", path: "den", title: "Den", room: "den" }, { dash: "my-tvs", path: "1", title: "Gym", room: "gym" }]);
  assert.equal(tvPageFor(p, "gym").path, "1");
  assert.equal(tvPageFor(p, "attic").path, "den");
  assert.equal(tvPageFor([...p, { path: "any", room: "" }], "attic").path, "any");
  assert.equal(tvPageFor([], "den"), undefined);
  assert.deepEqual(tvPages("x", null), []);
});

test("the next calendar entries", () => {
  const now = Date.parse("2026-01-01T17:00:00Z"), tz = "America/New_York", e = (a, b, summary) => ({ start: { dateTime: a }, end: { dateTime: b }, summary }), d = (a, b, summary) => ({ start: { date: a }, end: { date: b }, summary });
  const l = agenda([[e("2026-01-01T20:00:00Z", "2026-01-01T21:00:00Z", "Dentist"), e("2026-01-01T10:00:00Z", "2026-01-01T11:00:00Z", "Over")], [e("2026-01-01T20:00:00Z", "2026-01-01T21:00:00Z", "Dentist"), d("2026-01-01", "2026-01-02", "Holiday"), d("2025-12-31", "2026-01-01", "Eve")]], now, tz);
  assert.deepEqual(l.map((x) => [x.name, x.day]), [["Holiday", true], ["Dentist", false]]);
  assert.equal(l[0].t, Date.parse("2026-01-01T05:00:00Z"));
});

test("the remote of a TV", () => {
  const tv = (platform, state, extra = {}) => ({
    states: { "media_player.tv": s(state, { supported_features: 128, volume_level: 0.274, ...extra }), "remote.tv": s(state), "media_player.tv_cast": s("paused", { media_title: "Film", app_name: "YouTube", entity_picture: "/p" }), "remote.other": s("on") },
    entities: { "media_player.tv": { platform, device_id: "a", area_id: "den" }, "remote.tv": { device_id: "a" }, "remote.other": { device_id: "x" }, "media_player.tv_cast": { platform: "cast", device_id: "b", area_id: "den" } },
    devices: { a: { model: "M1" }, b: { model: "M1" } }, areas: {},
  });
  const a = tvRemote(tv("androidtv_remote", "on"), {}, "media_player.tv");
  assert.equal(a.remote, "remote.tv"); assert.equal(a.volume, 27); assert.equal(a.canWake, true); assert.equal(a.text, true); assert.equal(a.keys.ok, "DPAD_CENTER");
  assert.deepEqual(a.now, { title: "Film", sub: "YouTube", pic: "/p", playing: false });
  assert.deepEqual(tvRemote(tv("androidtv_remote", "on"), { tv_apps: [] }, "media_player.tv").apps, []);
  const own = tv("androidtv_remote", "on", { device_class: "tv" }); own.states["media_player.tv_cast"].attributes.app_id = "A078F6B0";
  assert.equal(tvRemote(own, {}, "media_player.tv").shows, true); assert.equal(happening(own, {})[0].text, "Showing the house");
  const other = tv("androidtv_remote", "on"); other.devices.b.model = "M2"; // another TV in the same room
  assert.equal(tvRemote(other, {}, "media_player.tv").now, null);
  const off = tvRemote(tv("samsungtv", "off", { supported_features: 0 }), {}, "media_player.tv");
  assert.equal(off.on, false); assert.equal(off.now, null); assert.equal(off.canWake, false); assert.equal(off.text, false); assert.equal(off.keys.playpause, undefined); assert.deepEqual(off.apps, []);
  assert.equal(tvRemote(tv("samsungtv", "unavailable"), {}, "media_player.tv").gone, true);
  assert.equal(tvRemote(tv("sonos", "on"), {}, "media_player.tv"), null);
  const none = tv("samsungtv", "on"); delete none.states["remote.tv"];
  assert.equal(tvRemote(none, {}, "media_player.tv"), null);
  assert.equal(tvRemote(hass(), cfg, "light.den_lamp"), null);
});

test("the TV greets, and welcomes whoever just came home", () => {
  const now = Date.parse("2026-01-05T20:00:00Z"), ago = (m) => new Date(now - m * 6e4).toISOString();
  const h = (state, m, sun = 300) => ({ states: { "person.a": { state, last_changed: ago(m) }, "sun.sun": { state: "below_horizon", last_changed: ago(sun) } } });
  assert.equal(tvGreeting(h("home", 3), 20, now), "Welcome home");
  assert.equal(tvGreeting(h("home", 11), 20, now), "Good evening");
  assert.equal(tvGreeting(h("not_home", 3), 9, now), "Good morning");
  assert.equal(tvGreeting(h("home", 3, 3), 20, now), "Good evening"); // Home Assistant was restarted
  assert.equal(tvGreeting(h("home", 60), 23, now), "Good evening");
});

test("the camera page shows the three latest, newest first", () => {
  const now = Date.parse("2026-01-05T20:00:00Z"), ago = { a: 300, b: 20, c: 600, d: 100 }, h = { states: {}, entities: {} };
  for (const k in ago) {
    h.states[`event.${k}`] = { state: new Date(now - ago[k] * 1000).toISOString(), attributes: { event_types: ["person"], event_type: "person" } };
    h.states[`camera.${k}`] = { state: "idle", attributes: {} };
    h.entities[`event.${k}`] = { device_id: k }; h.entities[`camera.${k}`] = { device_id: k };
  }
  assert.deepEqual(tvCams(h, {}, now).map((e) => e.cam), ["camera.b", "camera.d", "camera.a"]);
});

test("the pages of a TV take turns", () => {
  const run = (has, n) => { const l = ["house"]; while (l.length < n) l.push(tvNext(l.at(-1), has)); return l.join(); };
  assert.equal(run({}, 3), "house,house,house");
  assert.equal(run({ cams: true }, 4), "house,cams,house,cams");
  assert.equal(run({ music: true }, 4), "house,music,house,music");
  assert.equal(run({ music: true, cams: true }, 5), "house,cams,music,house,cams");
  assert.equal(tvNext("cams", {}), "house");
  assert.deepEqual([tvStay("music", { music: true }), tvStay("house", { music: true }), tvStay("house", {}), tvStay("cams", {})], [40, 20, 40, 20]);
});

test("the TV shows the latest headline of every source", () => {
  const now = Date.parse("2026-01-03T12:00:00Z"), ev = (h, a) => s(new Date(now - h * 36e5).toISOString(), { event_type: "feedreader", ...a }), f = { platform: "feedreader" };
  const h = { states: { "event.a": ev(1, { friendly_name: "World", title: "One &amp; two", description: "<p>Some <b>text</b> […]</p>The post One &amp; two appeared first on <a>World</a>." }), "event.b": ev(60, { title: "Old" }), "event.c": ev(2, { title: "One & two" }), "event.d": ev(2, { friendly_name: "Science", title: "Moon", description: "Moon" }), "event.e": ev(1, { title: "Not news" }), "event.f": s("unknown") }, entities: { "event.a": f, "event.b": f, "event.c": f, "event.d": f, "event.e": { platform: "x" }, "event.f": f }, areas: {} };
  assert.deepEqual(tvNews(h, {}, now).map((x) => [x.source, x.title, x.text]), [["World", "One & two", "Some text …"], ["Science", "Moon", ""]]);
  const t = (id, n) => [id, ev(1, { friendly_name: n, title: n })], m = { states: Object.fromEntries([t("event.a", "World · X"), t("event.b", "World · Y"), t("event.c", "Europe · X")]), entities: { "event.a": f, "event.b": f, "event.c": f }, areas: {} };
  assert.deepEqual(tvNews(m, {}, now).map((x) => x.source), ["World · X", "Europe · X", "World · Y"]);
  assert.deepEqual(tvNews(m, { tv_logos: { x: "/x.png", "World · Y": "/y.png" } }, now).map((x) => x.logo), ["/x.png", "/x.png", "/y.png"]);
  assert.deepEqual(tvNews(h, {}, now).map((x) => x.logo), ["", ""]);
  assert.deepEqual(tvNews(h, { tv_news: false }, now), []);
  assert.equal(tvStay("house", { music: true, news: true }), 40);
});
