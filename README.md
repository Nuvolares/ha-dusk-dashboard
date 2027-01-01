<img src="icon.png" width="96" alt="">

# Dusk Dashboard

A full-screen dashboard for Home Assistant with a drawn house at its heart. The sky follows the sun, and the windows light up when lights are on inside.

On tablets and desktops **nothing scrolls**: every page fits the screen. Lists show what fits, and "+3 more" opens the rest. Phones scroll as usual.

## Pages

One card fills one view. All views of the dashboard appear in the bar on the left (at the bottom on phones).

| `page` | Shows |
|---|---|
| `home` | House, people, alarm, locks, scenes, lights, thermostats and what is going on right now |
| `rooms` | One room at a time: a picture, a menu with all rooms by floor, and its lights and devices |
| `lights` | All lights by floor, with dimmers and "All off" |
| `climate` | Weather, forecast and thermostats |
| `security` | Alarm, locks, garage doors, doors and windows, cameras |
| `energy` | Electricity: this month with a forecast, days and months, a usual day, smart plugs |
| `cards` | Any other Home Assistant cards, in columns |

On touch screens, swipe left or right to go to the next or previous page, in the order of the menu. Sliders, maps and rows that scroll sideways keep their own gestures; for another card of yours that needs sideways dragging, put `data-noswipe` on its element, or turn swiping off with `swipe: false`.

Rooms, lights, doors and thermostats come from your areas and floors. New devices show up on their own. A room without a thermostat shows the temperature and humidity of a sensor in it.

## Safety

- Unlocking, garage doors, switches and "All off" on the home page need a second tap within 4 seconds.
- The alarm is only turned off through Home Assistant's own dialog, with your code.
- Arming works with one tap.

## Install

1. Settings → Marketplace (or HACS) → add this repository's address as a **Dashboard** repository.
2. Install **Dusk Dashboard** and reload the browser.
3. Create a new dashboard. Add one view per page, each of type **Panel** with one card:

```yaml
title: Home
path: home
icon: mdi:home-outline
type: panel
cards:
  - type: custom:dusk-dashboard-card
    page: home
    weather: weather.home
    alarm: alarm_control_panel.home
```

Home Assistant's top bar and side bar are hidden while a page is open. **Menu** (bottom left, last button on phones) brings them back, for example to edit.

## Options

Options on the `home` page apply to all pages. All are optional.

| Option | |
|---|---|
| `weather`, `alarm` | Entities for the weather and the alarm |
| `greet_names` | `false` leaves the name out of the greeting. Names appear for logins linked to a person in Home Assistant |
| `guest_mode` | A switch or helper, shown next to the people |
| `scenes` | List of `name`, `icon`, `entity` (script or scene), `data`, `confirm: true` for a second tap |
| `favorite_lights` | The home page shows lights that are on first, then the others, both sorted by how often people switched them on in the last ten days (app, voice or wall switch; not automations). Lights listed here lead each part |
| `notices` | List of `entity`, `name`, `icon`, `text`: shown in the envelope, and under "Right now", when on or above 0. Counters (what happened before) are only in the envelope, unless `inbox` is `false`. Tapping a counter resets it; `clear` names a button entity that is pressed instead, e.g. for a package that was brought in |
| `inbox` | `false` hides the envelope in the header. It is on every page and lists water and smoke alarms, weather alerts (NWS Alerts), the `notices`, and what doorbells and cameras saw in the last 24 hours; a tap on one of those opens its camera |
| `home_cards`, `settings_cards` | Extra cards on the home and climate pages |
| `cameras` | Groups: `name`, `icon`, and `integration` or `entities`. `live: true` plays them as live video while the group is open (leave it off for battery cameras); otherwise the pictures refresh every 20 seconds |
| `main_cameras` | Cameras on the security overview. A tap on any camera opens it live, with arrows if it can be moved and a button to talk if Home Assistant offers two-way audio for it (needs https) |
| `outdoor` | Area ids that are outside |
| `rooms` | `entity: area_id`, to show something in another room |
| `extra` | More switches to show in their room. Plugs and wall switches are there by themselves; the label `show_in_room` (or `show_label`) does the same as `extra` |
| `names` | `entity: name`, to rename something here only |
| `room` | For the page `tv`: the area of the TV. The page shows the music there, and the TV remote sends this page to the TV in that room |
| `tv_dashboard` | On the home page: address of a dashboard that holds only pages for TVs, one view per TV, e.g. `my-tvs`. Its cards need `page: tv`, `room` and `dashboard` |
| `tv_motion` | For the page `tv`: for how many minutes a camera that saw something is shown on the camera page (default 15). The short message on the house page stays for five minutes, or as long as this if it is less |
| `tv_news` | For the page `tv`: headlines from Home Assistant's Feedreader integration, the latest of every source, one after the other. Add a source under Settings > Devices & services > Feedreader; its name is shown above the headline (rename the device, e.g. "Europe · BBC"; the part before the dot is the topic, and topics take turns). `false` switches them off |
| `tv_logos` | For the page `tv`: a picture beside the headlines of a station, e.g. `{"BBC": "/local/bbc.png"}`. The name is the one above the headline, or its part after the dot ("Europe · BBC" and "World · BBC" both find "BBC"). Square pictures fit best. A station without one shows its name only. The card comes without logos |
| `tv_cameras`, `tv_hold`, `tv_calendars` | For the page `tv`: which cameras count (default: `main_cameras`), for how many seconds a doorbell fills the screen (default 90; what cameras see is only a short message), and which calendars to list (default: all). Put the page in a view with `subview: true` to keep it out of the menu, and set `dashboard` to the dashboard's address, e.g. `casa-dusk`; a TV needs it to find the settings of the home page |
| `tv_apps` | App buttons on the TV remote: list of `name`, `icon`, `app` (a link such as `netflix://`; app ids are refused by many TVs). Default: YouTube, Netflix, Prime Video, Disney+; `[]` for none |
| `hide`, `hide_label` | Entities to leave out, and a label that does the same (default `hide_from_home`) |
| `start_room` | Room opened first |
| `low_battery` | Percent below which a battery is listed (default 25) |
| `garage` | Garage door entities from left to right, seen from the street |
| `picture_pack` | Your own pictures of the house and its rooms, see below |
| `pictures` | `area_id: scene`, to choose another scene of your pictures for a room |
| `lamps` | `light entity: lamp`, to choose which lamp in your picture a light turns on |
| `badge` | On any page: a sensor whose number is shown on the page's button, for example unread messages |
| `energy` | `grid` (a statistic) and `price` per kWh. Default: what Home Assistant's Energy dashboard uses |
| `photo` | Your own picture instead of the drawn house |
| `swipe: false` | Turns off swiping between pages |
| `full_screen: false` | Keeps Home Assistant's top bar and side bar |

## Pictures

Rooms are drawn to fit their name (bedroom, kitchen, office …). A picture set in Settings → Areas is used instead.

You can also use a set of your own pictures, in which every lamp lights up with the real one, as bright as it is dimmed. They stay in your Home Assistant; this repository contains none.

- For each scene: one picture per time of day with all lights off, `kitchen-day.webp`, `-dawn`, `-dusk`, `-night`. For each lamp: one picture with only that lamp's light on black, `kitchen+main.webp`, `kitchen+bar.webp`.
- Put them in a folder of Home Assistant's media, for example `/media/house`. Pictures there can only be seen after logging in.

```yaml
picture_pack:
  folder: /media/local/house
  version: 1            # raise it after changing pictures
  scenes:
    kitchen:
      lamps:            # which lights belong to a lamp; the first match wins
        bar: "bar|island"
        main: "."
    living:
      tv: true          # living+tv.webp while a TV is on
      lamps: { main: "." }
      near:             # light from a room next door without a door: living+kitchen.webp
        kitchen: { room: kitchen, lights: "." }   # room: its area id; lights: which of its lights
```

On phones the picture is cut off at the bottom. `phone: [6, 31, 71]` in a scene shows a part of it there instead: left, top and width in per cent of the picture.

A fan in the picture can turn while the real one is on. Its scene names it, and where it is:

```yaml
    gym:
      lamps: { main: "." }
      spin:
        fan:
          at: [2, 25.9, 18, 20.5] # left, top, width, height in per cent of the picture
          frames: 6
          time: 0.2               # seconds for all frames
          when: "ceiling"         # only if needed: words in the name of the right fan or switch
```

Without `when`, it follows the room's fan: any `fan` that isn't an air purifier, diffuser, humidifier or exhaust fan, or a switch with "fan" in its name. So you can prepare the picture first; once you add a fan to the room, it just works.

For every picture and lamp of the scene, add a strip with the frames of that spot below each other: `gym-day@fan.webp` (also dawn, dusk, night) and `gym+main@fan.webp`. The frames should join up in a loop; for three blades a third of a turn is enough, for four a quarter.

A room uses the scene with the name of its kind: `living`, `kitchen`, `dining`, `hall`, `bed`, `kid…`, `bath`, `laundry`, `gym`, `office`, `media`, `basement`, `garage`, `patio`, `yard`, `porch`, `drive`. `front` is the home page (`frontp` on phones). Rooms without a scene are drawn.

### The whole house, floor by floor

With one cut-open picture per floor, the Rooms page opens with the floors above each other: tap a floor, then a room. All pictures need the same view and scale and a transparent background. Files as above: `ground-day.webp` … and one per room with only its light, `ground+kitchen.webp`.

```yaml
picture_pack:
  floors:
    size: [1600, 1480]          # of the pictures
    list:                       # top floor first
      - id: first_floor         # the floor in Home Assistant
        scene: ground           # name of the files
        box: [80, 20, 980, 880] # left, top, right, bottom of the house in the picture
        # shape: [[x, y], …]    # its outline, to tap more exactly
        rooms:                  # by area id; `at` is the outline of the room, for tapping
          kitchen: { lamp: kitchen, at: [[600, 80], [820, 300], [700, 380], [480, 160]] }
          driveway:             # several lamps in one place: file name and the words that pick the light
            lamps: { flood: flood, path: "drive.* lights" }
            at: [[300, 700], [700, 700], [700, 880], [300, 880]]
        # view: [-150, -20, 1300, 1100]  # if this floor's pictures show more than the others, such as the garden: left, top, width, height
```

Positions are in thousandths of the picture's width.

`cards` pages take `columns`: a list of `title`, `icon`, `width`, `panel: true` (a panel behind the column; `full` makes it as tall as the page) and `cards` with normal card settings. `fill: true`, for the page or one column, stretches the cards over the full height (`phone_height` for phones: pixels, or `page` for the whole page); a card with its own height option can use `var(--dusk-h)`. Cards that are too tall are made smaller; if that isn't enough, only that column scrolls.

`custom:dusk-stats-card` shows numbers with bars: `title`, `icon`, `entities` (each `entity`, `name`, `max`, `warn`).

## Credits

Font: [Manrope](https://github.com/sharanda/manrope), SIL Open Font License, see [LICENSE-FONT.txt](LICENSE-FONT.txt).
