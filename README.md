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
| `climate` | Weather, forecast and thermostats |
| `security` | Alarm, locks, garage doors, doors and windows, cameras |
| `energy` | Electricity: this month with a forecast, days and months, a usual day, smart plugs |
| `cards` | Any other Home Assistant cards, in columns |

Rooms, lights, doors and thermostats come from your areas and floors. New devices show up on their own.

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
| `guest_mode` | A switch or helper, shown next to the people |
| `scenes` | List of `name`, `icon`, `entity` (script or scene), `data`, `confirm: true` for a second tap |
| `favorite_lights` | Lights shown on the home page even when they are off |
| `notices` | List of `entity`, `name`, `icon`, `text`: shown under "Right now" when on or above 0. Tapping a counter resets it |
| `home_cards`, `settings_cards` | Extra cards on the home and climate pages |
| `cameras` | Groups: `name`, `icon`, and `integration` or `entities` |
| `main_cameras` | Cameras on the security overview |
| `outdoor` | Area ids that are outside |
| `rooms` | `entity: area_id`, to show something in another room |
| `extra` | Switches and other entities to show in their room |
| `names` | `entity: name`, to rename something here only |
| `hide`, `hide_label` | Entities to leave out, and a label that does the same (default `hide_from_home`) |
| `start_room` | Room opened first |
| `low_battery` | Percent below which a battery is listed (default 25) |
| `house` | The drawing: `modern` (default) or `gables` |
| `garage` | Garage door entities from left to right in the drawing |
| `energy` | `grid` (a statistic) and `price` per kWh. Default: what Home Assistant's Energy dashboard uses |
| `photo` | Your own picture instead of the drawn house |
| `full_screen: false` | Keeps Home Assistant's top bar and side bar |

Rooms are drawn to fit their name (bedroom, kitchen, office …). A picture set in Settings → Areas is used instead.

`cards` pages take `columns`: a list of `title`, `icon`, `width`, `panel: true` (a panel behind the column; `full` makes it as tall as the page) and `cards` with normal card settings. `fill: true`, for the page or one column, stretches the cards over the full height (`phone_height` in pixels for phones); a card with its own height option can use `var(--dusk-h)`. Cards that are too tall are made smaller; if that isn't enough, only that column scrolls.

`custom:dusk-stats-card` shows numbers with bars: `title`, `icon`, `entities` (each `entity`, `name`, `max`, `warn`).

## Credits

Font: [Manrope](https://github.com/sharanda/manrope), SIL Open Font License, see [LICENSE-FONT.txt](LICENSE-FONT.txt).
