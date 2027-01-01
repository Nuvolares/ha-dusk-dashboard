# Changelog

## 0.38.1 — 2027-01-01

- Three-floor view on phones: the floors keep a little more distance from each other, so that a floor picture with more garden around it does not show under the next one.

## 0.38.0 — 2026-12-31

- **Talk through a camera**: the camera window has its own button for it, on the picture. Hold it to talk, or tap once to start and once more to stop. The ring around it follows your voice. It appears only for cameras that Home Assistant can talk to (two-way audio), and only over https, because no browser gives out the microphone otherwise. The microphone also turns off when the window is closed, the screen is hidden, or after two minutes.
- A button next to it turns the sound of the live picture on and off. Talking turns it on, so you hear the answer.

## 0.37.0 — 2026-12-31

- Every camera opens in the same window, with the whole picture in it. The arrows are there only if the camera can be moved. Before, the others opened in Home Assistant's own window; the three dots still do.

## 0.36.0 — 2026-12-31

- **Move a camera from its picture**: a tap on a camera that can pan and tilt opens its live view with arrows on it. One tap is one step, holding keeps it moving. Of a camera with two lenses it is the moving one. Found by itself where the integration has buttons for up, down, left and right (Eufy SDK). The three dots open Home Assistant's own window.
- Camera pictures no longer disappear for a moment when a camera reports motion or a door opens. One that could not be loaded once comes back with the next picture.

## 0.35.2 — 2026-12-31

- Home: a person whose whereabouts are not known is shown with the name only, without "No location".

## 0.35.1 — 2026-12-30

- "Right now" shows motion only while it is happening. The counters of doorbell and motion events are in the envelope only.

## 0.35.0 — 2026-12-30

- TV pages: the house page always has at least three boxes over the full width. While no music plays, the middle one shows the weather of the next three days; "Right now" and "Coming up" stay when there is nothing to list.
- TV pages: the headlines are below the boxes.

## 0.34.2 — 2026-12-29

- TV pages: a black video without sound plays behind the page, against the TV's screen saver. The button presses for this are gone, they had no effect.

## 0.34.1 — 2026-12-29

- TV pages: the logos also show on a TV, where the page comes from another address.

## 0.34.0 — 2026-12-29

- TV pages: a headline can have the logo of its station. New option `tv_logos`.

## 0.33.1 — 2026-12-29

- TV pages: a headline stays for 20 seconds. One that was cut short, e.g. by a camera, comes back with the page.

## 0.33.0 — 2026-12-29

- TV pages: headlines above the cards of the house page, one at a time: the latest of every source in Home Assistant's Feedreader integration. Switch them off with `tv_news: false`.

## 0.32.0 — 2026-12-29

- TV pages: five seconds after a camera saw something, the camera page comes, whatever is shown, and stays until 20 seconds after the last motion. Only the doorbell goes first; the cameras come after it.

## 0.31.0 — 2026-12-29

- TV pages: the messages stand between the clock and the weather. What is below always has the same room.

## 0.30.0 — 2026-12-29

- TV pages: clock, date, weather, greeting and messages (weather warnings, packages, what cameras saw) stay where they are on all pages, also for the doorbell. The music, the cameras and the doorbell fit below them.
- TV pages: a new message no longer draws the others again.
- TV pages: the page asks a Google TV every four minutes to hold off its screen saver, which closes the page after ten minutes.

## 0.29.4 — 2026-12-29

- TV pages: clock, date and weather are the same on all pages and stay where they are; only what is below them changes.
- TV pages: the doorbell goes out of focus like the other pages when it is over.

## 0.29.3 — 2026-12-29

- TV pages: the house in the background stands still. It is painted once, out of focus, and only again when the house looks different; it no longer gets darker for the doorbell.

## 0.29.2 — 2026-12-29

- TV pages: the short message about a camera disappears together with the camera page when `tv_motion` is less than five minutes.

## 0.29.1 — 2026-12-29

- TV pages: the camera page shows three cameras at most: the latest large, beside it the one before, below that the oldest.

## 0.29.0 — 2026-12-29

- TV pages: a page with up to four cameras that saw something in the last 15 minutes (`tv_motion`), each with the picture it took. It takes turns with the other pages and stays away when nothing moved.
- TV pages stay open: Google TVs closed them after ten minutes.

## 0.28.0 — 2026-12-29

- TV pages: the house behind them is always out of focus, also without music. When the pages take turns the background stands still and only what is on it changes.

## 0.27.1 — 2026-12-29

- TV page: a smoother change between the music and the house. One page goes out of focus, then the other comes into focus, instead of both showing through each other. The next song comes into focus the same way.

## 0.27.0 — 2026-12-29

- TV page: while music plays in the TV's room, a page with a large cover, title, artist and progress takes turns with the page of the house: 40 seconds the music, 20 seconds the house. A new song is shown at once. Behind it is the same picture of the house, out of focus.
- TV page: the small music card has a place of its own and no longer takes turns with "Right now".

## 0.26.0 — 2026-12-29

- TV page, calmer: a greeting ("Welcome home" when somebody just came home), and alarm, locks and temperatures in one line at the bottom. Cards show only when there is something to say, all of one size and only as tall as needed, so more of the house is visible.
- TV page: the music card has a larger cover and title.
- TV page: the option `floor` is gone again.

## 0.25.1 — 2026-12-29

- TV page: no buttons any more, not even in a browser. It is only for watching.

## 0.25.0 — 2026-12-29

- TV page: with `floor` it shows that floor of the house, cut open, next to its cards; the rooms light up with the real lights. Needs the floor pictures of `picture_pack`.

## 0.24.0 — 2026-12-29

- The pages for TVs can have a dashboard of their own: `tv_dashboard` in the home page's options names it. One view per TV, each with its `room`: the page shows the music of that room, and the TV remote sends each TV its own page.
- In a browser, a touch or the mouse shows a way back from a TV page, and buttons for the other TVs.

## 0.23.0 — 2026-12-28

- Notices take the option `clear`: a button entity that is pressed when the notice is tapped, e.g. for a package that was brought in.
- A picture of your own can have a different crop on phones: `phone: [x, y, width]` in its scene, in percent of the picture.

## 0.22.0 — 2026-12-28

- TV page: only a doorbell fills the screen now. What cameras see is a small message under the clock, for five minutes, the newest per camera.
- TV page: music playing in the room of the TV takes turns with "Right now", 20 seconds each, with cover, title, artist and progress. When nothing else is on, the music stays.
- TV page: several open doors and windows are one line that counts and names them.
- `tv_hold` is now how long the doorbell stays, 90 seconds by default.

## 0.21.1 — 2026-12-28

- TV page: when the doorbell rings only the frame glows; the picture itself no longer gets brighter and darker.
- A TV that shows this page says "Showing the house" instead of technical names, and is left out on the page itself.

## 0.21.0 — 2026-12-28

- New page `tv`: a full-screen view for a TV, with nothing to press. Clock, weather, alarm and doors, what is on, the next calendar entries (or the forecast). When a doorbell rings or a camera sees something, that camera fills the screen with live video, then the page returns.
- The TV remote of a Google TV gets the button "Show the house on this TV". It needs the Google Cast integration and a view with the page `tv`.

## 0.20.2 — 2026-12-28

- "Right now" lists TVs that are on, first in the list, with what is playing if the TV reports it. A tap opens the remote.

## 0.20.1 — 2026-12-28

- App buttons on the TV remote use links; many TVs refuse app ids. When a TV refuses an app, the remote says so.

## 0.20.0 — 2026-12-28

- A tap on a TV opens a full remote: arrows and OK, back, home, input, settings, volume, mute, playback and channels. Android/Google TVs also get app buttons and a field to type on the TV. Hold an arrow, volume or channel to repeat.
- Works with TVs set up through Android TV Remote or Samsung Smart TV; it is found by itself. The three dots open the usual Home Assistant dialog.
- Option `tv_apps` for your own app buttons.

## 0.19.0 — 2026-12-28

- Camera groups can play live: `live: true`. The picture shows first, the video takes over when it plays, and it stops when the group is closed.

## 0.18.2 — 2026-12-28

- Clock, dates and times always follow Home Assistant's time zone, not the one of the browser you are looking from.

## 0.18.1 — 2026-12-28

- Pages made of cards: a column disappears while all its cards hide themselves (e.g. a printer that isn't printing), instead of leaving an empty box.

## 0.18.0 — 2026-12-28

- Rooms without a thermostat show the temperature and humidity of a sensor in that room, outside as well. Readings of ovens, fridges, printers and the like are left out. Floors keep showing the range of their thermostats.

## 0.17.1 — 2026-12-27

- Phones show the upper part of a room picture, so a ceiling fan isn't hidden behind the room's name.

## 0.17.0 — 2026-12-27

- **Fans that turn no longer need words**: without `when`, a `spin` in a scene follows the room's fan by itself, and leaves out air purifiers, diffusers, humidifiers and exhaust fans. Prepare the picture now, add the ceiling fan to Home Assistant later, and it turns.

## 0.16.0 — 2026-12-26

- **Home page: lights that are on come first**, then the others; both sorted by how often people use them (`favorite_lights` lead each part). After a tap the order waits a moment, so no light moves away under your finger.

## 0.15.2 — 2026-12-26

- Fixed: when a light was switched on while a fan was already turning in the picture, the room no longer followed the light, and the fan stood out in a box of its own.

## 0.15.1 — 2026-12-26

- The strips of a turning fan are now named `gym-day@fan.webp`: Home Assistant refuses uploads with a `~` in the name.

## 0.15.0 — 2026-12-26

- **Fans that turn**: a fan in your own room picture can spin while the real one is on, and stand still when it is off. It takes a short strip of pictures of just that spot, for each time of day and each lamp, so it always fits the light in the room. Set up with `spin` in a scene of `picture_pack`. Devices set to reduced motion show the still picture.

## 0.14.0 — 2026-12-26

- **The house view stands closer together and leans**: every floor sits a step lower and to the left of the one above, so more of each floor can be seen. On phones it leans less, to keep the house big.
- **Outside is part of it**: a floor's pictures may show what lies around it (`view`), so the driveway, porch, balcony or yard can be tapped and light up. One place can have several lamp pictures (`lamps`), for example drive lights, garage lanterns and a flood light.
- A floor's panel lists its places outside apart from its rooms. "All lights off" of a floor leaves the lights outside alone; the one for the whole house still turns off everything.
- **Swipe between pages** on touch screens: the next page follows the finger and comes in beside the current one, in the order of the menu. Let go after a quarter of the width, or flick, to turn the page; otherwise it slides back. Sliders, maps, text fields and rows that scroll sideways keep their own gestures. `swipe: false` turns it off.

## 0.13.0 — 2026-12-26

- **The whole house on the Rooms page** (optional): with your own cut-open pictures of each floor, the page opens with the floors above each other, and the rooms with a light on glow. A tap on a floor brings it closer, a tap on a room opens that room as before; the arrow goes back up. The panel beside it shows the floors, the rooms of a floor with temperature and lights, and "All lights off" (second tap). Set up with `floors` in `picture_pack`; without it, the page is unchanged.

## 0.12.0 — 2026-12-26

- **From the message to the camera**: a tap on a doorbell or motion entry in the envelope opens the camera it came from, with its live view. It used to open only the event itself; that still happens when the device has no camera that responds.

## 0.11.0 — 2026-12-25

- **The home page shows the lights you use most**: ranked by how often people switched them on in the last ten days, in a steady order; other lights that are on follow. Lights switched by automations and scripts, or a garage opener's lamp that comes on with the door, don't count. `favorite_lights` still puts chosen lights first.

## 0.10.0 — 2026-12-25

- **Light from the room next door**: in your own pictures, rooms that are open to each other now show each other's lights. `near` in a scene names the neighbour and the lamp picture for its light, dimmed like the real one.

## 0.9.0 — 2026-12-25

- **New page `lights`**: every light in the house by floor, with its room, dimmers, how many are on and "All off" per floor or for everything (second tap). New lights appear by themselves. "View all" next to Lights on the home page opens it when the dashboard has such a view.

## 0.8.0 — 2026-12-25

- **The greeting uses your name**: "Good morning, Kim" for logins that belong to a person in Home Assistant. Logins without a person, such as a wall tablet's, keep the plain greeting. `greet_names: false` turns names off.

## 0.7.1 — 2026-12-25

- **New picture button on every camera** that can take one: found by itself from the camera's device, also for a second lens. It turns while the camera works; the picture then changes in place.

## 0.7.0 — 2026-12-25

- **What doesn't respond is no longer shown**: lights, plugs, switches, locks, thermostats, speakers, cameras and robots disappear from every page while they are unavailable and come back by themselves. The line under the greeting still says when a door or lock sensor isn't reporting.
- **New card `custom:dusk-offline-card`**: a repair list of all devices that don't respond, with room, integration and when they last did (from history, long-term statistics or ZHA). A tap opens the device's page. `hide` leaves out devices or entities.
- **New card `custom:dusk-updates-card`**: all updates that wait to be installed; a tap opens the notes and the install button. Both lists take `max`; the rest opens in a window.
- `cards` pages: a column can hold framed groups, `{panel: true, title, icon, cards}`.

## 0.6.1 — 2026-12-25

- With your own pictures, the drawings no longer flash up while a page opens.

## 0.6.0 — 2026-12-25

- Works with [Dusk Companion](https://github.com/Nuvolares/ha-dusk-companion): doorbell popup, voice card, voice timers, messages, a clock when nobody is around and back to the first page. Its small signs appear in the dashboard's header.
- Links to a room: `/your-dashboard/rooms#kitchen`, or `#floor:first_floor` for a floor.

## 0.5.0 — 2026-12-25

- **An envelope beside the weather, on every page**: how much is new (doorbell, motion, packages, weather alerts, water and smoke), and on a tap what doorbells and cameras saw in the last 24 hours. New cameras are found by themselves. A tap on a weather alert opens the NWS Alerts card's window. `inbox: false` hides it.

## 0.4.1 — 2026-12-25

- **Plugs and switches show up in their room by themselves**, like lights and everything else already did. Settings switches of other devices ("Do not disturb", "Auto drying") are left out. The label `show_in_room` adds one anyway, `hide_from_home` removes one.
- Humidifiers and toggle helpers with a room show up too.
- New areas without a floor that sound like outdoors (porch, driveway, patio, yard …) are listed under Outside without `outdoor`.

## 0.4.0 — 2026-12-25

- New option `picture_pack`: use your own pictures of the house and its rooms, from your Home Assistant's media folder. Every light turns on its own lamp in the picture, as bright as it is dimmed; TVs light up and garage doors open too. `pictures` and `lamps` choose differently.
- The page menu can show a number, for example unread messages (`badge`).
- `phone_height: page` makes a card as tall as the page on phones.
- Removed the `house: gables` drawing.

## 0.3.2 — 2026-12-25

- `panel: full` makes a column's panel as tall as the page, so neighbours have the same height.

## 0.3.1 — 2026-12-25

- `fill` also works for one column: its cards use the whole height. `phone_height` sets their height on phones.

## 0.3.0 — 2026-12-25

- New rooms page: one big picture with a room menu, instead of tiles. Rooms are drawn to fit their name, or use the area's own picture.
- One button turns a room's lights on or off.
- Bigger page bar on phones; it scrolls to the current page.
- Long device lists of a room always fit.

## 0.2.1 — 2026-12-25

- In the phone app, the header stays clear of the status bar and the camera.
- Phones show the whole house, below the greeting.
- Thermostats with two targets and the forecast fit narrow screens.

## 0.2.0 — 2026-12-25

- New page `energy`: this month, forecast, comparison with last month, days and months, a usual day, smart plugs.
- A second house drawing (removed in 0.4.0).
- `garage` sets which garage door is which in the drawing.

## 0.1.2 — 2026-12-25

- The climate page shows the `settings_cards`.
- Columns can have a panel behind them (`panel: true`).
- Cards on `fill` pages can use the full height with `var(--dusk-h)`.
- Phone header no longer clips long text; Home Assistant's side bar disappears at once.

## 0.1.1 — 2026-12-25

- Home Assistant's side bar is hidden too; Menu brings it back.
- Phones show the extra cards of the home page (alerts) at the top.
- The forecast starts with the right day in every time zone.
- Embedded cards get their panel background.

## 0.1.0 — 2026-12-25

- First release: home, rooms, climate and security pages, pages for any other card, and a stats card.
