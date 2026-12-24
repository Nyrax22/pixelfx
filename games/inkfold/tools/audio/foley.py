"""The second half of the sound effects: real recordings (rec/, CC0) with synthesised air, grit and ring around them.
Ground under the feet, blocks being set and broken, work, leather and paper of the journal, blows, and small voices of the land.
A phone's speaker carries little below 400 Hz, so every thump gets something on top that a phone can say as well."""
import numpy as np
from scipy import signal
from engine import SR
from kit import R, T, N, fx, filt, ad, bell, swish, rustle, tone, modes, verb, drive, gm, wood, grains, creak, rec, blend, mix, pitch, throat, swell, slow

V5 = (1., .94, 1.06, .97, 1.03)
def crumbs(n, d, lo, hi, p=1.3): return mix(*grains(n, d, lo, hi, .6, p))  # noqa: E302
def air(d, lo, hi, pk=.35, a=1.2, b=1.8): return filt(N(d), lo, hi, 1) * bell(d, pk, a, b)  # noqa: E302
def snap(d, lo, hi, k): return filt(N(d), lo, hi) * ad(d, .0004, k)  # noqa: E302


# ---- the ground under the feet: heard all the time, so quiet, and never twice the same ----
@fx('st_grass', -18, 5)
def _(i): v = V5[i]; return blend((rec(f'footstep_grass_00{i}', v), 0), (air(.11, 1900 * v, 6400, .4), -4, .004), (rustle(.1, 1700, 2200, 6800, bell(.1, .45)), -8, .01))


@fx('st_leaf', -18, 5)   # last year's leaves
def _(i): v = V5[i]; return blend((rustle(.15, 1500, 1200 * v, 6000, bell(.15, .3)), 0), (rec(f'footstep_grass_00{i}', v * .95), -2), *([(modes(.03, (2150, 3700), (.005, .0035)), -9, .05)] if i in (1, 4) else []))


@fx('st_dirt', -18, 5)
def _(i): v = V5[i]; return blend((rec(f'footstep0{(1, 3, 4, 7, 8)[i]}', v), 0), (crumbs(12, .09, 1200, 5200), -7, .004), (air(.07, 900, 3600, .25), -7))


@fx('st_stone', -18, 5)   # a heel on flagstones
def _(i): v = V5[i]; return blend((rec(f'footstep_concrete_00{i}', v), 0), (modes(.035, (1250 * v, 2180 * v, 3300 * v), (.009, .006, .004)), -6), (air(.06, 2400, 6200, .3), -14, .012))


@fx('st_wood', -18, 5)   # hollow boards
def _(i): v = V5[i]; return blend((rec(f'footstep_wood_00{i}', v), -1), (rec(f'impactWood_light_00{i}', .8 * v), 0), (modes(.05, (520 * v, 1080 * v, 1760 * v), (.012, .008, .005)), -4), (snap(.02, 900, 3400, .005), -9))


@fx('st_sand', -20, 4)
def _(i): v = V5[i]; return blend((air(.17, 700 * v, 4200, .3, 1., 1.5), 0), (rec(f'footstep_carpet_00{i}', v), -5), (crumbs(16, .13, 2200, 7000), -12, .02))


@fx('st_snow', -17, 5)   # it creaks as it packs
def _(i): v = V5[i]; d = .16; p = np.cumsum(62 * v * (1 + .5 * T(d) / d)) / SR; return blend((rec(f'footstep_snow_00{i}', v), 0), (filt(N(d), 900, 3600, 1) * bell(d, .4, 1., 1.3) * (.35 + .65 * (1 - p % 1)), -2), (crumbs(18, .13, 1500, 5200), -9))


@fx('st_soft', -20, 4)   # carpets, hay, moss
def _(i): v = V5[i]; return blend((rec(f'footstep_carpet_00{i}', v), 0), (rec('foley-fabric-touch', 1.25 * v, 500), -5), (air(.08, 700, 2600, .3), -12))


@fx('st_wet', -17, 4)   # through the shallows
def _(i): v = V5[i]; return blend((filt(N(.17), 500 * v, 4200) * ad(.17, .01, .045), 0), *[(tone(.07, R.uniform(420, 760), R.uniform(900, 1500), .02, end=.055), -8 - 3 * k, .02 + .035 * k) for k in range(3)], (air(.2, 2600, 7000, .3), -10, .02))


@fx('st_metal', -20, 3)
def _(i): v = V5[i]; return blend((rec(f'footstep_concrete_00{i}', v), 0), (rec(f'impactPlate_light_00{i}', 1.1 * v, 500), -4))


@fx('land', -10, 2)
def _(i): v = V5[i]; return blend((rec(f'impactSoft_medium_00{i}', 1.15 * v), 0), (rec('footstep05', .9 * v), -1), (rec('cloth2', 1.2, 400), -9, .01), (air(.09, 800, 3400, .2), -8))


@fx('jump', -11, 3)
def _(i): v = V5[i]; return blend((rec('cloth4', 1.35 * v, 350), 0), (swish(.17, 600 * v, 2100 * v, .7, bell(.17, .4)), 1), (tone(.12, 260 * v, 520 * v, .045, end=.1, shape='tri'), -8))


@fx('dodge', -8, 2)
def _(i): v = V5[i]; return blend((swish(.25, 480 * v, 1700 * v, .8, bell(.25, .32)), 0), (rec('cloth4', 1.1 * v, 250), -1, .02), (rec('handleSmallLeather', 1.1), -11, .06), (air(.18, 1500, 5200, .4), -9, .05))


# ---- blocks: set down (lay_) and broken out again (brk_), by what they are made of ----
@fx('lay_wood', -5, 3)
def _(i): v = V5[i]; return blend((rec(f'impactPlank_medium_00{(0, 2, 4)[i]}', 1.08 * v), 0), (rec(f'impactWood_medium_00{i}', 1.12 * v), -1), (wood(1.05 * v, .14, 1.), -5), (snap(.02, 1200, 4600, .004), -12))


@fx('lay_stone', -5, 3)
def _(i): v = V5[i]; return blend((rec(f'impactGeneric_light_00{i + 1}', .92 * v), 0), (modes(.06, (960 * v, 1690 * v, 2580 * v, 3900 * v), (.014, .01, .007, .004)), -2), (rec(f'impactSoft_medium_00{i}', 1.2), -3), (crumbs(9, .1, 1700, 5600), -11, .015))


@fx('lay_brick', -6, 3)
def _(i): v = V5[i]; return blend((modes(.08, (1310 * v, 2290 * v, 3420 * v), (.018, .012, .008)), 0), (rec(f'impactGeneric_light_00{i + 2}', 1.1 * v), 0), (air(.09, 1600, 5000, .2), -9, .02))


@fx('lay_tile', -7, 3)
def _(i): v = V5[i]; return blend((rec(f'impactPlate_light_00{i}', 1.25 * v, 350), -1), (modes(.12, (1960 * v, 3120 * v, 4560 * v), (.028, .018, .01)), 0), (rec('impactGeneric_light_000', 1.1), -4))


@fx('lay_dirt', -6, 3)
def _(i): v = V5[i]; return blend((rec(f'impactSoft_medium_00{i}', 1.1 * v), 0), (rec(f'footstep_snow_00{i}', .72 * v), 0), (filt(N(.13), 300, 2600) * bell(.13, .22, .8, 1.5), -2), (crumbs(13, .18, 800, 4200), -8, .03))


@fx('lay_sand', -8, 2)
def _(i): v = V5[i]; return blend((air(.26, 800 * v, 4800, .2, .8, 1.6), 0), (rec(f'impactSoft_medium_00{i}', 1.2), -2), (crumbs(26, .24, 2000, 7200), -10, .03))


@fx('lay_snow', -6, 2)
def _(i): v = V5[i]; return blend((rec(f'footstep_snow_00{i}', .85 * v), 0), (rec(f'footstep_snow_00{i + 2}', .95), -4, .07), (air(.2, 900, 3800, .3), -4))


@fx('lay_leaf', -8, 3)
def _(i): v = V5[i]; return blend((rustle(.24, 1500, 1500 * v, 6400, bell(.24, .3)), 0), (rec(f'footstep_grass_00{i}', .9), -4), (air(.2, 1300, 4600, .35), -5))


@fx('lay_cloth', -7, 3)
def _(i): v = V5[i]; return blend((rec(('cloth1', 'cloth2', 'cloth4')[i], 1.15 * v, 180), 0), (rec('foley-fabric-touch', 1.1 * v, 250), 0, .03), (rec(f'impactSoft_medium_00{i}', 1.3), -7, .04))


@fx('lay_glass', -9, 3)
def _(i): v = V5[i]; return blend((rec(f'impactGlass_light_00{i}', 1.05 * v), 0), (rec('foley-glass-touch', 1.18 * v, d=.2), -9), (rec('impact-light-hard', 1.1), -5))


@fx('lay_metal', -8, 3)
def _(i): v = V5[i]; return blend((rec(f'impactPlate_medium_00{i}', 1.12 * v, 160), 0), (rec(f'impactMetal_medium_00{i}', v), -4), (rec(f'impactSoft_medium_00{i}', 1.2), -5))


@fx('brk_wood', -3, 3)
def _(i): v = V5[i]; return blend((rec(f'impactPlank_medium_00{i + 1}', .95 * v), 0), (snap(.05, 700, 5200, .012), -3), *[(rec(f'impactWood_light_00{k}', R.uniform(.9, 1.5)), -6 - 1.5 * k, .045 + .045 * k + R.random() * .02) for k in range(4)], (crumbs(14, .22, 1400, 5600), -10, .02))


@fx('brk_stone', -3, 3)
def _(i): v = V5[i]; return blend((rec(f'impactMining_00{i}', 1.15 * v), -1), (snap(.05, 800, 5000, .011), -2), *[(rec(f'impactGeneric_light_00{k}', R.uniform(.8, 1.35)), -5 - 1.5 * k, .05 + .05 * k + R.random() * .03) for k in range(4)], (crumbs(18, .3, 1300, 5200), -9, .02))


@fx('brk_dirt', -4, 3)
def _(i): v = V5[i]; return blend((filt(N(.2), 280 * v, 2500 * v) * bell(.2, .2, .7, 1.6), 0), (rec(f'footstep_snow_00{i}', .66), -1), (rec(f'impactSoft_medium_00{i}', 1.), -2), (crumbs(20, .28, 700, 4200), -7, .04))


@fx('brk_glass', -4, 2)
def _(i): v = V5[i]; return verb(blend((rec(f'impactGlass_heavy_00{i}', 1.1), -2), (rec(f'impactGlass_medium_00{i}', 1.15 * v), -1), *[(rec(f'impactGlass_light_00{k % 5}', R.uniform(1., 2.1)), -5 - 1.2 * k, .02 + .04 * k + R.random() * .03) for k in range(7)], (rustle(.32, 420, 3600, 9800, ad(.32, .002, .08)), -9)), .08, .5, .15)


@fx('brk_metal', -5, 2)
def _(i): v = V5[i]; return verb(blend((rec(f'impactPlate_heavy_00{i * 2}', 1.15 * v, 140), 0), (rec(f'impactMetal_light_00{i}', .85), -5), (rec(f'impactTin_medium_00{i}', 1.), -3, .06)), .06, .5, .12)


# ---- work ----
@fx('chop', -2, 4)
def _(i): v = V5[i]; return drive(blend((rec('chop', 1.02 * v), 0), (rec(f'impactWood_medium_00{i}', 1.16 * v), 0), (wood(v, .16, 1.1), -5), (snap(.025, 1500, 7000, .0055), -6), (crumbs(7, .13, 1800, 5600), -13, .03)), 1.3)


@fx('mine', -4, 4)   # iron on rock
def _(i): v = V5[i]; return blend((rec(f'impactMining_00{i}', 1.25 * v), -1), (rec(f'impactMetal_light_00{i}', 1.08 * v), -4), (modes(.3, [f * v for f in (1760, 2810, 4230, 6150)], (.05, .06, .035, .02), (.7, 1, .5, .3)), -8), (snap(.03, 1100, 5600, .007), -1), (crumbs(13, .24, 1700, 5400), -11, .03))


@fx('pluck', -9, 3)   # a stem gives
def _(i): v = V5[i]; return blend((modes(.03, (1420 * v, 2550 * v, 3900 * v), (.007, .005, .003)), -1), (rustle(.11, 1500, 1900, 6200, bell(.11, .25)), 0), (tone(.07, 330 * v, 620 * v, .022, end=.05), -5, .012), (rec('foley-paper-touch', 1.3, 900, d=.1), -8))


@fx('timber', -1)   # the trunk gives way ...
def _(i): return blend((rec('creak2', .62), 0), (creak(.8, 18, 70) * bell(.8, .8, .8, 1.), -3, .15), (rec('creak1', .55), -4, .45), (snap(.06, 600, 6000, .012), -1, .02), (snap(.05, 800, 6500, .01), -2, .62), (rec('impactPlank_medium_001', .8), 0, .6), (crumbs(24, .7, 1500, 6000), -11, .3))


@fx('crash', 0)   # ... and lands in its own leaves
def _(i): return drive(blend((rec('impactWood_heavy_002', .85), 0), (rec('impactSoft_heavy_000', 1.), 0), (tone(.4, 112, 40, .1, curve=.03), -3), (rustle(.75, 2000, 1100, 6200, ad(.75, .012, .2)), -4), (snap(.09, 300, 2400, .03), -3), *[(rec(f'impactWood_light_00{k}', R.uniform(.7, 1.1)), -8 - k, .08 + k * .07) for k in range(4)]), 1.3)


@fx('crumble', -1, 3)
def _(i): v = V5[i]; return blend((rec(f'impactMining_00{i + 1}', .95 * v), 0), (rec(f'impactSoft_heavy_00{i}', 1.2), -2), *[(rec(f'impactGeneric_light_00{k % 5}', R.uniform(.62, 1.2)), -3 - 1.1 * k, .04 + .06 * k + R.random() * .04) for k in range(7)], (crumbs(34, .55, 1000, 4600), -8, .03), (filt(N(.5), 140, 900, 1) * ad(.5, .01, .13), -5))


@fx('dig', -4, 3)   # a spade in soft ground
def _(i): v = V5[i]; return blend((rec('drawKnife2', .92 * v, 500, 3600), -7), (filt(N(.17), 260 * v, 2600 * v) * bell(.17, .25, .6, 1.4), 0), (rec(f'footstep_snow_00{i}', .7 * v), -2, .02), (rec(f'impactSoft_medium_00{i}', 1.05), -3, .05), (crumbs(15, .24, 700, 4200), -8, .12))


@fx('craft', -3, 2)   # two taps, a rasp, one last knock
def _(i): v = V5[i]; t = T(.2); saw = filt(N(.2), 800, 4200) * bell(.2, .5, .6, .8) * (.4 + .6 * (.5 + .5 * np.sin(2 * np.pi * 34 * t))); return blend((rec('impactPlank_medium_000', 1.15 * v), 0), (rec('impactPlank_medium_002', 1.22 * v), -1, .15), (saw, -6, .27), (rec('impactWood_medium_003', 1.2 * v), 0, .47), (rec('impactMetal_light_002', 1.1), -11, .47), (rec('impactWood_light_002', 1.3), -7, .56))


@fx('place', -3, 3)
def _(i): v = V5[i]; return blend((rec(f'impactPlank_medium_00{(0, 3, 4)[i]}', v), 0), (rec(f'impactWood_medium_00{i + 1}', v), 0), (wood(1. * v, .17, 1.2), -2), (snap(.025, 900, 4200, .005), -8), (rec('impactWood_light_001', 1.2), -7, .09))


@fx('stampit', -2)   # the big seal comes down
def _(i): return verb(blend((rec('impactWood_heavy_003', 1.25), 0), (rec('impact-medium-soft', 1.), 0), (rec('mechanical-latch-heavy', .9), -8), (rec('foley-paper-touch', .9, 300), -5, .03), (snap(.03, 900, 4200, .007), -8)), .07, .5, .12)


@fx('crate', -3, 2)
def _(i): v = V5[i]; return blend((rec(f'impactPlank_medium_00{i * 2}', .92 * v), 0), (rec(f'impactWood_heavy_00{i + 3}', 1.2), -2), (snap(.05, 600, 5000, .013), -3), *[(rec(f'impactWood_light_00{k}', R.uniform(.8, 1.35)), -5 - 1.4 * k, .05 + .05 * k + R.random() * .02) for k in range(5)], (crumbs(18, .3, 1300, 5400), -10, .03))


@fx('drag', -8)
def _(i): return blend((rec('foley-wood-slide', .9), 0), (filt(N(.42), 140, 900) * bell(.42, .35, .6, 1.), -4), (creak(.35, 30, 52), -10, .06))


@fx('anvil', -1)
def _(i):
    hit = lambda v, g, t: ((rec('impactMetal_light_003', .78 * v), g, t), (modes(.7, [f * v for f in (830, 1976, 2890, 4130, 5400)], (.24, .2, .14, .09, .05), (.6, 1, .7, .45, .25)), g - 1, t), (rec('impactMetal_heavy_003', 1.05 * v), g - 2, t))  # noqa: E731
    return verb(blend(*hit(1., 0, 0), *hit(1.03, -4, .24)), .14, 1.1, .4)


@fx('chest', -3)   # latch, hinge, lid
def _(i): return verb(blend((rec('metalLatch', .85), -2), (rec('creak2', 1.15), -2, .09), (rec('impactWood_medium_002', .92), 0, .62), (rec('props-box-open', 1.1), -6, .1), (rec('shimmer-medium-soft', 1.), -9, .5)), .1, .8, .3)


@fx('door', -7, 2)   # opens
def _(i): return blend((rec('mechanical-latch-light', 1.), -3), (rec('doorOpen_1', 1.15), 0, .05), (rec('creak1', (1.1, .95)[i]), -8, .1))


@fx('doorx', -7, 2)   # and falls to
def _(i): return blend((rec(('doorClose_1', 'doorClose_4')[i], 1.08), 0), (rec('mechanical-latch-heavy', 1.1), -7, .2))


@fx('gate', -2)
def _(i): return verb(blend((rec('creak2', .72), -1), (rec('mechanical-ratchet-heavy', .85), -4), (filt(N(.7), 90, 700) * bell(.7, .5, .5, 1), -5), (rec('impactWood_heavy_004', .85), 0, .78), (rec('impactPlate_medium_003', .85, 140), -7, .8)), .12, 1., .3)


# ---- the journal: wood, leather, brass and paper ----
@fx('ui', -10, 2)   # a wooden plate is pressed
def _(i): v = V5[i]; return blend((rec(f'impactWood_light_00{i * 2}', 1.5 * v), 0), (rec('foley-wood-touch', 1.75 * v), -5), (rec('foley-paper-touch', 1.4, 1500, d=.07), -12), (modes(.04, (2650, 4180), (.01, .006)), -19))


@fx('uiMove', -15, 3)   # a finger on a slip of paper
def _(i): v = V5[i]; return blend((rec('foley-card-touch', 1.05 * v), 0), (rec('foley-paper-touch', 1.35 * v, 900, d=.09), -3), (rec('impactWood_light_001', 1.9 * v), -9))


@fx('uiBack', -11, 2)
def _(i): v = V5[i]; return blend((rec(f'impactWood_light_00{3 - i * 2}', 1.12 * v), 0), (rec('handleSmallLeather', 1.15, 200), -5))


@fx('uiTab', -12, 2)   # a leather tab
def _(i): v = V5[i]; return blend((rec('handleSmallLeather2', 1.05 * v, 200, 6000), 0), (rec('foley-paper-slide', 1.3, 900, 6500, d=.2), -7, .03), (rec('impactWood_light_004', 1.35), -7, .01))


@fx('deny', -11)
def _(i): return blend((rec('impactWood_medium_000', .95), 0), (modes(.07, (430, 905, 1390), (.02, .012, .007)), 1), (rec('impactWood_medium_000', .82), -1, .11), (modes(.08, (365, 770, 1180), (.024, .014, .008)), 0, .11))


@fx('tick', -13)
def _(i): return blend((rec('mechanical-switch-light', 1.1), 0), (modes(.05, (1900, 3100), (.01, .007)), -5))


@fx('page', -11, 4)
def _(i): return blend((rec(('bookFlip1', 'bookFlip2', 'bookFlip3', 'props-page-turn')[i], (1.1, 1., .95, 1.15)[i], 250), 0), (air(.2, 1400, 5200, .4), -13))


@fx('pageTurn', -4)
def _(i): return blend((rec('props-page-turn', .95), 0), (rec('bookFlip1', .92), -3, .12), (rec('bookPlace1', 1.), -5, .62), (swish(.5, 600, 1900, .8, bell(.5, .5)), -10))


@fx('book', -6)   # the journal is laid open
def _(i): return blend((rec('bookOpen', 1.), 0), (rec('handleSmallLeather', .95), -5), (rec('props-page-turn', 1.2, 400), -4, .07), (rec('bookPlace3', 1.), -4, .36))


@fx('bookx', -8)   # and shut
def _(i): return blend((rec('bookClose', 1.), 0), (rec('foley-paper-touch', 1.1, 400), -7), (rec('bookPlace2', 1.05), -4, .02))


@fx('equip', -6, 3)   # a coat: straps and buckle
def _(i): v = V5[i]; return blend((rec(('clothBelt2', 'clothBelt', 'cloth4')[i], 1.08 * v, 200, 7500), 0), (rec('beltHandle2', 1., 900, 8000), -7, .14), (rec('metalLatch', 1.1, 800, 8000), -7, .3))


@fx('eq_w', -6, 2)   # a weapon
def _(i): return blend((rec(('drawKnife1', 'drawKnife2')[i], (.88, 1.)[i], 300, 8500), 0), (rec('impactMetal_light_001', 1.05), -8, .16), (rec('handleSmallLeather', 1.), -6, .02))


@fx('eq_c', -8)   # something small on a chain
def _(i): return blend((rec('chips-handle-3', 1., 1200, 6500), -4), (rec('chips-handle-6', .95, 1200, 6500), -5, .05), (modes(.2, (2637, 3951, 5280), (.05, .06, .03)), -5, .2), (rec('metalLatch', 1.3, 900, 8000), -4, .2))


@fx('buy', -5)
def _(i): return blend((rec('handleCoins', .95, 600, 7000), 0), (rec('handleCoins2', .95), -2, .22), (rec('dropLeather', 1.1), -4, .3))


@fx('coin', -9, 4)
def _(i): v = (1., 1.06, .95, 1.1)[i]; return blend((modes(.26, [f * v for f in (2637, 3951, 5280, 7900)], (.05, .065, .035, .02), (.6, 1, .45, .25)), 0), (rec(f'chips-collide-{i + 1}', .85 * v, 1200, 9000), -2), (rec('handleCoins2', 1.1 * v, 900, 9000, d=.12), -7, .02))


@fx('drop', -9, 2)   # something leaves the bag
def _(i): return blend((rec('dropLeather', (1.1, 1.)[i]), 0), (rec('cloth2', 1.15, 250), -5), (rec('foley-fabric-touch', 1.2, 300), -6, .05))


@fx('stow', -9, 2)   # and something goes into a chest
def _(i): return blend((rec('cloth3', (1.25, 1.1)[i], 150), 0), (rec('foley-fabric-slide', 1.3, 300, d=.25), -3), (rec('impactWood_light_002', (1., .92)[i]), -3, .13))


@fx('scribble', -10, 3)
def _(i): return rec(('writing-pen-write', 'writing-pencil-write', 'writing-scribble')[i], 1.15, 350, 7000, at=(.1, .15, .1)[i], d=.5)


@fx('deal', -9, 4)   # a card slides over the table
def _(i): return blend((rec(('card-slide-1', 'card-slide-6', 'card-slide-5', 'card-slide-4')[i], 1.), 0), (rec(f'card-place-{(1, 3, 1, 2)[i]}', 1.05), -4, .05))


@fx('fan', -7)   # three verses are fanned out
def _(i): return verb(blend((rec('card-fan-1', 1.), 0), (rec('shimmer-short-soft', 1.), -9, .4), (rec('bookPlace1', 1.), -6)), .08, .7, .25)


@fx('vr0', -9)
def _(i): return verb(blend((gm(8, [(0, .5, 74, 74)], .8), 0), (rec('foley-card-touch', 1.), -6)), .16, 1., .3)


@fx('vr1', -7)
def _(i): return verb(blend((gm(8, [(0, .4, 78, 80), (.08, .7, 83, 86)], 1.1), 0), (rec('shimmer-short-bright', 1.), -7)), .2, 1.2, .4)


@fx('vr2', -4)
def _(i): return verb(blend((gm(46, [(k * .045, .9, p, 80) for k, p in enumerate((62, 66, 69, 74, 78, 81, 86))], 1.6), 0), (gm(8, [(.3, .9, 86, 92), (.36, .9, 90, 88)], 1.6), -3), (rec('shimmer-long-sparkle', 1.), -8, .1)), .24, 1.6, .6)


@fx('pick', -4)   # the chosen one is pressed into the book
def _(i): return verb(blend((rec('bookPlace2', .95), 0), (rec('card-place-1', .95), -3), (gm(46, [(k * .03, 1., p, 82) for k, p in enumerate((57, 62, 69, 74))], 1.4), -1, .05), (rec('shimmer-medium-bright', 1.), -9, .08)), .18, 1.3, .5)


# ---- blows ----
@fx('hit', -2, 4)
def _(i): v = V5[i]; return drive(blend((rec(f'impactPunch_medium_00{i}', 1.12 * v), 0), (rec('impact-medium-hard', 1.05 * v), -2), (snap(.03, 900, 5200, .007), -5), (tone(.1, 340 * v, 150 * v, .028, shape='tri', curve=.02), -6), (rec('foley-fabric-touch', 1.4 * v, 600, d=.08), -9)), 1.5)


@fx('hitBig', 1, 3)
def _(i): v = V5[i]; return drive(blend((rec(f'impactPunch_heavy_00{i}', v), 0), (rec('impact-heavy-hard', 1.05 * v), 0), (tone(.36, 126 * v, 40, .1, curve=.04), -2), (snap(.05, 600, 5400, .012), -4), (rec(f'impactPlank_medium_00{i}', .85), -6), (crumbs(10, .2, 900, 4200), -13, .03)), 1.7)


@fx('clank', -4, 3)
def _(i): v = V5[i]; return verb(blend((rec(f'impactMetal_light_00{i}', v), 0), (rec(f'impactPlate_light_00{i}', 1.1 * v, 400), -2), (modes(.3, [f * v for f in (612, 1433, 2190, 3107, 4260)], (.07, .09, .06, .04, .03), (.6, 1, .8, .5, .3)), -5)), .08, .6, .2)


@fx('ice', -4, 2)
def _(i): v = V5[i]; return verb(blend((rec(f'impactGlass_light_00{i + 1}', 1.35 * v), 0), (rec(f'impactGlass_medium_00{i}', 1.3), -3), (modes(.35, (2093 * v, 3136 * v, 4410 * v, 5870 * v), (.1, .08, .06, .04)), -7), (rustle(.24, 420, 3400, 9000, ad(.24, .002, .06)), -8)), .14, .9, .3)


@fx('shatter', -2, 2)
def _(i): v = V5[i]; return verb(blend((rec(f'impactGlass_heavy_00{i + 1}', 1.), 0), (rec(f'impactGlass_medium_00{i + 2}', 1.05 * v), 0), *[(rec(f'impactGlass_light_00{k % 5}', R.uniform(.9, 2.)), -4 - k, .03 + .045 * k + R.random() * .03) for k in range(9)], (rustle(.45, 420, 3200, 9500, ad(.45, .002, .11)), -9)), .1, .7, .25)


@fx('shoot', -5, 3)   # a crossbow: latch, string, bolt
def _(i): v = V5[i]; return blend((rec('mechanical-latch-heavy', 1.25 * v), 0), (modes(.16, (196 * v, 392 * v, 590 * v, 1180 * v), (.045, .03, .02, .01)), -3), (swish(.2, 3400, 900, .6, bell(.2, .15)), -3, .012), (snap(.02, 1500, 6500, .004), -7))


@fx('hurt', -1, 2)
def _(i): v = V5[i]; return drive(blend((rec(f'impactPunch_heavy_00{i + 3}', 1.12 * v), 0), (rec('impact-medium-hard', .88 * v), -2), (rec('clothBelt2', 1.1, 400, 6500, d=.2), -9, .02), (tone(.18, 300 * v, 130, .06, shape='tri', curve=.05), -7), (rec('impactPlate_light_002', 1.05, 500), -10)), 1.5)


@fx('bite', -4, 3)   # jaws meet
def _(i): v = V5[i]; return blend((rec('impact-light-hard', .95 * v), 0), (modes(.04, (980 * v, 1720 * v, 2650 * v), (.011, .008, .005)), -3, .004), (rec(f'impactWood_light_00{i}', .85 * v), -2), (filt(N(.12), 350, 1700, 1) * bell(.12, .3), -8, .02), (tone(.12, 150 * v, 96 * v, .04, shape='saw'), -12))


@fx('claw', -4, 3)
def _(i): v = V5[i]; return blend((swish(.2, 900 * v, 3800 * v, .55, bell(.2, .45), mid=4600 * v), 0), *[(rustle(.06, 2600, 1500, 6000, bell(.06, .4)), -5 - k, .055 + k * .024) for k in range(3)], (rec('foley-fabric-slide', 1.6 * v, 700, d=.16), -7, .05))


@fx('die', -4, 3)   # the body falls, and comes apart into ink
def _(i): v = V5[i]; return blend((rec(f'impactSoft_medium_00{i}', .92 * v), 0), (rec(('cloth1', 'cloth2', 'cloth3')[i], .9, 200), -3, .03), (filt(N(.2), 250, 1700) * ad(.2, .02, .05), -5, .08), *[(tone(.09, R.uniform(230, 420) * v, R.uniform(120, 190), .03, a=.004, curve=.03), -8 - 2 * k, .13 + .05 * k) for k in range(3)], (swish(.45, 1300, 260, .9, bell(.45, .25)), -7, .1))


@fx('dieBig', 0)
def _(i): return verb(drive(blend((rec('impactSoft_heavy_001', .9), 0), (rec('impact-deep-firm', .95), 0), (rec('impactPunch_heavy_002', .7), -2), (swish(1.1, 1300, 170, .9, bell(1.1, .2)), -5, .1), (filt(N(.7), 180, 1400) * ad(.7, .02, .2), -6, .06), (crumbs(22, .6, 700, 3600), -11, .06)), 1.4), .14, 1.2, .5)


@fx('slam', 0, 2)
def _(i): v = V5[i]; return verb(drive(blend((rec(f'impactSoft_heavy_00{i + 2}', 1.05 * v), 0), (rec('impact-heavy-hard', .8 * v), 0), (tone(.45, 124 * v, 40, .11, curve=.035), -2), (filt(N(.26), 160, 1500) * ad(.26, .001, .055), -3), (crumbs(24, .45, 800, 4400), -9, .03)), 1.5), .08, .7, .25)


@fx('stomp', -2, 3)   # something heavy walks
def _(i): v = V5[i]; return drive(blend((rec(f'impactSoft_heavy_00{i}', 1.1 * v), 0), (rec(f'impactGeneric_light_00{i}', .6), -4), (filt(N(.16), 150, 1100) * ad(.16, .001, .035), -4), (crumbs(12, .24, 700, 3400), -10, .02)), 1.3)


# ---- small voices of the land: an insect can be found by ear ----
@fx('i_cicada', -15, 2)   # maem, maem, maem, maem, miiii
def _(i):
    y = []; at = 0; v = (1., 1.07)[i]
    for k in range(5 + i): d = (.27, 1.15)[k == 4 + i]; t = T(d); f = 4350 * v * (1 + .035 * np.sin(np.pi * np.clip(t / d, 0, 1))) * (1 - .1 * np.maximum(0, t / d - .35) * (d > 1)); p = 2 * np.pi * np.cumsum(f) / SR; c = np.abs(np.sin(np.pi * 118 * t)) ** 3; e = np.sin(np.pi * np.clip(t / d, 0, 1)) ** .8 if d < 1 else np.minimum(1, t / .12) * np.minimum(1, (d - t) / .5); y.append(((np.sin(p) + .5 * np.sin(1.47 * p) + filt(N(d)[:len(t)], 3300, 7000, 1) * .9) * (.25 + .75 * c) * e, .5 + .1 * min(k, 5), at)); at += d + .06
    return filt(mix(*y), 1500, 7800, 1)


@fx('i_bell', -13, 3)   # a bell cricket: riiing, riiing
def _(i):
    y = []; v = (1., 1.03, .97)[i]
    for k in range(2 + (i == 1)): d = .62; t = T(d); y.append(((np.sin(2 * np.pi * 4180 * v * t) + .22 * np.sin(2 * np.pi * 8360 * v * t)) * (.5 - .5 * np.cos(2 * np.pi * 27 * t)) ** 1.4 * bell(d, .55, 1.1, 1.3), 1 - .12 * k, k * .74))
    return verb(mix(*y), .1, .9, .2)


@fx('i_hopper', -17, 3)   # a grasshopper's legs
def _(i):
    n = 9 + 3 * i; return mix(*[(filt(N(.034), 4600, 9500) * bell(.034, .6, 1., .8), .5 + .5 * np.sin(np.pi * (k + 1) / (n + 1)), k * .062) for k in range(n)])


@fx('i_wing', -16, 2)   # a dragonfly turns, all dry wings
def _(i): d = (.34, .46)[i]; t = T(d); return filt(N(d), 900, 5200, 1) * bell(d, .4) * (.5 + .5 * np.sin(2 * np.pi * 46 * t)) ** 2


@fx('i_beetle', -14, 2)   # a heavy beetle takes off
def _(i): d = (.7, .9)[i]; t = T(d); f = (94, 82)[i] * (1 + .3 * np.minimum(1, t / .25)); s = signal.sawtooth(2 * np.pi * np.cumsum(f) / SR, .35); return filt(s, 480, 3600, 1) * bell(d, .3, 1., 1.6) * (.8 + .2 * np.sin(2 * np.pi * 17 * t))


def whistle(d, pts, wob=0., k=.12):
    f = pitch(d, pts, .003) * 2 ** (wob / 12 * np.sin(2 * np.pi * 27 * T(d))); p = 2 * np.pi * np.cumsum(f) / SR; return (np.sin(p) + k * np.sin(2 * p)) * swell(d, .16, .45)


@fx('n_bird', -16, 6)
def _(i):
    v = 1.
    if i == 0: y = [(whistle(.07, [(0, 4700), (1, 3950)]), 1, k * .19) for k in range(3)] + [(whistle(.08, [(0, 3450), (1, 3350)]), .8, k * .19 + .085) for k in range(3)]   # a tit, seesawing
    elif i == 1: y = [(whistle(.045, [(0, 3100 + 70 * k), (1, 4100 + 60 * k)]), 1 - k / 16, k * .058) for k in range(10)]   # a trill
    elif i == 2: y = [(whistle(.2, [(0, 2450), (.5, 2900), (1, 2750)]), 1, 0), (whistle(.28, [(0, 2950), (.4, 2500), (1, 2250)]), .9, .25)]   # a pipe in two notes
    elif i == 3: y = [(whistle(.13, [(0, 3000), (.4, 3900), (1, 3100)], .5), 1, 0), (whistle(.11, [(0, 3500), (1, 4300)]), .8, .17), (whistle(.24, [(0, 4200), (.3, 3300), (1, 2900)], .8), .9, .31)]   # a warbler
    elif i == 4: y = [(whistle(.17, [(0, 660), (1, 648)], 0, .06), 1, 0), (whistle(.27, [(0, 540), (1, 522)], 0, .06), .95, .32), (whistle(.17, [(0, 660), (1, 648)], 0, .06), .8, 1.12), (whistle(.27, [(0, 540), (1, 522)], 0, .06), .75, 1.44)]   # a cuckoo far off
    else: y = [(whistle(.05, [(0, 5200), (1, 4500)]), 1 - .1 * k, k * .1) for k in range(4)]   # sparrows
    return verb(mix(*y) * v, .3, 1.7, .5)


@fx('n_peck', -14, 2)   # a woodpecker at a hollow branch
def _(i): n = (13, 9)[i]; return verb(blend(*[(rec(f'impactWood_light_00{k % 3}', 1.55 + .05 * (k % 2)), -8 * k / n - (3 if k == 0 else 0), k * .058) for k in range(n)]), .3, 1.6, .4)


@fx('n_gull', -14, 2)
def _(i):
    y = []
    for k, (at, d, v) in enumerate(((0, .34, 1.), (.4, .3, .96), (.74, .26, .92)) if i else ((0, .55, 1.),)): f = pitch(d, [(0, 820 * v), (.2, 1420 * v), (.6, 1230 * v), (1, 860 * v)], .012); y.append((throat(d, f, ((1500, 600, 1), (2700, 800, .7), (4200, 1000, .25)), .12, (24, .18), 4200, .2) * swell(d, .15, .4), 1 - .12 * k, at))
    return verb(mix(*y), .25, 1.6, .5)


@fx('n_twig', -13, 3)   # something moved, over there
def _(i): v = V5[i]; return verb(blend((modes(.04, (1250 * v, 2300 * v, 3600 * v), (.009, .006, .004)), 0), (snap(.02, 1200, 6000, .004), -3), (rustle(.3, 700, 1400, 5200, bell(.3, .3)), -7, .05)), .16, 1., .25)


@fx('n_leaves', -14, 2)   # a breath of wind goes through the crowns
def _(i): d = (2.2, 2.8)[i]; return blend((air(d, 1100, 4800, .45, 1.5, 1.7), 0), (rustle(d, 900, 1500, 5600, bell(d, .5, 1.6, 1.8)), -5), (air(d, 300, 900, .4, 1.4, 1.6), -8))


@fx('n_drip', -15, 3)
def _(i): v = V5[i]; return verb(blend((tone(.09, 640 * v, 1380 * v, .018, end=.05), 0), (tone(.05, 1100 * v, 1900 * v, .01, end=.03), -9, .06)), .4, 2.2, .7)


@fx('snap', -5)   # the line parts
def _(i): return blend((modes(.12, (420, 1260, 2540), (.03, .014, .008)), 0), (snap(.02, 1800, 8000, .004), -2), (swish(.24, 3600, 900, .5, bell(.24, .12)), -4, .01))


@fx('arrow', -6, 2)   # it sticks
def _(i): v = V5[i]; return blend((rec(f'impactWood_light_00{i}', 1.05 * v), 0), (modes(.16, (118 * v, 236 * v, 354 * v), (.05, .04, .03)) * (1 + .6 * np.sin(2 * np.pi * 31 * T(.16))), -5), (snap(.015, 1500, 6000, .003), -8))


@fx('wing', -10, 3)   # a big bird's wingbeat
def _(i): v = V5[i]; return blend((air(.24, 180 * v, 1300, .35, 1.2, 1.7), 0), (rec('cloth2', .95 * v, 200), -3, .02), (rustle(.16, 600, 1300, 4200, bell(.16, .4)), -9, .03))


@fx('thud', -5, 2)
def _(i): v = V5[i]; return drive(blend((rec(f'impactSoft_heavy_00{i}', 1.25 * v), 0), (rec(f'impactGeneric_light_00{i}', .7 * v), -1), (filt(N(.12), 260, 1500) * ad(.12, .001, .028), -2)), 1.3)


@fx('item', -7)   # it is in the bag
def _(i): return verb(blend((gm(8, [(0, .35, 81, 80), (.085, .6, 86, 88)], .8), 0), (rec('foley-fabric-touch', 1.3, 400), -8), (rec('impactWood_light_001', 1.7), -10)), .12, .8, .2)


@fx('growl', -10)   # an empty stomach
def _(i): d = .85; t = T(d); k = np.arange(0, len(t) + 4400, 2200); w = np.interp(np.arange(len(t)), k, R.random(len(k))); f = 92 + 50 * np.sin(2 * np.pi * 2.1 * t + .6) + 70 * w; s = signal.sawtooth(2 * np.pi * np.cumsum(f) / SR, .2) * (.25 + .75 * w ** 1.5); return (filt(s, 150, 700, 1) + filt(s, 700, 1700, 1) * .9 + filt(N(d), 300, 1300) * w * .3) * bell(d, .4, .8, 1.)


@fx('v_croak', -4, 3)   # a bullfrog: a slack string over a big belly
def _(i):
    d = (.62, .78, .46)[i]; v = (1, .88, 1.14)[i]; f = pitch(d, [(0, 88 * v), (.25, 112 * v), (.8, 103 * v), (1, 80 * v)], .02); return verb(drive(throat(d, f, ((330, 200, 1), (880, 320, 1.1), (1750, 600, .8)), .14, (24, .46), 3200), 1.8) * swell(d, .16, .62), .1, .7, .2)


@fx('v_blub', -9, 3)   # ink that has begun to move
def _(i): v = V5[i]; return blend(*[(tone(.1, a * v, a * v * 2.1, .04, a=.006, end=.08), g, at) for a, g, at in ((290, 0, 0), (390, -2, .1), (250, -1, .17 + .02 * i))], (filt(N(.24), 500, 2600) * bell(.24, .4) * (.5 + .5 * np.sin(2 * np.pi * 21 * T(.24))), -9))
