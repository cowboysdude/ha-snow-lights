# HA Snow & Lights ❄️🎄

### Falling snow that piles up, plus twinkling Christmas lights, on every Home Assistant dashboard. It turns itself on and off every year.

<p align="center">
  <img src="images/demo.gif" width="760" alt="Snow falling over a Home Assistant dashboard, piling up at the bottom and sides, with colored Christmas lights under the top menu">
</p>

---

## Table of contents

1. [What it does](#what-it-does)
2. [Requirements](#requirements)
3. [Step 1: Install](#step-1-install)
4. [Step 2 (optional): Add an on/off switch](#step-2-optional-add-an-onoff-switch)
5. [Settings](#settings)
6. [Examples](#examples)
7. [Troubleshooting](#troubleshooting)
8. [FAQ](#faq)
9. [Uninstall](#uninstall)

---

## What it does

| | |
|---|---|
| ❄️ **Gentle falling snow** | Soft white flakes of different sizes drift down and sway over every dashboard |
| 🏔️ **It piles up (but not too much)** | Snow builds up into lumpy drifts along the **bottom** and banks up the **left and right sides** (thicker toward the bottom, like snow against a wall). The drift **stops growing at a set height** (about half an inch by default), so it never buries your cards. You choose how high |
| 🎄 **Christmas lights** | Old-fashioned C9 bulbs in red, green, blue, yellow, orange and purple on a sagging green wire, hung just **under the top menu**. Each bulb twinkles at its own pace |
| 📅 **Turns itself on and off every year** | Comes on **November 25** and goes off after **January 2**, every year, with nothing to do (dates are changeable) |
| 👆 **Doesn't get in the way** | Everything is drawn on a see-through layer. You can tap, click and scroll through it like it isn't there |
| 🔘 **Optional on/off switch** | Turn it off any time from a dashboard, an automation, or by voice |
| 📱 **Phones too** | Fewer flakes and smaller drifts on small screens, and it pauses when the screen is in the background |

No card to add. Once it's installed, **every dashboard** gets it automatically: wall panels, PCs, phones and tablets.

---

## Requirements

- Home Assistant **2024.1 or newer**
- **Home Assistant 2026.11+** for the one-click Marketplace install (older versions can use HACS or the manual install)

---

## Step 1: Install

Pick **one** way.

### Option A: Marketplace (easiest)

Since Home Assistant 2026.11, HACS is built into Home Assistant as the **Marketplace**.

1. Go to **Settings → Marketplace**.
2. Open **Custom repositories** (or click **Add from link**).
3. Paste:
   ```
   https://github.com/cowboysdude/ha-snow-lights
   ```
4. Choose type **Dashboard**, then **Add**.
5. Find **HA Snow & Lights**, open it and click **Download** / **Install**.
6. **Refresh your browser** with **Ctrl+Shift+R** (Mac: **Cmd+Shift+R**).
   On the Home Assistant phone app: **Settings → Companion app → Debugging → Reset frontend cache**, then reopen the app.

The Marketplace adds the dashboard resource for you. If it's the season, it starts snowing right away.

> Older than 2026.11? Use HACS the same way: HACS → ⋮ → **Custom repositories** → paste the address above → type **Dashboard**.

### Option B: Manual install

1. Download **[`ha-snow-lights.js`](ha-snow-lights.js)** (open the file, then click the download button).
2. Copy it into your Home Assistant **`config/www/`** folder.
   - No `www` folder? Create it, then **restart Home Assistant once** so it starts serving that folder.
   - Easy ways to get it there: the **File editor**, **Studio Code Server** or **Samba share** app.
3. Add it as a dashboard resource:
   - **UI (most people):** **Settings → Dashboards → ⋮ (top right) → Resources → + Add resource**
     - URL: `/local/ha-snow-lights.js`
     - Resource type: **JavaScript module**  ← *must be "module"*

     *(Don't see "Resources"? Turn on **Advanced mode** in your user profile.)*
   - **YAML mode:** add under `lovelace:` → `resources:` in `configuration.yaml`, then restart or run the `lovelace.reload_resources` action:
     ```yaml
     lovelace:
       resources:
         - url: /local/ha-snow-lights.js
           type: module
     ```
4. **Refresh your browser** with **Ctrl+Shift+R**.

---

## Step 2 (optional): Add an on/off switch

Without a switch it simply runs every season. If you'd like to be able to turn it off:

1. **Settings → Devices & services → Helpers** tab → **+ Create helper** → **Toggle**
2. Name it exactly **`Snow`** → **Create**

That makes **`input_boolean.snow`**, which it looks for automatically.

- **On** → snow and lights show (during the season)
- **Off** → they disappear right away, on every screen

Put it on a dashboard, use it in automations ("turn the snow off at bedtime"), or say *"turn off snow"* to your voice assistant.

> Want a different helper? Use the `switch` setting below, for example `switch=input_boolean.holiday_mode`.

> ⚠️ The switch wins over the dates: if you leave it **off**, it stays off next season too until you turn it back on.

---

## Settings

Everything works out of the box. To change something, **add settings to the end of the resource URL**.

**Where's the resource URL?** **Settings → Dashboards → ⋮ → Resources** → click **ha-snow-lights.js** → edit the URL → **Update** → refresh your browser.
(YAML mode: edit the `url:` line in `configuration.yaml` and run `lovelace.reload_resources`.)

Start the settings with `?` and separate each one with `&`. If the URL already has a `?` (the Marketplace adds `?hacstag=...`), start yours with `&` instead.

| Setting | Default | What it does |
|---|---|---|
| `start` | `11-25` | First day of the season, as **MM-DD** |
| `end` | `01-02` | Last day of the season, as **MM-DD**. It can cross New Year (like the default) |
| `switch` | `input_boolean.snow` | The on/off helper to watch. If it doesn't exist, it's simply always on during the season |
| `flakes` | `90` | How many snowflakes on a big screen (phones get half) |
| `speed` | `1` | Falling speed. `0.5` = half as fast, `2` = twice as fast |
| `size` | `1` | Flake size. `1.5` = bigger flakes, `0.7` = smaller |
| `piles` | `true` | Snow piles up at the bottom and sides. `false` = flakes just fall off the screen |
| `pile_height` | `44` | **Maximum** height of the bottom drift, in pixels. It builds up to this and **stops**, so it never buries your cards (about half an inch; phones get 60%) |
| `side_height` | `18` | **Maximum** thickness of the side banks, in pixels |
| `lights` | `true` | The Christmas lights. `false` = snow only |
| `lights_offset` | `0` | Move the lights down (`10`) or up (`-10`) in pixels, if they don't sit right under your menu |
| `fps` | `30` | Frames per second. Lower it (like `20`) for even less CPU use on slow tablets; raise it (up to `60`) for extra-smooth snow |

---

## Examples

**Snow only, no lights:**
```
/local/ha-snow-lights.js?lights=false
```

**December 1 through January 6, a little slower:**
```
/local/ha-snow-lights.js?start=12-01&end=01-06&speed=0.7
```

**Just a dusting at the bottom (stops at 20 pixels):**
```
/local/ha-snow-lights.js?pile_height=20&side_height=8
```

**A real blizzard 😄**
```
/local/ha-snow-lights.js?flakes=250&size=1.3&speed=1.6
```

**All winter, snow only:**
```
/local/ha-snow-lights.js?start=12-01&end=03-15&lights=false
```

**Installed with the Marketplace** (it already has `?hacstag=...`), add yours with `&`:
```
/local/community/ha-snow-lights/ha-snow-lights.js?hacstag=12345&lights=false
```

---

## Troubleshooting

<details>
<summary><b>Nothing shows up</b></summary>

1. **Is it the season?** By default it only runs **Nov 25 to Jan 2**. To test outside those dates, set `start=01-01&end=12-31` for a moment.
2. **Refresh** with **Ctrl+Shift+R**, or on the phone app **Settings → Companion app → Debugging → Reset frontend cache**.
3. **Is the switch on?** If you made `input_boolean.snow`, make sure it's **on**.
4. **Resource type must be "JavaScript module".** As "JavaScript" (non-module) it won't load.
5. Open `http://YOUR-HA-ADDRESS:8123/local/ha-snow-lights.js` (manual install). You should see the code. "404" means the file isn't in `config/www/`, or the `www` folder was created after Home Assistant started (restart once).
</details>

<details>
<summary><b>I changed a setting but nothing changed</b></summary>

Your browser is holding on to the old version. Press **Ctrl+Shift+R** on each screen (wall tablets: close and reopen the browser or the kiosk app; phone app: reset frontend cache).
</details>

<details>
<summary><b>The lights cover part of my menu / float too low</b></summary>

Use `lights_offset`. For example `lights_offset=-8` moves them up 8 pixels, `lights_offset=12` moves them down. Some custom themes or kiosk modes change the menu height.
</details>

<details>
<summary><b>The drift covers the bottom of my dashboard</b></summary>

Lower `pile_height` (for example `pile_height=20`) or turn piles off with `piles=false`. Remember you can still tap *through* the snow.
</details>

<details>
<summary><b>My settings disappeared after a Marketplace update</b></summary>

An update can rewrite the resource URL. Check **Settings → Dashboards → Resources** and add your settings back to the end of the URL.
</details>

---

## FAQ

**Will it slow down my tablet?**
It's very light: the flakes, glow, drifts and lights are drawn once and then just copied each frame, the animation is capped at 30 frames per second, and it pauses completely when the screen is in the background or out of season. On an old, slow wall tablet, use `flakes=40` or `fps=20`.

**Does it change my dashboards or config?**
No. It only draws on top. Nothing is saved, and the piles start fresh each time the page loads.

**Does it work with any theme?**
Yes, dark or light. The snow looks best on dark themes.

**Does it work on every dashboard?**
Yes, every dashboard on every device that loads your Home Assistant frontend.

**Can I make it a different holiday?**
You can change the dates. Different colors or shapes aren't settings yet. Open an issue with your idea!

---

## Uninstall

- **Marketplace:** Settings → Marketplace → **Installed** → HA Snow & Lights → **Remove**, then refresh your browser.
- **Manual:** delete the resource (Settings → Dashboards → ⋮ → Resources) and delete `config/www/ha-snow-lights.js`, then refresh your browser.
- Optional: delete the **Snow** helper.

---

## Credits & license

Made by **[cowboysdude](https://github.com/cowboysdude)**, also the author of [Who Fell Off?](https://github.com/cowboysdude/who-fell-off-card) and MagicMirror modules like MMM-NOAAV4.

Ideas or problems? [Open an issue](https://github.com/cowboysdude/ha-snow-lights/issues).

MIT License, free to use, change and share. Happy holidays! 🎄
