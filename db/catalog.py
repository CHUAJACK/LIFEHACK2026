# -*- coding: utf-8 -*-
"""Lifeo catalog copy and dial parameters.

This module is plain data. db/seed.py turns it into db/lifeo.db.
Nothing here is read at runtime by the server.
"""

LUME = "#8FE3C4"

COLLECTIONS = [
    dict(
        slug="meridian", name="Meridian", type="dress", movement_class="mechanical",
        tagline="Thin enough to disappear under a cuff.",
        thesis=(
            "A dress watch has one job: give you the time without announcing it. Meridian keeps the "
            "case under 9 mm, drops the date, and leaves the dial to twelve applied batons and a pair "
            "of blued hands. Everything that would have added thickness — a rotor, a date disc, a "
            "second crown — was left out on purpose."
        ),
        design_notes=(
            "Hand-wound caliber L-11, 3.2 mm thick. The guilloché is turned as rings out from the "
            "center, which is why the dial catches light in a band rather than a sheet. The hands are "
            "heat-blued, not painted — the color is the temperature they were held at."
        ),
    ),
    dict(
        slug="sounder", name="Sounder", type="dive", movement_class="mechanical",
        tagline="Made to be read at forty metres in bad light.",
        thesis=(
            "Everything on a Sounder is sized for a gloved hand and poor visibility. The indices are "
            "wide, the bezel turns one way only, and the lume is thick enough to still be working at "
            "the end of a dive. It is a legibility instrument that happens to be waterproof."
        ),
        design_notes=(
            "Sixty-click unidirectional bezel with a luminous pip at zero. Sandwich dial: the indices "
            "are holes cut through the top plate with a luminous plate underneath, so the glow comes "
            "from below the dial instead of from paint sitting on top of it."
        ),
    ),
    dict(
        slug="circuit", name="Circuit", type="chronograph", movement_class="mechanical",
        tagline="Two hands for the time, three for everything else.",
        thesis=(
            "A chronograph is a stopwatch that agreed to also tell the time, and Circuit does not "
            "pretend otherwise. The registers are lacquered in a contrasting color so you can find "
            "the one you need without reading it, and the tachymeter is printed on the bezel rather "
            "than crowded onto the dial."
        ),
        design_notes=(
            "Column-wheel caliber L-31 with a vertical clutch, so the seconds hand starts without the "
            "small jump a lateral clutch gives you. The 30-minute register sits at 3 and the running "
            "seconds at 9 — the arrangement you can read fastest while the hand is moving."
        ),
    ),
    dict(
        slug="waypoint", name="Waypoint", type="gmt", movement_class="mechanical",
        tagline="Two places at once, without arithmetic.",
        thesis=(
            "A second time zone is only useful if you can read it without counting. Waypoint runs a "
            "fourth hand around a 24-hour bezel split into a light half and a dark half, so home time "
            "and whether it is a reasonable hour there arrive in the same glance."
        ),
        design_notes=(
            "The local hour hand jumps in independent one-hour steps, so you reset it on landing "
            "without stopping the movement. The bezel is bidirectional and 24-click: turn it and you "
            "read a third zone off the same hand."
        ),
    ),
    dict(
        slug="bivouac", name="Bivouac", type="field", movement_class="quartz",
        tagline="Quartz, because the point is that it is right.",
        thesis=(
            "A field watch gets checked against a schedule, not handed down. Bivouac runs a "
            "thermocompensated quartz caliber rated to ±10 seconds a year, a 24-hour inner track for "
            "people who work in 24-hour time, and a case you can drop. On the wall it is the one "
            "whose seconds hand steps instead of sweeping."
        ),
        design_notes=(
            "Sandwich dial with a matte top plate that kills reflections. The inner 13–24 track is "
            "printed small and in a second color so it never competes with the outer minute track. "
            "Fixed bars instead of spring bars — the strap does not come off by accident."
        ),
    ),
    dict(
        slug="nocturne", name="Nocturne", type="skeleton", movement_class="mechanical",
        tagline="The dial is the movement.",
        thesis=(
            "Nocturne removes the parts of a dial that were only ever there to cover something up. "
            "What is left is a chapter ring, two hands, and the gear train doing the work in the "
            "middle. It is the only collection where you watch the escapement instead of inferring it."
        ),
        design_notes=(
            "The bridges are cut back to spokes and the barrel is left open, so you can see the "
            "mainspring unwind across a day. Anti-reflective coating on both sides of the crystal — a "
            "skeleton dial has no flat surface to hide a reflection against."
        ),
    ),
]

WATCHES = []


def watch(**kw):
    WATCHES.append(kw)


# ── Meridian ─────────────────────────────────────────────────────────────────
_MER_SPECS = dict(
    caliber="L-11", movement="Hand-wound", beat_rate="21,600 vph",
    power_reserve_hours=46, jewels=19, case_material="Polished 316L steel",
    case_diameter_mm=36.0, case_thickness_mm=8.4, lug_to_lug_mm=43.0, lug_width_mm=18,
    crystal="Domed sapphire, single AR", water_resistance_m=30,
)

watch(
    id="mer-01", collection="meridian", name="Meridian Enamel 36", ref="LF-MR-3601",
    price_cents=215000, limited_run=0,
    blurb="Grand feu enamel fired four times, twelve gilt batons, and nothing else on the dial.",
    description=(
        "The enamel dial is fired at 800°C and ground flat between firings, which is why the white "
        "has depth to it instead of sitting on the surface the way paint does. About one blank in "
        "three survives the process. The ones that do are the reason this is the most expensive "
        "dial Lifeo makes and also the plainest.\n\n"
        "Under it is the L-11, hand-wound and 3.2 mm thick, which lets the finished watch sit at "
        "8.4 mm. There is no date and no seconds hand. You wind it in the morning, it runs for "
        "close to two days, and a shirt cuff closes over it without catching."
    ),
    dial_note="Twelve gilt batons and two blued hands. No seconds hand to pull the eye off center.",
    specs=_MER_SPECS,
    straps=[
        dict(name="Black alligator", material="Alligator leather", color_hex="#1E2126", is_default=1),
        dict(name="Oxblood calf", material="Calfskin", color_hex="#5C2A2C", is_default=0),
        dict(name="Beads-of-rice bracelet", material="316L steel", color_hex="#C5C9CE", is_default=0),
    ],
    dial=dict(
        case_shape="round", case_hex="#C5C9CE", dial_hex="#FAFAF7", guilloche=None,
        bezel="plain", bezel_hex="#C5C9CE", index_shape="baton", index_hex="#B08A47",
        hand_style="dauphine", hand_hex="#2F4B86", seconds_hex="#2F4B86",
        subdials=None, date_window=None, gmt_hand=0, lume_hex=None,
        ticks_per_second=6, gear_train=0, seconds_hand=0,
    ),
)

watch(
    id="mer-02", collection="meridian", name="Meridian Slate 36", ref="LF-MR-3602",
    price_cents=198000, limited_run=0,
    blurb="Concentric guilloché in slate grey, turned so the dial lights up in a moving band.",
    description=(
        "The slate dial is engine-turned in rings out from the center, each groove about a tenth of "
        "a millimetre deep. Tilt it and the lit ring travels across the face instead of the whole "
        "dial changing at once. It is the same thing a record groove does with light, done on "
        "purpose and at a scale you can watch.\n\n"
        "Blued hands over grey is the coldest pairing in the collection and the easiest to read in "
        "office light, where a white dial washes out under a ceiling panel. Same 8.4 mm case and "
        "the same hand-wound L-11 as the Enamel — the whole difference is in how the surface "
        "handles light."
    ),
    dial_note="Sixteen concentric rings stand in for the guilloché, matching what the lathe cuts.",
    specs=_MER_SPECS,
    straps=[
        dict(name="Grey suede", material="Suede", color_hex="#5A5E63", is_default=1),
        dict(name="Navy calf", material="Calfskin", color_hex="#2A3550", is_default=0),
        dict(name="Beads-of-rice bracelet", material="316L steel", color_hex="#C5C9CE", is_default=0),
    ],
    dial=dict(
        case_shape="round", case_hex="#C5C9CE", dial_hex="#585F66", guilloche="concentric",
        bezel="plain", bezel_hex="#C5C9CE", index_shape="baton", index_hex="#E4E7E4",
        hand_style="dauphine", hand_hex="#2F4B86", seconds_hex="#2F4B86",
        subdials=None, date_window=None, gmt_hand=0, lume_hex=None,
        ticks_per_second=6, gear_train=0, seconds_hand=0,
    ),
)

watch(
    id="mer-03", collection="meridian", name="Meridian Sector 38", ref="LF-MR-3803",
    price_cents=242000, limited_run=1,
    blurb="A 1930s sector layout: minute track pulled inward, numerals given a field of their own.",
    description=(
        "A sector dial splits the face into concentric zones — an outer minute track, an inner "
        "numeral field, a bare center — so each thing you might read sits in its own territory and "
        "nothing overlaps. It was a 1930s answer to a crowded dial, and it still works, which is "
        "why it is here as a layout rather than as a costume.\n\n"
        "Printed in graphite on silver, with the inner field left plain and a crosshair through the "
        "center. At 38 mm this is the largest Meridian, because the layout needs the room to hold "
        "its zones apart. Limited to 150 pieces, numbered on the caseback."
    ),
    dial_note="Two printed rings divide the dial into zones; the center crosshair is four lines.",
    specs=dict(_MER_SPECS, case_diameter_mm=38.0, lug_to_lug_mm=45.5, lug_width_mm=19,
               case_thickness_mm=8.8),
    straps=[
        dict(name="Cognac calf", material="Calfskin", color_hex="#8A5A32", is_default=1),
        dict(name="Black alligator", material="Alligator leather", color_hex="#1E2126", is_default=0),
        dict(name="Grey suede", material="Suede", color_hex="#5A5E63", is_default=0),
    ],
    dial=dict(
        case_shape="round", case_hex="#C5C9CE", dial_hex="#E9E9E4", guilloche="sector",
        bezel="plain", bezel_hex="#C5C9CE", index_shape="roman", index_hex="#2A2E33",
        hand_style="syringe", hand_hex="#2F4B86", seconds_hex="#2F4B86",
        subdials=None, date_window=None, gmt_hand=0, lume_hex=None,
        ticks_per_second=6, gear_train=0, seconds_hand=1,
    ),
)

watch(
    id="mer-04", collection="meridian", name="Meridian Noir 36", ref="LF-MR-3604",
    price_cents=229000, limited_run=0,
    blurb="Seven coats of black lacquer under gilt batons. Reads as a hole with numbers around it.",
    description=(
        "The lacquer is built up in seven coats and polished back between each one, which gives a "
        "black with no visible grain anywhere on it. Against that, the gilt batons look like they "
        "are floating, because there is no surface texture for your eye to use to place them at a "
        "depth.\n\n"
        "It is the dressiest watch Lifeo makes and the least useful in the dark. There is no "
        "luminous material anywhere on this dial, deliberately — lume is a coating, and a coating "
        "would have shown. Switch the site to lume view and the Noir is the one that stays dark."
    ),
    dial_note="Flat black fill, no guilloché, no lume layer — it stays dark when the page does.",
    specs=dict(_MER_SPECS, case_material="Polished steel with gilt accents"),
    straps=[
        dict(name="Black alligator", material="Alligator leather", color_hex="#1E2126", is_default=1),
        dict(name="Bordeaux calf", material="Calfskin", color_hex="#4A2028", is_default=0),
        dict(name="Black canvas", material="Waxed canvas", color_hex="#2A2C30", is_default=0),
    ],
    dial=dict(
        case_shape="round", case_hex="#C5C9CE", dial_hex="#121519", guilloche=None,
        bezel="plain", bezel_hex="#C5C9CE", index_shape="baton", index_hex="#B08A47",
        hand_style="dauphine", hand_hex="#B08A47", seconds_hex="#B08A47",
        subdials=None, date_window=None, gmt_hand=0, lume_hex=None,
        ticks_per_second=6, gear_train=0, seconds_hand=0,
    ),
)


# ── Sounder ──────────────────────────────────────────────────────────────────
_SND_SPECS = dict(
    caliber="L-24", movement="Automatic", beat_rate="28,800 vph",
    power_reserve_hours=70, jewels=24, case_material="Brushed 316L steel",
    case_diameter_mm=40.0, case_thickness_mm=12.9, lug_to_lug_mm=47.0, lug_width_mm=20,
    crystal="Flat sapphire, double AR", water_resistance_m=300,
)

watch(
    id="snd-01", collection="sounder", name="Sounder 300", ref="LF-SD-4001",
    price_cents=164000, limited_run=0,
    blurb="The baseline diver: black sandwich dial, 60-click bezel, 300 m, nothing extra.",
    description=(
        "This is the shape the rest of the collection is measured against. A matte black sandwich "
        "dial, indices cut wide enough to read at arm's length, a minute hand long enough to touch "
        "the track it is pointing at, and a bezel with sixty clicks so you can set elapsed time to "
        "the minute rather than to the nearest five.\n\n"
        "The bezel only turns counter-clockwise. If it gets knocked underwater it can only ever "
        "report more elapsed time than has passed, never less, which is the entire reason dive "
        "bezels are built that way. Rated to 300 m and tested at 375, with a screw-down crown and a "
        "caseback you need a tool to open."
    ),
    dial_note="Sandwich dial: the indices are cut-outs, so the lume plate sits under the dial.",
    specs=_SND_SPECS,
    straps=[
        dict(name="Steel oyster bracelet", material="316L steel", color_hex="#B9BEC4", is_default=1),
        dict(name="Black rubber tropic", material="FKM rubber", color_hex="#1F2226", is_default=0),
        dict(name="Grey NATO", material="Ballistic nylon", color_hex="#565B61", is_default=0),
        dict(name="Olive NATO", material="Ballistic nylon", color_hex="#4A5138", is_default=0),
    ],
    dial=dict(
        case_shape="round", case_hex="#B9BEC4", dial_hex="#15181C", guilloche=None,
        bezel="dive60", bezel_hex="#23272C", index_shape="dot", index_hex="#D8DCD6",
        hand_style="sword", hand_hex="#D8DCD6", seconds_hex="#8FE3C4",
        subdials=None, date_window="3", gmt_hand=0, lume_hex=LUME,
        ticks_per_second=8, gear_train=0, seconds_hand=1,
    ),
)

watch(
    id="snd-02", collection="sounder", name="Sounder Abyss", ref="LF-SD-4302",
    price_cents=208000, limited_run=0,
    blurb="500 m, helium escape valve, and a blue dark enough to read as black until it catches light.",
    description=(
        "Rated to 500 m with a valve at 9 o'clock that lets helium out of the case during "
        "saturation decompression. Almost nobody who buys this watch will ever saturation dive. It "
        "is here because the collection is named for a depth sounder and one model should actually "
        "go that deep.\n\n"
        "The dial is a blue mixed dark enough that indoors it reads as black; outdoors, in daylight "
        "at an angle, it turns. That is the only decorative decision on the watch. Everything else "
        "— 43 mm case, 14.4 mm thick, 4 mm sapphire — is a consequence of the depth rating."
    ),
    dial_note="Same sandwich cut-outs as the 300, on a deep blue plate with a wider bezel ring.",
    specs=dict(_SND_SPECS, case_diameter_mm=43.0, case_thickness_mm=14.4, lug_to_lug_mm=50.0,
               lug_width_mm=22, water_resistance_m=500, crystal="4 mm flat sapphire, double AR"),
    straps=[
        dict(name="Steel oyster bracelet", material="316L steel", color_hex="#B9BEC4", is_default=1),
        dict(name="Navy rubber tropic", material="FKM rubber", color_hex="#1C2740", is_default=0),
        dict(name="Black NATO", material="Ballistic nylon", color_hex="#25282C", is_default=0),
    ],
    dial=dict(
        case_shape="round", case_hex="#B9BEC4", dial_hex="#141F35", guilloche=None,
        bezel="dive60", bezel_hex="#1B2942", index_shape="dot", index_hex="#D8DCD6",
        hand_style="sword", hand_hex="#D8DCD6", seconds_hex="#8FE3C4",
        subdials=None, date_window="3", gmt_hand=0, lume_hex=LUME,
        ticks_per_second=8, gear_train=0, seconds_hand=1,
    ),
)

watch(
    id="snd-03", collection="sounder", name="Sounder Reef", ref="LF-SD-3903",
    price_cents=189000, limited_run=0,
    blurb="Bronze case that darkens with wear, over a teal dial that does not.",
    description=(
        "The case is CuSn8 bronze, which oxidises. It arrives the colour of a new coin and goes "
        "brown-green over a year or two, faster if you swim in it, and the pattern it takes is "
        "specific to how you wear it. If you want it back to new, a lemon and a cloth will do it, "
        "and then it starts over.\n\n"
        "The dial is fixed teal so there is one stable reference against a case that is changing. "
        "The caseback is titanium rather than bronze — bronze against skin all day turns the skin "
        "green, and that is a solved problem worth solving."
    ),
    dial_note="Bronze case fill against a teal dial; same dive bezel geometry as the rest of the line.",
    specs=dict(_SND_SPECS, case_material="CuSn8 bronze, titanium caseback", case_diameter_mm=39.0,
               case_thickness_mm=12.4, lug_to_lug_mm=46.0, water_resistance_m=200),
    straps=[
        dict(name="Tan leather", material="Vegetable-tanned leather", color_hex="#8A5F35", is_default=1),
        dict(name="Olive NATO", material="Ballistic nylon", color_hex="#4A5138", is_default=0),
        dict(name="Black rubber tropic", material="FKM rubber", color_hex="#1F2226", is_default=0),
    ],
    dial=dict(
        case_shape="round", case_hex="#A8763E", dial_hex="#123B3A", guilloche=None,
        bezel="dive60", bezel_hex="#8E6334", index_shape="dot", index_hex="#E0DCC8",
        hand_style="sword", hand_hex="#E0DCC8", seconds_hex="#8FE3C4",
        subdials=None, date_window=None, gmt_hand=0, lume_hex=LUME,
        ticks_per_second=8, gear_train=0, seconds_hand=1,
    ),
)

watch(
    id="snd-04", collection="sounder", name="Sounder Ghost", ref="LF-SD-4004",
    price_cents=224000, limited_run=1,
    blurb="The whole dial is the lume plate. In daylight it is grey; in the dark it is the light source.",
    description=(
        "On a normal watch the luminous material is on the indices. On the Ghost it is the entire "
        "dial — one full plate of it, with the indices printed on top in dark grey. In daylight "
        "you read dark markers on a pale face. In the dark that inverts: the dial glows and the "
        "markers stay black.\n\n"
        "It is the clearest demonstration of what the lume view on this site is showing you, which "
        "is why it exists. Practically it is also the fastest Sounder to read at depth, because "
        "there is no hunting for a small glowing dot — the whole face is lit. 200 pieces."
    ),
    dial_note="Full-plate lume: the dial itself glows and the indices go dark, inverting the others.",
    specs=dict(_SND_SPECS, case_material="Blasted 316L steel", case_diameter_mm=40.0),
    straps=[
        dict(name="Grey NATO", material="Ballistic nylon", color_hex="#565B61", is_default=1),
        dict(name="Steel oyster bracelet", material="316L steel", color_hex="#B9BEC4", is_default=0),
        dict(name="Black rubber tropic", material="FKM rubber", color_hex="#1F2226", is_default=0),
    ],
    dial=dict(
        case_shape="round", case_hex="#9EA3A9", dial_hex="#C6CEC6", guilloche=None,
        bezel="dive60", bezel_hex="#6E747A", index_shape="dot", index_hex="#2A2E33",
        hand_style="snowflake", hand_hex="#2A2E33", seconds_hex="#2A2E33",
        subdials=None, date_window=None, gmt_hand=0, lume_hex=LUME,
        ticks_per_second=8, gear_train=0, seconds_hand=1, full_lume=1,
    ),
)


# ── Circuit ──────────────────────────────────────────────────────────────────
_CIR_SPECS = dict(
    caliber="L-31", movement="Automatic chronograph", beat_rate="28,800 vph",
    power_reserve_hours=60, jewels=27, case_material="Polished and brushed 316L steel",
    case_diameter_mm=39.0, case_thickness_mm=13.6, lug_to_lug_mm=47.0, lug_width_mm=20,
    crystal="Boxed sapphire, double AR", water_resistance_m=100,
)

watch(
    id="cir-01", collection="circuit", name="Circuit Panda", ref="LF-CR-3901",
    price_cents=318000, limited_run=0,
    blurb="Black registers on a silver dial — the contrast a chronograph was invented to have.",
    description=(
        "A panda dial is not a style choice, or it did not start as one. Registers were sunk and "
        "printed in the opposite colour so a timekeeper could find the right subdial in a moving "
        "field of view without reading any of them. It became handsome afterwards.\n\n"
        "Thirty-minute register at 3, running seconds at 9, a large central seconds hand for the "
        "chronograph. Column wheel and vertical clutch, so the hand starts from a standstill "
        "without the small jump you get from a lateral clutch — noticeable exactly when you are "
        "timing something short."
    ),
    dial_note="Two sunken registers at 3 and 9, filled dark against a light dial and given their own ticks.",
    specs=_CIR_SPECS,
    straps=[
        dict(name="Black perforated calf", material="Calfskin", color_hex="#1E2126", is_default=1),
        dict(name="Steel bracelet", material="316L steel", color_hex="#C5C9CE", is_default=0),
        dict(name="Navy calf", material="Calfskin", color_hex="#2A3550", is_default=0),
    ],
    dial=dict(
        case_shape="round", case_hex="#C5C9CE", dial_hex="#E6E7E3", guilloche=None,
        bezel="plain", bezel_hex="#C5C9CE", index_shape="baton", index_hex="#1B2027",
        hand_style="baton", hand_hex="#1B2027", seconds_hex="#1B2027",
        subdials='[{"pos":3,"kind":"minutes30","fill":"#1B2027"},{"pos":9,"kind":"seconds","fill":"#1B2027"}]',
        date_window=None, gmt_hand=0, lume_hex=LUME,
        ticks_per_second=8, gear_train=0, seconds_hand=1,
    ),
)

watch(
    id="cir-02", collection="circuit", name="Circuit Reverse", ref="LF-CR-3902",
    price_cents=318000, limited_run=0,
    blurb="The Panda inverted: pale registers sunk into black. Same movement, opposite read.",
    description=(
        "Identical to the Panda in every dimension and every part except the dial printing, which "
        "is inverted. It is worth having both because they behave differently in low light: dark "
        "dial with light registers holds contrast under a single lamp, where the Panda's silver "
        "starts to flare.\n\n"
        "If you are choosing between the two, the honest test is where you will actually look at "
        "it. Outdoors and in daylight, the Panda is faster to read. Indoors and at night, this one "
        "is."
    ),
    dial_note="Same two-register geometry as the Panda with the fills swapped light-on-dark.",
    specs=_CIR_SPECS,
    straps=[
        dict(name="Black perforated calf", material="Calfskin", color_hex="#1E2126", is_default=1),
        dict(name="Steel bracelet", material="316L steel", color_hex="#C5C9CE", is_default=0),
        dict(name="Oxblood calf", material="Calfskin", color_hex="#5C2A2C", is_default=0),
    ],
    dial=dict(
        case_shape="round", case_hex="#C5C9CE", dial_hex="#16191D", guilloche=None,
        bezel="plain", bezel_hex="#C5C9CE", index_shape="baton", index_hex="#E6E7E3",
        hand_style="baton", hand_hex="#E6E7E3", seconds_hex="#E6E7E3",
        subdials='[{"pos":3,"kind":"minutes30","fill":"#E6E7E3"},{"pos":9,"kind":"seconds","fill":"#E6E7E3"}]',
        date_window=None, gmt_hand=0, lume_hex=LUME,
        ticks_per_second=8, gear_train=0, seconds_hand=1,
    ),
)

watch(
    id="cir-03", collection="circuit", name="Circuit Silverstone", ref="LF-CR-4003",
    price_cents=346000, limited_run=0,
    blurb="Three registers and a tachymeter on the bezel, where it stops crowding the dial.",
    description=(
        "The full three-register layout — 30 minutes at 3, 12 hours at 6, running seconds at 9 — "
        "with the tachymeter scale moved off the dial and onto the bezel. That is the whole point "
        "of this reference. A tachymeter printed around the edge of a dial eats the space the "
        "minute track needs, and the minute track is the thing you use every day.\n\n"
        "Registers are lacquered blue and sunk half a millimetre below the silver dial, so they "
        "read as holes rather than as circles drawn on. Time a mile at speed and read the result "
        "off the bezel: units per hour, straight off the seconds hand."
    ),
    dial_note="Three sunken registers plus a tachymeter ring outside the case, drawn as scale ticks.",
    specs=dict(_CIR_SPECS, case_diameter_mm=40.0, case_thickness_mm=14.0, lug_to_lug_mm=48.0),
    straps=[
        dict(name="Blue rally calf", material="Perforated calfskin", color_hex="#26406E", is_default=1),
        dict(name="Steel bracelet", material="316L steel", color_hex="#C5C9CE", is_default=0),
        dict(name="Black perforated calf", material="Calfskin", color_hex="#1E2126", is_default=0),
    ],
    dial=dict(
        case_shape="round", case_hex="#C5C9CE", dial_hex="#D9DBD7", guilloche=None,
        bezel="tachy", bezel_hex="#2A2E33", index_shape="baton", index_hex="#1B2027",
        hand_style="baton", hand_hex="#1B2027", seconds_hex="#2F4B86",
        subdials='[{"pos":3,"kind":"minutes30","fill":"#26406E"},{"pos":6,"kind":"hours12","fill":"#26406E"},{"pos":9,"kind":"seconds","fill":"#26406E"}]',
        date_window=None, gmt_hand=0, lume_hex=LUME,
        ticks_per_second=8, gear_train=0, seconds_hand=1,
    ),
)

watch(
    id="cir-04", collection="circuit", name="Circuit Bicompax", ref="LF-CR-3804",
    price_cents=372000, limited_run=1,
    blurb="Salmon dial, two registers, 38 mm. The chronograph for someone who mostly wants a watch.",
    description=(
        "Two registers instead of three, a 38 mm case instead of 40, and a salmon dial — a copper "
        "pink that comes from the plating bath rather than from paint, which is why it shifts "
        "toward gold under warm light and toward grey under cold.\n\n"
        "Dropping the 12-hour register is the interesting decision. Almost nobody times something "
        "for more than an hour on a wristwatch, and removing that subdial gives the remaining two "
        "room to grow and the dial room to breathe. It is the smallest, thinnest, and least "
        "capable Circuit, and the one people actually wear. 200 pieces."
    ),
    dial_note="Only two registers, set wide at 3 and 9 on a warm salmon plate.",
    specs=dict(_CIR_SPECS, caliber="L-31b", case_diameter_mm=38.0, case_thickness_mm=12.8,
               lug_to_lug_mm=45.5, lug_width_mm=19),
    straps=[
        dict(name="Chocolate calf", material="Calfskin", color_hex="#4A3126", is_default=1),
        dict(name="Cream canvas", material="Waxed canvas", color_hex="#B6AC93", is_default=0),
        dict(name="Steel bracelet", material="316L steel", color_hex="#C5C9CE", is_default=0),
    ],
    dial=dict(
        case_shape="cushion", case_hex="#C5C9CE", dial_hex="#D99A7A", guilloche=None,
        bezel="plain", bezel_hex="#C5C9CE", index_shape="baton", index_hex="#3A2620",
        hand_style="baton", hand_hex="#3A2620", seconds_hex="#3A2620",
        subdials='[{"pos":3,"kind":"minutes30","fill":"#C4846A"},{"pos":9,"kind":"seconds","fill":"#C4846A"}]',
        date_window=None, gmt_hand=0, lume_hex=None,
        ticks_per_second=8, gear_train=0, seconds_hand=1,
    ),
)


# ── Waypoint ─────────────────────────────────────────────────────────────────
_WPT_SPECS = dict(
    caliber="L-42 GMT", movement="Automatic, jumping local hour", beat_rate="28,800 vph",
    power_reserve_hours=72, jewels=25, case_material="Brushed 316L steel",
    case_diameter_mm=40.0, case_thickness_mm=12.1, lug_to_lug_mm=47.5, lug_width_mm=20,
    crystal="Domed sapphire, double AR", water_resistance_m=100,
)

watch(
    id="wpt-01", collection="waypoint", name="Waypoint Pilot", ref="LF-WP-4001",
    price_cents=256000, limited_run=0,
    blurb="Day-and-night bezel split blue over black, and a fourth hand that never needs setting.",
    description=(
        "The bezel is halved: pale blue for the twelve daylight hours, near-black for the twelve "
        "night ones. The fourth hand points at it once every 24 hours. You do not read a number and "
        "work out whether it is a decent time to call — the hand is either in the light half or it "
        "is not.\n\n"
        "Local time is set by the hour hand alone, jumping in one-hour steps, so you can change "
        "zones on landing without stopping the seconds or losing the minute. The home-time hand "
        "stays where it is until you deliberately move it."
    ),
    dial_note="A 24-hour bezel drawn as two arcs, plus a fourth hand turning at half the hour hand's rate.",
    specs=_WPT_SPECS,
    straps=[
        dict(name="Steel jubilee bracelet", material="316L steel", color_hex="#C0C5CB", is_default=1),
        dict(name="Black leather", material="Calfskin", color_hex="#1E2126", is_default=0),
        dict(name="Blue NATO", material="Ballistic nylon", color_hex="#2A3F63", is_default=0),
    ],
    dial=dict(
        case_shape="round", case_hex="#B9BEC4", dial_hex="#181B20", guilloche=None,
        bezel="gmt24", bezel_hex="#1D2733", index_shape="baton", index_hex="#DDE0DC",
        hand_style="sword", hand_hex="#DDE0DC", seconds_hex="#DDE0DC",
        subdials=None, date_window="3", gmt_hand=1, lume_hex=LUME,
        ticks_per_second=8, gear_train=0, seconds_hand=1,
    ),
)

watch(
    id="wpt-02", collection="waypoint", name="Waypoint Transit", ref="LF-WP-3902",
    price_cents=264000, limited_run=0,
    blurb="Navy on navy, with the GMT hand in brass so the second zone reads first.",
    description=(
        "A quieter Waypoint. The bezel and dial are the same navy, half a shade apart, so the watch "
        "does not announce itself as a tool across a table. The only bright thing on it is the "
        "brass GMT hand, which is the correct thing to make bright — it is the hand carrying the "
        "information the other three cannot give you.\n\n"
        "39 mm and 11.8 mm thick, which is the thinnest a Waypoint gets while still fitting a GMT "
        "module. It goes under a cuff, which the Pilot on a bracelet does not."
    ),
    dial_note="Bezel and dial share a hue; the brass fourth hand is the only high-contrast element.",
    specs=dict(_WPT_SPECS, case_diameter_mm=39.0, case_thickness_mm=11.8, lug_to_lug_mm=46.0),
    straps=[
        dict(name="Navy calf", material="Calfskin", color_hex="#2A3550", is_default=1),
        dict(name="Steel jubilee bracelet", material="316L steel", color_hex="#C0C5CB", is_default=0),
        dict(name="Tan leather", material="Vegetable-tanned leather", color_hex="#8A5F35", is_default=0),
    ],
    dial=dict(
        case_shape="round", case_hex="#B9BEC4", dial_hex="#1A2540", guilloche="rays",
        bezel="gmt24", bezel_hex="#213052", index_shape="baton", index_hex="#DDE0DC",
        hand_style="dauphine", hand_hex="#DDE0DC", seconds_hex="#DDE0DC",
        subdials=None, date_window="3", gmt_hand=1, lume_hex=LUME, gmt_hex="#B08A47",
        ticks_per_second=8, gear_train=0, seconds_hand=1,
    ),
)

watch(
    id="wpt-03", collection="waypoint", name="Waypoint Worldtimer", ref="LF-WP-4103",
    price_cents=334000, limited_run=0,
    blurb="Twenty-four cities on a rotating ring. Line up your own and read all of them at once.",
    description=(
        "A world timer replaces the second-zone hand with a second-zone map. An inner ring carries "
        "24 city names, one per hour of longitude, turning against a fixed 24-hour scale. Line your "
        "city up with local time and every other city on the ring is now telling you its own time, "
        "no arithmetic anywhere.\n\n"
        "This is the most crowded dial Lifeo makes and the hardest one to keep legible, which is "
        "why the hour markers were cut back to four — 12, 3, 6, 9 — and the rest of the dial handed "
        "to the rings. The city ring is turned by the crown at 9 so you are never fighting the "
        "time-setting crown at 3."
    ),
    dial_note="Two concentric rings — 24 city ticks turning inside a fixed 24-hour scale.",
    specs=dict(_WPT_SPECS, caliber="L-44 Worldtimer", case_diameter_mm=41.0,
               case_thickness_mm=12.8, lug_to_lug_mm=48.5, lug_width_mm=21, jewels=29),
    straps=[
        dict(name="Brown alligator", material="Alligator leather", color_hex="#4A3126", is_default=1),
        dict(name="Steel jubilee bracelet", material="316L steel", color_hex="#C0C5CB", is_default=0),
        dict(name="Grey NATO", material="Ballistic nylon", color_hex="#565B61", is_default=0),
    ],
    dial=dict(
        case_shape="round", case_hex="#B9BEC4", dial_hex="#20242A", guilloche="concentric",
        bezel="gmt24", bezel_hex="#2B3541", index_shape="baton", index_hex="#C9CDC8",
        hand_style="dauphine", hand_hex="#C9CDC8", seconds_hex="#B08A47",
        subdials=None, date_window=None, gmt_hand=1, lume_hex=LUME, gmt_hex="#B08A47",
        city_ring=1, ticks_per_second=8, gear_train=0, seconds_hand=1,
    ),
)

watch(
    id="wpt-04", collection="waypoint", name="Waypoint Nightshift", ref="LF-WP-4004",
    price_cents=278000, limited_run=0,
    blurb="Black PVD throughout, with a red GMT hand for people whose second zone is the one they work in.",
    description=(
        "Built for the case where the second time zone is not where you are from but where the work "
        "is. Everything on the watch is blacked out except the fourth hand, which is red, because "
        "when you are checking a market open or a handover window at 3 a.m. you want to find one "
        "hand and nothing else.\n\n"
        "PVD over steel, blasted so it does not throw a reflection into a screen. The bezel is "
        "still split into day and night halves but both halves are dark — the difference between "
        "them is matte against gloss rather than pale against dark, which reads at arm's length "
        "without lighting the room."
    ),
    dial_note="Everything blacked out except a single red GMT hand; the bezel halves split by finish.",
    specs=dict(_WPT_SPECS, case_material="Blasted black PVD on 316L steel"),
    straps=[
        dict(name="Black rubber", material="FKM rubber", color_hex="#1F2226", is_default=1),
        dict(name="Black PVD bracelet", material="PVD-coated steel", color_hex="#33383E", is_default=0),
        dict(name="Black NATO", material="Ballistic nylon", color_hex="#25282C", is_default=0),
    ],
    dial=dict(
        case_shape="round", case_hex="#33383E", dial_hex="#101317", guilloche=None,
        bezel="gmt24", bezel_hex="#191D22", index_shape="baton", index_hex="#8A9098",
        hand_style="sword", hand_hex="#C3C8CE", seconds_hex="#8A9098",
        subdials=None, date_window="3", gmt_hand=1, lume_hex=LUME, gmt_hex="#8E2C31",
        ticks_per_second=8, gear_train=0, seconds_hand=1,
    ),
)


# ── Bivouac ──────────────────────────────────────────────────────────────────
_BIV_SPECS = dict(
    caliber="L-Q9", movement="Quartz", beat_rate=None,
    power_reserve_hours=None, jewels=None, case_material="Blasted 316L steel",
    case_diameter_mm=38.0, case_thickness_mm=10.2, lug_to_lug_mm=45.0, lug_width_mm=20,
    crystal="Flat sapphire, single AR", water_resistance_m=100,
)

watch(
    id="biv-01", collection="bivouac", name="Bivouac 38", ref="LF-BV-3801",
    price_cents=64000, limited_run=0,
    blurb="Matte black field dial, 24-hour inner track, and a seconds hand that steps once a second.",
    description=(
        "The standard field layout: Arabic hours on the outside, a smaller 13–24 track printed "
        "inside them in a second colour, and a matte plate that does not throw light back at you. "
        "Nothing on this dial is decorative. The inner track is there because half the people who "
        "use a watch at work are reading a 24-hour schedule.\n\n"
        "The caliber is thermocompensated quartz, rated to ±10 seconds a year — roughly thirty "
        "times more accurate than the mechanical calibers that cost five times as much. That is "
        "the trade this collection makes, and it is stated plainly rather than apologised for."
    ),
    dial_note="Two printed hour tracks, one inside the other. The seconds hand jumps in whole steps.",
    specs=_BIV_SPECS,
    straps=[
        dict(name="Olive canvas", material="Waxed canvas", color_hex="#4A5138", is_default=1),
        dict(name="Black NATO", material="Ballistic nylon", color_hex="#25282C", is_default=0),
        dict(name="Brown leather", material="Vegetable-tanned leather", color_hex="#5C4230", is_default=0),
    ],
    dial=dict(
        case_shape="round", case_hex="#9EA3A9", dial_hex="#171A1E", guilloche=None,
        bezel="plain", bezel_hex="#9EA3A9", index_shape="arabic", index_hex="#DCDFDA",
        hand_style="cathedral", hand_hex="#DCDFDA", seconds_hex="#B08A47",
        subdials=None, date_window=None, gmt_hand=0, lume_hex=LUME,
        inner_24=1, ticks_per_second=1, gear_train=0, seconds_hand=1,
    ),
)

watch(
    id="biv-02", collection="bivouac", name="Bivouac Sand", ref="LF-BV-3802",
    price_cents=68000, limited_run=0,
    blurb="A sand dial that holds contrast in full sun, where a black one turns into a mirror.",
    description=(
        "Black dials are the default for field watches and they are the wrong choice in bright "
        "sun, where the flat black plate becomes the most reflective thing on your wrist. A pale "
        "sand plate with dark markers keeps its contrast at noon in the open.\n\n"
        "Everything else matches the 38: same quartz caliber, same 24-hour inner track, same case. "
        "The hands are graphite rather than white so they stay separate from the dial, and the "
        "lume is on the hands and hour markers only — a pale dial does not need to glow, it needs "
        "its pointers to."
    ),
    dial_note="Dark markers on a pale plate, the inverse of the 38 and the same geometry.",
    specs=_BIV_SPECS,
    straps=[
        dict(name="Sand canvas", material="Waxed canvas", color_hex="#9A8A68", is_default=1),
        dict(name="Brown leather", material="Vegetable-tanned leather", color_hex="#5C4230", is_default=0),
        dict(name="Olive canvas", material="Waxed canvas", color_hex="#4A5138", is_default=0),
    ],
    dial=dict(
        case_shape="round", case_hex="#9EA3A9", dial_hex="#C6B893", guilloche=None,
        bezel="plain", bezel_hex="#9EA3A9", index_shape="arabic", index_hex="#2A2E33",
        hand_style="cathedral", hand_hex="#2A2E33", seconds_hex="#8E2C31",
        subdials=None, date_window=None, gmt_hand=0, lume_hex=LUME,
        inner_24=1, ticks_per_second=1, gear_train=0, seconds_hand=1,
    ),
)

watch(
    id="biv-03", collection="bivouac", name="Bivouac Nordic", ref="LF-BV-3603",
    price_cents=72000, limited_run=0,
    blurb="36 mm, pale grey, and the only Bivouac with a date. Built for small wrists and long shifts.",
    description=(
        "The 38 mm case is the right size for most people and the wrong size for some, so the "
        "Nordic is 36 mm across and 44 mm lug to lug — it will sit flat on a wrist under 16 cm, "
        "which the rest of the collection will not.\n\n"
        "It is also the only Bivouac with a date, at 6 o'clock rather than 3, so it does not "
        "displace an hour marker on a dial this small. Pale grey plate, graphite printing, blued "
        "seconds hand: a legibility watch that reads as calm rather than as equipment."
    ),
    dial_note="A smaller case, a date aperture at 6, and the same doubled 24-hour track.",
    specs=dict(_BIV_SPECS, case_diameter_mm=36.0, case_thickness_mm=9.8, lug_to_lug_mm=44.0,
               lug_width_mm=18),
    straps=[
        dict(name="Grey canvas", material="Waxed canvas", color_hex="#6A6E72", is_default=1),
        dict(name="Black NATO", material="Ballistic nylon", color_hex="#25282C", is_default=0),
        dict(name="Steel bracelet", material="316L steel", color_hex="#C5C9CE", is_default=0),
    ],
    dial=dict(
        case_shape="round", case_hex="#9EA3A9", dial_hex="#B9BEBB", guilloche=None,
        bezel="plain", bezel_hex="#9EA3A9", index_shape="arabic", index_hex="#2A2E33",
        hand_style="cathedral", hand_hex="#2A2E33", seconds_hex="#2F4B86",
        subdials=None, date_window="6", gmt_hand=0, lume_hex=LUME,
        inner_24=1, ticks_per_second=1, gear_train=0, seconds_hand=1,
    ),
)

watch(
    id="biv-04", collection="bivouac", name="Bivouac Blackout", ref="LF-BV-3904",
    price_cents=78000, limited_run=0,
    blurb="No printing on the dial at all. Lume-filled markers only, invisible until the lights go.",
    description=(
        "The dial carries no printed numerals. The hour markers are cut through the plate and "
        "filled with luminous material, which in daylight looks like twelve pale grey slots and at "
        "night is the only thing you can see. The 24-hour track has been dropped — there was "
        "nothing to print it on.\n\n"
        "It is the least legible Bivouac in a lit room and by a wide margin the most legible one in "
        "a dark one. Blasted black PVD case, no polished surfaces anywhere, fixed strap bars. If "
        "you want to see what it actually does, turn on lume view."
    ),
    dial_note="Twelve cut slots and nothing else — the dial has no printing to render.",
    specs=dict(_BIV_SPECS, case_material="Blasted black PVD on 316L steel", case_diameter_mm=39.0,
               case_thickness_mm=10.6, lug_to_lug_mm=46.0),
    straps=[
        dict(name="Black canvas", material="Waxed canvas", color_hex="#2A2C30", is_default=1),
        dict(name="Black NATO", material="Ballistic nylon", color_hex="#25282C", is_default=0),
        dict(name="Grey canvas", material="Waxed canvas", color_hex="#6A6E72", is_default=0),
    ],
    dial=dict(
        case_shape="cushion", case_hex="#33383E", dial_hex="#0F1216", guilloche=None,
        bezel="plain", bezel_hex="#33383E", index_shape="slot", index_hex="#9BA29A",
        hand_style="sword", hand_hex="#9BA29A", seconds_hex="#9BA29A",
        subdials=None, date_window=None, gmt_hand=0, lume_hex=LUME,
        inner_24=0, ticks_per_second=1, gear_train=0, seconds_hand=1,
    ),
)


# ── Nocturne ─────────────────────────────────────────────────────────────────
_NOC_SPECS = dict(
    caliber="L-70 Skeleton", movement="Hand-wound, skeletonised", beat_rate="21,600 vph",
    power_reserve_hours=54, jewels=21, case_material="Polished 316L steel",
    case_diameter_mm=39.0, case_thickness_mm=10.4, lug_to_lug_mm=46.5, lug_width_mm=20,
    crystal="Domed sapphire, double AR both sides", water_resistance_m=50,
)

watch(
    id="noc-01", collection="nocturne", name="Nocturne Open", ref="LF-NC-3901",
    price_cents=296000, limited_run=0,
    blurb="One aperture at 6, cut straight down to the balance wheel. The rest of the dial stays a dial.",
    description=(
        "The gentlest way into this collection. The dial is intact everywhere except a single "
        "round aperture at 6 o'clock, cut down to the balance wheel so you can watch the one part "
        "of the movement that is actually oscillating. Everything else is a normal, legible, "
        "silver-white dial.\n\n"
        "That is the argument for it over the full skeleton: you keep a surface to read the hands "
        "against, and you still get the thing worth looking at. The balance beats six times a "
        "second and you can count it if you hold still."
    ),
    dial_note="A solid dial with one circular cut-out at 6 showing a balance wheel and its spokes.",
    specs=_NOC_SPECS,
    straps=[
        dict(name="Black alligator", material="Alligator leather", color_hex="#1E2126", is_default=1),
        dict(name="Grey suede", material="Suede", color_hex="#5A5E63", is_default=0),
        dict(name="Steel bracelet", material="316L steel", color_hex="#C5C9CE", is_default=0),
    ],
    dial=dict(
        case_shape="round", case_hex="#C5C9CE", dial_hex="#E4E5E0", guilloche="concentric",
        bezel="plain", bezel_hex="#C5C9CE", index_shape="baton", index_hex="#1B2027",
        hand_style="dauphine", hand_hex="#2F4B86", seconds_hex="#2F4B86",
        subdials=None, date_window=None, gmt_hand=0, lume_hex=None,
        ticks_per_second=6, gear_train=1, seconds_hand=0,
    ),
)

watch(
    id="noc-02", collection="nocturne", name="Nocturne Skeleton", ref="LF-NC-3902",
    price_cents=418000, limited_run=0,
    blurb="No dial at all. A chapter ring, two hands, and the whole train running between them.",
    description=(
        "The dial has been removed rather than cut away — what you read the hands against is a "
        "chapter ring floating at the edge of the case, and behind them the bridges, the barrel, "
        "the wheels, and the escapement, all cut back to spokes so light passes through the "
        "movement instead of stopping at it.\n\n"
        "Skeletonising costs you legibility and there is no honest way around that: hands over a "
        "moving background are always slower to read than hands over a plate. What you get back is "
        "the only watch in the catalogue where the answer to how does it work is visible rather "
        "than described."
    ),
    dial_note="No dial plate. Concentric wheels and radial spokes render the train under the hands.",
    specs=dict(_NOC_SPECS, case_thickness_mm=9.8, jewels=23),
    straps=[
        dict(name="Black alligator", material="Alligator leather", color_hex="#1E2126", is_default=1),
        dict(name="Oxblood calf", material="Calfskin", color_hex="#5C2A2C", is_default=0),
        dict(name="Steel bracelet", material="316L steel", color_hex="#C5C9CE", is_default=0),
    ],
    dial=dict(
        case_shape="round", case_hex="#C5C9CE", dial_hex="#2A2F36", guilloche=None,
        bezel="plain", bezel_hex="#C5C9CE", index_shape="baton", index_hex="#DDE0DC",
        hand_style="dauphine", hand_hex="#2F4B86", seconds_hex="#2F4B86",
        subdials=None, date_window=None, gmt_hand=0, lume_hex=None,
        ticks_per_second=6, gear_train=2, seconds_hand=1,
    ),
)

watch(
    id="noc-03", collection="nocturne", name="Nocturne Ruby", ref="LF-NC-3903",
    price_cents=452000, limited_run=1,
    blurb="Rose-gold bridges with all twenty-three jewels left exposed. The red dots are the bearings.",
    description=(
        "Jewels in a movement are synthetic ruby bearings — the pivots of the fastest wheels turn "
        "inside them because ruby wears slower than steel. They are normally hidden under bridges. "
        "Here the bridges are cut around them, so every one of the twenty-three is visible as a red "
        "point of light in a rose-gold plate.\n\n"
        "It is the only place in the Lifeo catalogue where the ruby red on this site's palette "
        "appears at full size rather than as a tag. 100 pieces, each with its jewel count engraved "
        "rather than printed, because on a skeleton there is nothing to print it on."
    ),
    dial_note="Rose-gold bridge spokes with twenty-three ruby dots set at the wheel pivots.",
    specs=dict(_NOC_SPECS, case_material="Polished steel with rose-gold-plated movement", jewels=23),
    straps=[
        dict(name="Bordeaux alligator", material="Alligator leather", color_hex="#4A2028", is_default=1),
        dict(name="Chocolate calf", material="Calfskin", color_hex="#4A3126", is_default=0),
        dict(name="Black alligator", material="Alligator leather", color_hex="#1E2126", is_default=0),
    ],
    dial=dict(
        case_shape="round", case_hex="#C5C9CE", dial_hex="#26221F", guilloche=None,
        bezel="plain", bezel_hex="#C5C9CE", index_shape="baton", index_hex="#D8C9A8",
        hand_style="dauphine", hand_hex="#C08E72", seconds_hex="#C08E72",
        subdials=None, date_window=None, gmt_hand=0, lume_hex=None,
        ticks_per_second=6, gear_train=2, seconds_hand=1,
        plate_hex="#C08E72", jewel_hex="#8E2C31",
    ),
)

watch(
    id="noc-04", collection="nocturne", name="Nocturne Midnight", ref="LF-NC-4004",
    price_cents=388000, limited_run=0,
    blurb="Ruthenium-grey plates on a black movement, with lumed hands so it stays readable at night.",
    description=(
        "Every other Nocturne gives up night legibility, because there is no plate to hold "
        "luminous material and hands alone are not enough to read against a moving background. The "
        "Midnight solves it by darkening the movement instead: ruthenium-grey bridges over a black "
        "mainplate, so the lumed hands have something uniformly dark to sit on.\n\n"
        "In lume view it is the only skeleton on this site you can still read. That is the point of "
        "the reference. 40 mm, hand-wound, and the movement is finished with a straight grain "
        "rather than a polish so it does not scatter light back through the crystal."
    ),
    dial_note="Dark ruthenium bridges behind lume-filled hands — the one skeleton that survives lume view.",
    specs=dict(_NOC_SPECS, case_diameter_mm=40.0, case_material="Blasted steel, ruthenium movement",
               lug_to_lug_mm=47.5),
    straps=[
        dict(name="Black rubber", material="FKM rubber", color_hex="#1F2226", is_default=1),
        dict(name="Black alligator", material="Alligator leather", color_hex="#1E2126", is_default=0),
        dict(name="Grey suede", material="Suede", color_hex="#5A5E63", is_default=0),
    ],
    dial=dict(
        case_shape="round", case_hex="#9EA3A9", dial_hex="#14171B", guilloche=None,
        bezel="plain", bezel_hex="#9EA3A9", index_shape="baton", index_hex="#8FE3C4",
        hand_style="sword", hand_hex="#C3C8CE", seconds_hex="#8FE3C4",
        subdials=None, date_window=None, gmt_hand=0, lume_hex=LUME,
        ticks_per_second=6, gear_train=2, seconds_hand=1,
        plate_hex="#4A4F55", jewel_hex="#8E2C31",
    ),
)
