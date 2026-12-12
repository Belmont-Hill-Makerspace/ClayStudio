# Clay Studio

**Design ceramic pieces in your browser and print them on the Eazao Potter X-1 clay printer.**

👉 **Open Clay Studio:** https://belmont-hill-makerspace.github.io/ClayStudio/

Clay Studio is a single web page. There's nothing to install and no account to make. Pick a starting shape, adjust it with sliders and a drawn side profile, add your initials to the foot, and save a print file. Everything runs in your own browser, and no designs or personal information are sent anywhere.

> ⚠️ **For the Eazao Potter X-1 clay printer only.**
> Print files (`.gcode`) from Clay Studio are set up for this printer's 167 × 167 mm plate, clay nozzle and settings. Don't run them on any other printer.

## What you can make

| Shape | About (after firing) |
| --- | --- |
| Espresso cup | 62 mm wide, 55 mm tall |
| Cappuccino cup | 100 mm wide, 65 mm tall |
| Tumbler | 75 mm wide, 95 mm tall |
| Mug | 82 mm wide, 95 mm tall, with a handle printed separately |
| Bowl | 105 mm wide, 40 mm tall, flat or wavy rim |
| Pouring cup | Dosing cup for coffee beans or liquids: rounded bowl, a spout that rises highest, a lip that curls in around the back and sides to steer beans to the spout (a cage), and a finger indent on each side |
| Tealight holder | 8-point star, flat or petal rim, fits a standard tealight |
| Star vase | 90 mm wide, 150 mm tall, twisted, flat or wavy rim |
| Tulip vase | 90 mm wide, 130 mm tall, fluted, with a wavy rim |
| Ornament | 65 mm wide, 70 mm tall, twisted star, optional hanger tabs |
| Shallow dish | 135 mm wide, 22 mm tall, low and wide, for trinkets or a spoon rest |
| Ring dish | 85 mm wide, 20 mm tall, with a wavy rim |
| Bud vase | 72 mm wide, 130 mm tall, round belly and a narrow neck for one or two stems |
| Wavy-layer vase | 95 mm wide, 115 mm tall, printed with wavy layers that crowd and spread round the piece, and a wall that swells with them |
| Pencil cup | 75 mm wide, 100 mm tall, straight sides, woven pattern |

The starting shapes sit in four menus across the top: **Cups and mugs**, **Bowls and dishes**, **Vases** and **Home and gifts**. The menu holding the current shape shows its name.

**Surface patterns:** vertical ribs, spiral ribs, diamonds, bubbles, weave, coral and **My picture**. Which ones are offered depends on the shape. Coral is laid out at random; its **Variant** number gives a different layout. Coral ridges are made as crisp as the piece allows: full crispness on straight walls, softer near flared or steep parts so the layer steps stay inside the overhang limit. The printer report says how crisp they came out. Any pattern can go **All over** or **Only where painted**: choose that, then brush over the 3D picture where the pattern should go (painted areas show in blue). **Add another pattern on top** layers up to two more patterns (three in advanced settings), each with its own size and its own painted area.

**My picture** puts your own drawing on the wall as raised (or pressed-in) relief. Choose **My picture** as the pattern, or press **Choose a picture**, and pick a photo or scan of a drawing. Dark parts of the picture stand out from the wall and white stays flat; **Pressed in** turns it the other way. Bold, thick lines on white paper work best: thin pencil lines come out faint, because the clay line is 3 mm wide. The picture keeps its proportions, sits on the front of the piece centred up the wall, and you can set its height and how many times it goes round. The usual checks still apply, and the picture is saved inside the print file with the rest of the design, so it comes back when the file is opened.

**Wavy layers** (under Freeform shaping) print the clay layers rising and falling round the piece instead of lying flat. This is the isocurve technique from *Advanced 3D Printing with Grasshopper* (Diego García Cuevas and Gianluca Pugliese). One to three rings partway up the piece wave up and down, and every layer bends to pass through them. Each spot on the wall gets the same number of layers, so layers crowd together (thinner) where two rings come close and spread apart where they part, and the ridges of clay make the pattern. **Every other ring waves the opposite way** gives the pinched look on the book's cover. **Bulge with the waves** swells the wall out where a ring rises, like the lobed pieces in the book. No layer is printed thicker than the layer height. For students, the **Rise and fall** slider stops before any layer gets thinner than about 0.45 mm or climbs more steeply than the 38° rim limit. The layers show in the **Nozzle path** and **Both** views. With the cage, choose **Lift layers** while moving the dots to raise or drop the layers at any dot and draw your own wavy rings. **Line up with the wavy rim** (when the rim is wavy) gives the rings the rim's number of waves and puts the top ring's high points under the rim's, so the layers flow into the rim. New and untested on the clay printer: try a small piece first.

**Layer lines on the piece:** when the layers aren't flat and even (wavy layers, a chosen layer height, a sloped or wavy rim), faint lines on the 3D piece show how they run.

**Freeform shaping:**

- **Push and pull:** brush over the 3D picture to bulge the wall out, press it in, or smooth it. Students can go up to 5 mm either way.
- **Cage:** a few rings of dots around the piece. Drag a dot to bulge or pinch the wall there. Dots on the top ring also lift or drop the rim, which prints with tilted layers like the wavy rim.
- **Mirror left and right** copies each brush stroke or dot move to the other side. **Move the whole ring** moves every dot on a ring together.
- One finger (or the left mouse button) brushes. Two fingers (or the right mouse button) turn the piece.
- Freeform shaping is off for stacking pieces, so the foot and rim still fit.

**Bead textures:** pearls, knit and diagonal. These change how much clay the printer pushes as it goes, so the bead itself swells and thins without changing the shape. They're offered only with the patterns they suit.

**Handles:** the mug, and optionally the espresso cup, cappuccino cup and tumbler, can have a handle. The piece gets a smooth flat strip on one side, 6 mm wider than the handle on each side, and the handle gets its own print file (**Save the handle print file**). **Thicker wall behind the handle** (on by default) prints a second line just inside that strip, so the wall there is about 5 mm thick instead of 3 and doesn't dent when you press a handle on, whether it's the printed one or one you made by hand. Those layers can't spiral; their start points sit at the edges of the strip, under the handle. The handle prints lying flat, so it needs no support, and its two ends are shaped to sit flush on the strip. The page shows the finger opening, so you can check it fits. To make a class set or spares, tick **Print several handles at once**: one file then holds several copies of the same handle, as many as fit on the plate (about 3 mug handles or 8 espresso handles), built up together layer by layer. It's off by default, so a normal handle file has one handle.

**Outlines:** round, star and spout. Advanced settings also offer an oval.

**Rims:** sloped, wavy and hanger-tab rims are printed directly with tilted (non-planar) layers, so there's no trimming. A rim that climbs steeply gets a note to watch that the nozzle doesn't brush the high side. One that climbs more steeply than 60° can't be printed and is refused, in advanced settings too. Students are limited to 38°, just below where the nozzle was seen to rub: their wave and tab sliders stop just short of it, and a narrow rim or more waves means a shallower dip.

Every shape has built-in limits that keep designs printable. If a change would make the wall lean too far for wet clay, or the piece would need more than one barrel of clay, the page says so in plain language and the save button turns off until it's fixed.

## How to use it

1. Open the link above in Safari, Chrome or Edge.
2. Choose a starting shape at the top.
3. Adjust the size, side shape, freeform shaping, surface pattern, bead texture and rim. The 3D view updates as you go. Use **Undo** or **Start over** if you need to. Your design is saved in the browser as you work, so if the page reloads you can pick up where you left off. On a shared computer, press **Start fresh** to clear the last person's design.
4. Optionally, add up to 3 initials for the bottom. They're pressed into the foot as grooves, each edged by one smooth line traced round the letter so the grooves come out crisp, with one extra solid layer added above them so the base stays strong.
5. Use **Watch it print** to see the nozzle build the piece layer by layer.
6. When the bar under the picture says **Ready to print**, click **Save the print file**. Files are named after the shape, pattern, initials, the date and time, and the print time (for example `espresso_cup_coral_AZ_1112-1432_12min.gcode`). Or type your own name in the **File name** box; the print time is added to it too (`Ava_cup_12min.gcode`).
7. Copy the `.gcode` file to the printer's SD card, load the clay barrel, and start the print from the printer.

The bar under the picture also shows the print time, the amount of clay, and how many pieces like it one barrel makes.

**Change depth up the piece** (under a pattern's Depth, and on each extra pattern) gives the pattern a second depth for the top: the depth blends from the foot to the top, so a texture can fade out or grow as it climbs.

**Two-line walls** (Base, walls and layers section, under Printing; an option, off by default while it is being tested) prints every wall layer as two lines side by side (about 5 mm thick) for stronger walls on big or heavy pieces. The lines sit 70% of a line width apart, centre to centre, so they overlap and fuse (the first printer test at 85% left them apart). Teachers can change this with **Two-line spacing**: lower it if the lines come apart, raise it to save clay. Each layer swaps which line goes first and reverses the second, so there are no long travel moves. It takes about 1.7x the clay and time, and the walls are printed layer by layer instead of as a spiral. The print file's header says when it is on.

**Smooth inner line** (with Two-line walls) keeps the inner line on the shape without its patterns, so the pattern is only on the outside and the inside stays smooth. The two lines overlap by the part of a line not used by the spacing (0.9 mm at 70%), so they can only be up to 0.85 mm further apart and still touch. When the patterns are deeper than that, the outside keeps the full depth and the inside follows just enough of the pattern to keep the lines touching (the printer report says how much). Until December 2026 the patterns were made shallower instead, which left deep and twisted patterns too faint to see.

**Woven base** (Base, walls and layers section, under Printing; an option, off by default while it is being tested) makes the middle base layer one ring inside the wall plus straight lines crossing the rings below, to tie the base together. Off by default; the print file's header says when it is on.

**Print onto a slab** (Advanced settings, Clay printer) leaves out the base so the wall prints straight onto a slab you made: touch off Z on top of the slab, keep it flat and an even thickness, and let it reach about 10 mm past the piece. Initials are off in this mode; the print file's header says it's for a slab.

**Check a print file** opens any G-code file (from Clay Studio, Cura or anything else) in the Nozzle path view without changing your design: it shows the file's own header notes, its size (and whether it fits the 167 mm plate), layers, print time from the file's speeds, clay path and travel moves, and the clay push rate, with a per-layer chart of push rate and nozzle speed. Watch it print steps through the file. Back to my design (or changing the design) returns to your piece. For a Clay Studio file it also says which version made it and whether that's older than the page you have open. If the design is inside the file, **Open this design** brings it back. If it isn't (files saved before 11 December 2026), **Update this print file** saves an updated copy: printing at 20 mm/s, two-line walls at the new spacing, and the nozzle lifting on every short travel so it doesn't drag through the base. Changes that come from the design (crisper coral, full-depth two-line patterns, the wider handle strip with its thicker wall, the new initials) need the piece rebuilt in Clay Studio.

**Plan a barrel** takes several print files and adds up the clay. It packs them into as few 400 ml barrels as it can, then lists each barrel smallest first and tallest last, so the tall pieces get the firmer clay from the end of the barrel. It also shows each file's height and print time, and flags any saved with an older Clay Studio.

On a computer, drag the edge of the settings panel to make it wider or narrower, and drag the handle above the print-file box to make that box taller or shorter; the sizes are remembered in that browser. The Piece view shows the wall as thick as it will print (thicker with Two-line walls).

**Starting shapes are templates.** Everyone can change the outline (round, oval, star or spout), the rim (flat, wavy, sloped or hanger tabs) and the pattern on any starting shape: turn a tumbler into a pitcher shape, or put a wavy rim on a mug. Students keep each starting shape's width and height limits, safe ranges for everything else, and the usual checks (lean, rim steepness, plate size, barrel), which say what to change when a combination can't print.

**Every print file keeps its design inside it** (since 11 December 2026), as a few comment lines at the end that the printer skips. **Open design** (in **My designs and print files**, at the top of the controls) opens a print file as well as a design file: the piece comes back exactly as it was, ready to change and save again with the newest Clay Studio. **Save design** still saves just the design, as a small file. **Recent on this computer** shows the last 12 designs saved in that browser, with a small picture of each; click one to open it. The page's version is shown under the save button, and every print file records it along with when it was saved, so a print can always be traced back to what made it. If a computer shows an older version than the one you pushed, reload the page with Cmd+Shift+R (Ctrl+Shift+R on Windows).

The settings are grouped under **Shape** (size, side shape, rim, freeform), **Surface** (pattern, bead texture), **Extras** (handle, stacking, initials), **Printing** (base, walls and layers; clay printer and plastic test print for teachers) and **Help**.

## Getting the clay right

Printing clay has to be much softer than clay for hand-building: about as wet as you can go and still just about wedge it. A coil should bend easily and smear under your thumb. Our first test day (December 2026) went wrong because the clay was firm enough for hand-building; clay that was "just short of too wet to wedge" printed cleanly at 20 mm/s.

- **Too stiff:** grinding or clicking from the feed motor (on and off, even at slow speeds), thin or broken lines, gaps between lines, two-line walls that don't join. Printing slower won't fix it: add water and wedge again.
- **Too wet:** the walls bulge or slump, the piece leans, or overhangs droop as it gets taller.
- **Loading:** one evenly wet batch, wedged with no lumps or air. Pack the barrel without air pockets and don't top up on top of old clay.
- **Start with a fresh, full barrel** (about 400 ml). The status bar shows how much clay a piece needs. The last bit of a barrel is the stiffest (water moves forward under pressure, and the back of the load dries while you pack it), so knead it back into wet clay rather than printing with it.
- **Slowing down on the printer's screen:** the Potter has separate move-speed and extrusion percentages. Lower the move speed and leave extrusion at 100%; lowering extrusion makes every line thinner.

The same tips are in Clay Studio under **Getting the clay right**.

## What the print file does

- **Priming loop:** two laps of clay around the piece get the clay flowing evenly before the base starts. Peel the loop away afterwards.
- **Slower first layer** (15 mm/s) so the base settles evenly on the plate.
- **Solid base, then one continuous spiral wall** (vase mode), so the wall has no seam. The base is laid as rings that follow the outline and slightly overlap, so they fuse into one solid floor.
- **Lifts on every move without clay:** when the nozzle moves without laying clay, it lifts first: 3 mm for long moves across the piece, 1 mm for short hops such as stepping between base rings, turning at the end of a woven line or crossing an initial's groove. Until December 2026 hops under 9 mm slid along at layer height and left drag marks on the base.
- **Tilted rims:** wavy, sloped, tabbed and lifted rims are built from tilted layers, never thicker than the normal layer.
- **Adaptive layers** (on by default): thinner layers only where the wall flares, for better support and a smoother surface. You can switch this off next to the save button.
- **Layer height up the piece** (Printing > Base, walls and layers): choose how thick the layers are at five heights, from just above the base to the rim, as a share of the layer height. Thin layers where the wall flares let it lean further without slumping and give finer lines; thick layers on straight walls print faster. The layers blend smoothly between the heights and none is ever thicker than the layer height. Students can go down to 50% (0.5 mm with 1 mm layers). This replaces adaptive layers, and works with wavy layers and tilted rims too.

## After printing

- Leave the piece on the plate until it firms up, then cut it free with a wire.
- Dry, bisque and glaze as normal.
- Keep glaze off the foot so the initials stay crisp.
- **Handles:** print the piece and the handle on the same day so they dry together. When both are leather-hard, score both the flat strip and the handle ends, add slip, press the handle on and smooth the seam. Cut the handle free of the plate with a wire, like the piece.
- Sizes on the page are after firing. Prints are made larger while wet to allow for about 12% shrinkage.

## For teachers

**Advanced settings** at the bottom of the page unlock every shape option, the clay printer settings (including speed, clay flow, shrinkage, priming loop and first-layer speed), and STL export for plastic printers. Safety limits become warnings only. It asks for a code. Ask the makerspace for it, and turn advanced settings off again before handing a computer back to a student.

**Print speed** is 20 mm/s by default (it was 25). At 25 mm/s the clay feed was grinding: the motor couldn't push the clay that fast, so the lines came out thin. If you hear grinding or clicking from the feed motor, slow down in Advanced settings or use softer clay. Printer settings always start from the defaults when the page is reloaded; a saved design brings back its shape, not its printer settings.

### Newer features still being tested

The core shapes and print settings have been printed many times. These newer features work in the print files but haven't been through as many test prints yet. Try a small piece first:

- the slicer engine 2.6 changes (November 2026): overlapping base rings, initials as grooves with an extra base layer, lifts on long moves, and thinner tilted layers
- bead textures (pearls, knit, diagonal)
- initials on the foot
- adaptive layers
- the priming loop
- handles and the mug
- weave and coral patterns, painted patterns and patterns on top of each other
- freeform shaping (push and pull, and the cage) and the oval outline

## Working offline

The page is one self-contained file. If the internet is down, download `index.html`, then double-click it to open it in a browser. Everything works the same, except the page uses the system font instead of its usual typeface.

## Tests

The `tests` folder checks the slicer and shapes on every change (see `tests/README.md`). GitHub runs the checks after each commit and shows a tick or a cross next to it. They don't stop the site from updating.

## Updating the site

Upload a new `index.html` to this repository, replacing the old one, and commit. GitHub Pages updates the site within a couple of minutes, and the link stays the same.

## AI Usage Disclosure

This tool was ported and expanded into a stand-alone system using Claude Opus 5.5, based on a Grasshopper project I was working on, which was in turn based on numerous tutorials from YouTube and workshops from ControlMAD. The intention was to build custom non-planar G-code directly for ceramic 3D printing. The original project was to give my students a "generator" for various shapes, so they could use the Eazao without 3D modeling experience. The print settings are taken directly from the Cura profiles that Eazao supplied on an SD card when I purchased the machine, and I have used this tool many times successfully already.

## Credits

- 3D view by [three.js](https://threejs.org/) (MIT License). Its license notice is kept inside `index.html`.
- Typeface: [Atkinson Hyperlegible](https://fonts.google.com/specimen/Atkinson+Hyperlegible) by the Braille Institute, loaded from Google Fonts (SIL Open Font License).
- Print settings are based on Eazao's own profiles for the Potter X-1.
