"""Browser smoke test (needs: pip install playwright && playwright install chromium).
    python3 tests/ui_smoke.py index.html
Loads the page, visits every starting shape in student and teacher mode, runs a sculpt stroke, turns the cage on,
checks the 3D view does not resize after a stroke (the cause of the old "flash"), that a too-steep rim is refused
even in advanced settings, that a student's wave slider stops short of that, that a reload brings the design back,
that a picture on the wall uploads, prints and reopens from its print file,
that wavy layers print with the student rise limit applied, and that a chosen layer height prints.
Robot arm printer (Dec 2026, teacher-only): its own settings, plastic, file name/header/design, the steep-rim note,
Check a print file, settings kept over a reload, and back to clay when advanced settings go off.
Fails on any page error.
"""
import sys, os
from playwright.sync_api import sync_playwright
import re


def pick(pg, key):
    # the starting shapes sit in menus (Dec 2026): open the shape's menu, then click it
    pg.evaluate("k => { var b = document.querySelector('[data-preset=' + k + ']'); var d = b && b.closest('details'); if (d) d.open = true; }", key)
    pg.click('[data-preset=%s]' % key)
page = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else 'index.html')
url = 'file://' + page
code = re.search(r"TEACHER_CODE\s*=\s*'([^']*)'", open(page, encoding='utf-8').read()).group(1)   # read from the page, not written here
errs, fails = [], []
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"])
    pg = b.new_context(viewport={'width': 1400, 'height': 900}, accept_downloads=True).new_page()
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.on('dialog', lambda d: d.accept(code))
    pg.goto(url); pg.wait_for_timeout(1500)
    presets = pg.eval_on_selector_all('[data-preset]', 'els => els.map(e => e.dataset.preset)')
    for mode in ('student', 'teacher'):
        if mode == 'teacher': pg.click('#advToggle'); pg.wait_for_timeout(600)
        for k in presets:
            pick(pg, k); pg.wait_for_timeout(1300)
            head = pg.inner_text('#status').split('\n')[0]
            if 'Ready' not in head: fails.append('%s %s: %s' % (mode, k, head))
    pg.click('#advToggle'); pg.wait_for_timeout(400)     # back to student mode
    pick(pg, 'TUMBLER'); pg.wait_for_timeout(800)
    pg.click('summary:has-text("Freeform shaping")'); pg.click('#sculptBtn'); pg.wait_for_timeout(800)
    pg.evaluate("""() => { window._rs = -1; const v = document.getElementById('view'); new ResizeObserver(() => window._rs++).observe(v); }""")
    box = pg.locator('#view canvas:not(#gvChart)').bounding_box(); cx, cy = box['x'] + box['width'] / 2, box['y'] + box['height'] * 0.45
    pg.mouse.move(cx - 60, cy); pg.mouse.down()
    for i in range(12): pg.mouse.move(cx - 60 + 6 * i, cy); pg.wait_for_timeout(20)
    pg.mouse.up(); pg.wait_for_timeout(2000)
    if 'Nothing sculpted' in pg.inner_text('#sculptInfo'): fails.append('sculpt stroke had no effect')
    if pg.evaluate('window._rs') > 0: fails.append('3D view resized %d time(s) after a stroke' % pg.evaluate('window._rs'))
    pg.click('#bbDone'); pg.wait_for_timeout(400)
    pg.locator('#cageOn').scroll_into_view_if_needed(); pg.check('#cageOn'); pg.wait_for_timeout(1000)
    if not pg.locator('#brushbar').is_visible(): fails.append('cage edit panel did not open')
    pg.click('#bbDone'); pg.wait_for_timeout(400)
    def setn(k, v):
        pg.evaluate("([k, v]) => { const e = document.getElementById('in_' + k); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }", [k, v])
        pg.wait_for_timeout(1300)
    # students: the dip slider stops short of a refused rim on a narrow tulip
    pick(pg, 'TULIP'); pg.wait_for_timeout(900)
    setn('width', 70); setn('wave_n', 6); setn('wave_d', 20); pg.wait_for_timeout(1200)
    if int(float(pg.input_value('#in_wave_d'))) >= 20: fails.append('student wave dip was not capped on a narrow tulip')
    if 'Ready' not in pg.inner_text('#status').split('\n')[0]: fails.append('capped student tulip is not ready: ' + pg.inner_text('#status')[:80])
    # autosave: a reload brings the same design back
    pg.reload(); pg.wait_for_timeout(2500)
    if pg.evaluate("() => document.querySelector('.chip[aria-pressed=true]').dataset.preset") != 'TULIP' or int(float(pg.input_value('#in_width'))) != 70:
        fails.append('reload did not bring the design back')
    # students: hanger tabs stop at the 45 degree student limit, and the piece stays printable
    pick(pg, 'ORNAMENT'); pg.wait_for_timeout(900)
    pg.evaluate("() => document.querySelector('#rim button[data-v=TABS]').click()"); pg.wait_for_timeout(1500)
    setn('tab_h', 10); pg.wait_for_timeout(1500)
    if int(float(pg.input_value('#in_tab_h'))) > 4: fails.append('student hanger tabs were not capped (got %s mm)' % pg.input_value('#in_tab_h'))
    if 'Ready' not in pg.inner_text('#status').split('\n')[0]: fails.append('capped student ornament is not ready: ' + pg.inner_text('#status')[:80])
    pick(pg, 'TULIP'); pg.wait_for_timeout(900)
    # pattern depth up the piece: hidden until ticked, starts at the current depth, students get the depth range;
    # an extra pattern layer gets the same option
    pick(pg, 'ESPRESSO'); pg.wait_for_timeout(1200)
    pg.evaluate("() => { const c=document.getElementById('depthVary'); c.checked=true; c.dispatchEvent(new Event('change')); }"); pg.wait_for_timeout(1200)
    top = pg.evaluate("() => { const r=document.querySelector('[data-num=depth_top] input[type=range]'), d=document.querySelector('[data-num=depth] input[type=range]'); return [r.offsetParent!==null, r.value===d.value, r.min===d.min && r.max===d.max]; }")
    if top != [True, True, True]: fails.append('depth at the top: shown/starts/range = %s' % top)
    pg.evaluate("() => { const c=document.getElementById('depthVary'); c.checked=false; c.dispatchEvent(new Event('change')); }")
    pg.evaluate("() => document.getElementById('addEffect').click()"); pg.wait_for_timeout(1000)
    pg.evaluate("() => { const c=document.querySelector('#effects .effect label.check input'); c.checked=true; c.dispatchEvent(new Event('change')); }"); pg.wait_for_timeout(1200)
    if pg.evaluate("() => [...document.querySelectorAll('#effects .effect input[type=range]')].filter(r => /Depth at the top/.test(r.getAttribute('aria-label')||'')).length") != 1:
        fails.append('extra pattern layer has no depth-at-the-top slider')
    pg.evaluate("() => document.querySelector('#effects .effect .icon-btn').click()"); pg.wait_for_timeout(800)
    pick(pg, 'TULIP'); pg.wait_for_timeout(900)
    # starting shapes are templates: a student can turn a tumbler into a pitcher (spout outline, sloped rim) and print it
    pick(pg, 'TUMBLER'); pg.wait_for_timeout(1200)
    pg.evaluate("() => { document.querySelector('#outline [data-v=TEARDROP]').click(); document.querySelector('#rim [data-v=SLOPED]').click(); }"); pg.wait_for_timeout(2500)
    if not pg.inner_text('#status').startswith('Ready to print'): fails.append('student tumbler with a spout and sloped rim is not ready to print')
    # check a print file: a downloaded file opens in the nozzle-path view with its header and push rate; Back closes it
    pick(pg, 'ESPRESSO'); pg.wait_for_timeout(1500)
    with pg.expect_download() as d: pg.evaluate("() => document.getElementById('dlG').click()")
    with pg.expect_file_chooser() as fc: pg.evaluate("() => document.getElementById('openGcode').click()")
    fc.value.set_files(d.value.path()); pg.wait_for_timeout(1500)
    st = pg.inner_text('#gvStats') if pg.evaluate("() => !document.getElementById('gview').hidden") else ''
    if 'Push rate' not in st or 'Clay Studio' not in pg.inner_text('#gvHeader'): fails.append('check a print file did not show the file')
    pg.click('#gvBack'); pg.wait_for_timeout(600)
    if not pg.evaluate("() => document.getElementById('gview').hidden"): fails.append('Back to my design did not close the file')
    pick(pg, 'TULIP'); pg.wait_for_timeout(900)
    # file names, the version stamp, and saving / opening a design
    with pg.expect_download() as d: pg.evaluate("() => document.getElementById('dlG').click()")
    name = d.value.suggested_filename; head = open(d.value.path(), encoding='utf-8').read(3000)
    if not re.match(r'^[a-z_]+(_[A-Z]{1,3})?_\d{4}-\d{4}_\d+min\.gcode$', name): fails.append('unexpected print file name: ' + name)
    if '; made with: Clay Studio ' not in head: fails.append('print file has no version line')
    with pg.expect_download() as d: pg.evaluate("() => document.getElementById('saveDesign').click()")
    dpath = d.value.path(); pick(pg, 'ESPRESSO'); pg.wait_for_timeout(800)
    pg.set_input_files('#openFile', str(dpath)); pg.wait_for_timeout(1500)
    if pg.evaluate("() => document.querySelector('.chip[aria-pressed=true]').dataset.preset") != 'TULIP': fails.append('Open design did not bring the design back')
    pick(pg, 'TULIP'); pg.wait_for_timeout(900)
    # teachers: print onto a slab = no base in the file, initials off, a header line for the printer
    pg.click('#advToggle'); pg.wait_for_timeout(800)
    pick(pg, 'ESPRESSO'); pg.wait_for_timeout(1200)
    pg.evaluate("() => { const c=document.getElementById('slab'); c.checked=true; c.dispatchEvent(new Event('change')); }"); pg.wait_for_timeout(1800)
    with pg.expect_download() as d: pg.evaluate("() => document.getElementById('dlG').click()")
    g = open(d.value.path(), encoding='utf-8').read(); l0 = g[g.find(';LAYER:0'):g.find(';LAYER:1')]
    if 'PRINT ONTO A SLAB' not in g[:1500]: fails.append('slab file has no slab header line')
    if sum(1 for l in l0.split('\n') if l.startswith('G1') and ' E' in l) > 700: fails.append('slab file still has a base')
    if not pg.evaluate("() => document.getElementById('initials').disabled"): fails.append('initials not disabled on a slab')
    pg.evaluate("() => { const c=document.getElementById('slab'); c.checked=false; c.dispatchEvent(new Event('change')); }"); pg.wait_for_timeout(1200)
    pg.click('#advToggle'); pg.wait_for_timeout(600)
    pick(pg, 'TULIP'); pg.wait_for_timeout(900)
    # teachers: the woven base option marks the print file, and is greyed out on a slab
    pg.click('#advToggle'); pg.wait_for_timeout(800)
    pick(pg, 'ESPRESSO'); pg.wait_for_timeout(1200)
    pg.evaluate("() => { const c=document.getElementById('baseWeave'); c.checked=true; c.dispatchEvent(new Event('change')); }"); pg.wait_for_timeout(1800)
    with pg.expect_download() as d: pg.evaluate("() => document.getElementById('dlG').click()")
    g = open(d.value.path(), encoding='utf-8').read()
    if 'BASE: woven' not in g[:1500]: fails.append('woven base not marked in the print file')
    pg.evaluate("() => { const c=document.getElementById('twoLines'); c.checked=true; c.dispatchEvent(new Event('change')); }"); pg.wait_for_timeout(2500)
    with pg.expect_download() as d: pg.evaluate("() => document.getElementById('dlG').click()")
    if 'WALLS: two lines' not in open(d.value.path(), encoding='utf-8').read()[:1500]: fails.append('two-line walls not marked in the print file')
    pg.evaluate("() => { const c=document.getElementById('smoothInner'); c.checked=true; c.dispatchEvent(new Event('change')); }"); pg.wait_for_timeout(2500)
    with pg.expect_download() as d: pg.evaluate("() => document.getElementById('dlG').click()")
    if 'smooth inner line' not in open(d.value.path(), encoding='utf-8').read()[:1500]: fails.append('smooth inner line not marked in the print file')
    pg.evaluate("() => { for (const id of ['smoothInner','twoLines']) { const c=document.getElementById(id); c.checked=false; c.dispatchEvent(new Event('change')); } }"); pg.wait_for_timeout(800)
    if not pg.evaluate("() => document.getElementById('smoothInner').disabled"): fails.append('smooth inner line usable without two-line walls')
    pg.evaluate("() => { const c=document.getElementById('slab'); c.checked=true; c.dispatchEvent(new Event('change')); }"); pg.wait_for_timeout(600)
    if not pg.evaluate("() => document.getElementById('baseWeave').disabled"): fails.append('woven base not greyed out on a slab')
    pg.evaluate("() => { for (const id of ['slab','baseWeave']) { const c=document.getElementById(id); c.checked=false; c.dispatchEvent(new Event('change')); } }"); pg.wait_for_timeout(1200)
    # wavy layers (Dec 2026): on a tumbler they print, say how thick the layers get, and the rise slider stops for students
    pick(pg, 'TUMBLER'); pg.wait_for_timeout(1200)
    pg.evaluate("() => { const c = document.getElementById('wlOn'); c.closest('details').open = true; c.click(); }"); pg.wait_for_timeout(3000)
    if pg.is_disabled('#dlG'): fails.append('wavy layers on a tumbler are not printable: ' + pg.inner_text('#status')[:80])
    if 'thick' not in pg.inner_text('#wlInfo'): fails.append('wavy layers info missing')
    pg.evaluate("() => { const r = document.getElementById('in_wl_rise'); r.value = 15; r.dispatchEvent(new Event('input')); }"); pg.wait_for_timeout(3000)
    if not pg.evaluate("() => document.body.classList.contains('teacher')") and (float(pg.input_value('#in_wl_rise')) >= 15 or pg.is_disabled('#dlG')):
        fails.append('student rise and fall not capped, or not printable at the cap')
    pg.evaluate("() => { const c = document.getElementById('wlOn'); c.click(); }"); pg.wait_for_timeout(1500)
    # layer height up the piece (Dec 2026): thinner layers lower down print, students stop at 50%, adaptive layers greyed out
    pick(pg, 'BOWL'); pg.wait_for_timeout(1200)
    pg.evaluate("() => { const c = document.getElementById('lhOn'); c.closest('details').open = true; c.click(); }"); pg.wait_for_timeout(1500)
    pg.evaluate("() => { const r = document.getElementById('in_lh0'); r.value = 30; r.dispatchEvent(new Event('input')); }"); pg.wait_for_timeout(3000)
    if pg.is_disabled('#dlG'): fails.append('layer height up the piece is not printable: ' + pg.inner_text('#status')[:80])
    if not pg.is_disabled('#adaptive'): fails.append('adaptive layers not greyed out with a chosen layer height')
    if not pg.evaluate("() => document.body.classList.contains('teacher')") and float(pg.input_value('#in_lh0')) < 50: fails.append('student layer height below 50%')
    pg.evaluate("() => { const c = document.getElementById('lhOn'); c.click(); }"); pg.wait_for_timeout(1500)
    # a picture on the wall (Dec 2026): a drawn ring uploads, prints, is kept inside the print file and comes back
    import base64
    png = base64.b64decode(pg.evaluate("""() => { const c = document.createElement('canvas'); c.width = 120; c.height = 90; const x = c.getContext('2d');
        x.fillStyle = '#fff'; x.fillRect(0, 0, 120, 90); x.strokeStyle = '#000'; x.lineWidth = 9; x.beginPath(); x.arc(60, 45, 30, 0, 7); x.stroke();
        return c.toDataURL('image/png').split(',')[1]; }"""))
    pick(pg, 'TUMBLER'); pg.wait_for_timeout(1200)
    pg.evaluate("() => { document.getElementById('pattern').closest('details').open = true; }")
    pg.set_input_files('#imgFile', files=[{'name': 'ring.png', 'mimeType': 'image/png', 'buffer': png}]); pg.wait_for_timeout(3000)
    if pg.evaluate("() => document.getElementById('pattern').value") != 'IMAGE': fails.append('picture upload did not switch the pattern to My picture')
    if pg.is_disabled('#dlG'): fails.append('a picture on a tumbler is not printable: ' + pg.inner_text('#status')[:80])
    with pg.expect_download() as d: pg.evaluate("() => document.getElementById('dlG').click()")
    gp = d.value.path(); g1 = open(gp, encoding='utf-8').read()
    if '; CSD ' not in g1: fails.append('the picture design is not inside the print file')
    pick(pg, 'BOWL'); pg.wait_for_timeout(1200)
    pg.set_input_files('#openFile', gp); pg.wait_for_timeout(3000)
    with pg.expect_download() as d: pg.evaluate("() => document.getElementById('dlG').click()")
    moves_only = lambda t: [l for l in t.splitlines() if not l.startswith(';')]
    if moves_only(g1) != moves_only(open(d.value.path(), encoding='utf-8').read()): fails.append('a design with a picture did not reopen the same')
    pg.click('#advToggle'); pg.wait_for_timeout(600)
    pick(pg, 'TULIP'); pg.wait_for_timeout(900)
    # teachers: a rim steeper than 60 degrees is refused
    pg.click('#advToggle'); pg.wait_for_timeout(600)
    setn('wave_n', 8); setn('wave_d', 30); pg.wait_for_timeout(2500)
    if 'Not printable' not in pg.inner_text('#status') or not pg.is_disabled('#dlG'): fails.append('steep rim was not refused in advanced settings')
    # robot arm printer (Dec 2026): teacher-only, its own settings, plastic files for robot_print.py
    if pg.evaluate("() => !!document.querySelector('#printer button[data-v=ARM]').offsetParent"): pg.click('#advToggle'); pg.wait_for_timeout(600)
    if pg.evaluate("() => !!document.querySelector('#printer button[data-v=ARM]').offsetParent"): fails.append('arm printer choice shown to students')
    pg.click('#advToggle'); pg.wait_for_timeout(600)                       # teacher on
    arm = lambda: pg.evaluate("() => { document.getElementById('printerBox').open = true; document.querySelector('#printer button[data-v=ARM]').click(); }")
    arm(); pg.wait_for_timeout(1500)
    pick(pg, 'ESPRESSO'); pg.wait_for_timeout(2000)
    if (pg.input_value('#in_LayerH'), pg.input_value('#in_LineW')) != ('0.5', '1.1'): fails.append('arm settings not swapped in: %s / %s' % (pg.input_value('#in_LayerH'), pg.input_value('#in_LineW')))
    if pg.evaluate("() => !!document.querySelector('[data-num=Mix]').offsetParent"): fails.append('clay mix shown for the arm')
    if 'on the robot arm' not in pg.inner_text('#status').split('\n')[0] or ' g' not in pg.inner_text('#status'): fails.append('arm status bar: ' + pg.inner_text('#status')[:80])
    pg.evaluate("() => document.querySelector('#material button[data-v=PETG]').click()"); pg.wait_for_timeout(1500)
    with pg.expect_download() as d: pg.evaluate("() => document.getElementById('dlG').click()")
    aname, apath = d.value.suggested_filename, d.value.path(); ga = open(apath, encoding='utf-8').read()
    if not aname.endswith('_arm.gcode'): fails.append('arm file name: ' + aname)
    if 'UFACTORY Lite 6' not in ga[:400] or 'PETG at 240' not in ga[:600]: fails.append('arm file header: ' + ga[:200])
    if 'M163' in ga or 'G28' in ga: fails.append('arm file has clay printer commands')
    if '; arm settings: nozzle=1.0 head=rapido material=PETG temp=240 fan=0.3 tilt=none' not in ga[:800]: fails.append('arm file has no settings line for the panel')
    if '; CSD ' not in ga: fails.append('arm file has no design inside')
    pick(pg, 'TULIP'); pg.wait_for_timeout(2500)
    if 'cooling duct' not in pg.inner_text('#status'): fails.append('no nozzle-tip note on the arm tulip')
    pg.evaluate("() => document.querySelector('#printer button[data-v=CLAY]').click()"); pg.wait_for_timeout(1500)
    with pg.expect_file_chooser() as fc: pg.evaluate("() => document.getElementById('openGcode').click()")
    fc.value.set_files(apath); pg.wait_for_timeout(1500)
    if 'robot arm file' not in pg.inner_text('#gvStats'): fails.append('check a print file did not recognise the arm file')
    pg.click('#gvOpen'); pg.wait_for_timeout(2000)
    if 'Robot arm' not in pg.inner_text('#printerName') or pg.evaluate("() => document.querySelector('.chip[aria-pressed=true]').dataset.preset") != 'ESPRESSO':
        fails.append('opening the arm file did not bring back the espresso cup on the arm')
    setn('Speed', 25); pg.wait_for_timeout(800)
    pg.reload(); pg.wait_for_timeout(2500)
    pg.click('#advToggle'); pg.wait_for_timeout(600); arm(); pg.wait_for_timeout(2000)
    kept = (pg.input_value('#in_Speed'), pg.input_value('#in_LayerH'), pg.evaluate("() => document.querySelector('#material button[aria-pressed=true]').dataset.v"))
    if kept != ('25', '0.5', 'PETG'): fails.append('arm settings not kept over a reload: %s' % (kept,))
    pg.click('#advToggle'); pg.wait_for_timeout(1500)                      # advanced off: back to the clay printer
    if 'Clay printer' not in pg.inner_text('#printerName') or pg.input_value('#in_LayerH') != '1': fails.append('advanced settings off did not go back to the clay printer')
    if 'on the robot arm' in pg.inner_text('#status'): fails.append('student status still says robot arm')
    b.close()
for f in fails: print('FAIL', f)
for e in errs: print('PAGE ERROR', e)
print('ui smoke:', 'ok' if not fails and not errs else 'FAILED')
sys.exit(1 if fails or errs else 0)
