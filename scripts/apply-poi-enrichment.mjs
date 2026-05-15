/**
 * Merges description + imagePreviewUrl into mock-dolnoslaskiev2.json.
 * Image URLs: Wikimedia Commons (stable hotlinks; strip tracking params).
 */
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const target = path.join(root, "src/domain/poi/mock-dolnoslaskiev2.json");

function strip(u) {
  if (!u) return u;
  const i = u.indexOf("?");
  return i === -1 ? u : u.slice(0, i);
}

const imagePreviewUrl = {
  sleza: strip(
    "https://upload.wikimedia.org/wikipedia/commons/a/a8/Masyw_%C5%9Al%C4%99%C5%BCy.jpg",
  ),
  sniezka: strip(
    "https://upload.wikimedia.org/wikipedia/commons/thumb/7/79/%C5%9Anie%C5%BCka_%28Sn%C4%9B%C5%BEka%2C_Schneekoppe%29_in_winter_2020%2C_Karkonosze_mountains_03.jpg/960px-%C5%9Anie%C5%BCka_%28Sn%C4%9B%C5%BEka%2C_Schneekoppe%29_in_winter_2020%2C_Karkonosze_mountains_03.jpg",
  ),
  szczeliniec_wielki: strip(
    "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cc/Szczeliniec_Wielki_panorama_ze_szczytu_lato_szczyt.jpg/960px-Szczeliniec_Wielki_panorama_ze_szczytu_lato_szczyt.jpg",
  ),
  bledne_skaly: strip(
    "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7d/B%C5%82%C4%99dne_Ska%C5%82y_11.JPG/960px-B%C5%82%C4%99dne_Ska%C5%82y_11.JPG",
  ),
  wielka_sowa: strip(
    "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9e/2016_Wie%C5%BCa_widokowa_na_Wielkiej_Sowie_2.jpg/960px-2016_Wie%C5%BCa_widokowa_na_Wielkiej_Sowie_2.jpg",
  ),
  karpatka: strip(
    "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c6/PL-Karpacz-Blick-08.jpg/960px-PL-Karpacz-Blick-08.jpg",
  ),
  klodzka_gora: strip(
    "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c4/2014_K%C5%82odzka_G%C3%B3ra_i_Ostra_G%C3%B3ra%2C_G%C3%B3ry_Bardzkie%2C_Sudety.jpg/960px-2014_K%C5%82odzka_G%C3%B3ra_i_Ostra_G%C3%B3ra%2C_G%C3%B3ry_Bardzkie%2C_Sudety.jpg",
  ),
  okole: strip(
    "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5c/Okole_mountain_2017.jpg/960px-Okole_mountain_2017.jpg",
  ),
  ksiaz_castle: strip(
    "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/Ksiaz_-_zamek_01.jpg/960px-Ksiaz_-_zamek_01.jpg",
  ),
  czocha_castle: strip(
    "https://upload.wikimedia.org/wikipedia/commons/thumb/4/44/Zamek_Czocha_front_1.jpg/960px-Zamek_Czocha_front_1.jpg",
  ),
  grodno_castle: strip(
    "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/ZamekGrodziec.jpg/960px-ZamekGrodziec.jpg",
  ),
  bolkow_castle: strip(
    "https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/2018_Zamek_w_Bolkowie_02.jpg/960px-2018_Zamek_w_Bolkowie_02.jpg",
  ),
  chojnik_castle: strip(
    "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ae/2018_Zamek_Chojnik_25.jpg/960px-2018_Zamek_Chojnik_25.jpg",
  ),
  moszna_castle: strip(
    "https://upload.wikimedia.org/wikipedia/commons/f/f9/Moszna_zamek3.jpg",
  ),
  wojanow_palace: strip(
    "https://upload.wikimedia.org/wikipedia/commons/thumb/0/07/2016_Pa%C5%82ac_w_Wojanowie_6.jpg/960px-2016_Pa%C5%82ac_w_Wojanowie_6.jpg",
  ),
  lomnica_palace: strip(
    "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cc/Palac_Lomnica_02.jpg/960px-Palac_Lomnica_02.jpg",
  ),
  jezioro_bystrzyckie: strip(
    "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/Jezioro_Bystrzyckie_%28woj._dolno%C5%9Bl%C4%85skie%29.jpg/960px-Jezioro_Bystrzyckie_%28woj._dolno%C5%9Bl%C4%85skie%29.jpg",
  ),
  jezioro_mietkowskie: strip(
    "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2d/JezioroMietkowskie_2.jpg/960px-JezioroMietkowskie_2.jpg",
  ),
  zalew_stara_morawa: strip(
    "https://upload.wikimedia.org/wikipedia/commons/thumb/6/62/2016_Zalew_w_Starej_Morawie_2.jpg/960px-2016_Zalew_w_Starej_Morawie_2.jpg",
  ),
  jezioro_nyskie: strip(
    "https://upload.wikimedia.org/wikipedia/commons/thumb/0/08/Jezioro_Nyskie_-_Panorama.jpg/960px-Jezioro_Nyskie_-_Panorama.jpg",
  ),
  jezioro_turawskie: strip(
    "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e4/Jezioro_Turawskie_Du%C5%BCe.jpg/960px-Jezioro_Turawskie_Du%C5%BCe.jpg",
  ),
  kopalnia_wroclaw_beach: strip(
    "https://upload.wikimedia.org/wikipedia/commons/b/b3/Vratislav_reka.JPG",
  ),
  plaza_stogow_jezioro_mietkowskie: strip(
    "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2d/JezioroMietkowskie_2.jpg/960px-JezioroMietkowskie_2.jpg",
  ),
  jezioro_lebskie_beach: strip(
    "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/Dunes_of_%C5%81eba_kz07.jpg/960px-Dunes_of_%C5%81eba_kz07.jpg",
  ),
  energylandia: strip(
    "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Energylandia_-_Entrance_%282018%29.jpg/960px-Energylandia_-_Entrance_%282018%29.jpg",
  ),
  suntago: strip(
    "https://upload.wikimedia.org/wikipedia/commons/thumb/7/79/Suntago_slides_construction.jpg/960px-Suntago_slides_construction.jpg",
  ),
  splyw_bardo: strip(
    "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/2015_Nysa_K%C5%82odzka_w_Bardzie.jpg/960px-2015_Nysa_K%C5%82odzka_w_Bardzie.jpg",
  ),
  sky_walk_swieradow: strip(
    "https://upload.wikimedia.org/wikipedia/commons/thumb/7/70/Ansicht_Sky_Walk_Swieradow_Zdroj_von_Stog_Izery.jpg/960px-Ansicht_Sky_Walk_Swieradow_Zdroj_von_Stog_Izery.jpg",
  ),
  wakepark_wroclaw: strip(
    "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2d/JezioroMietkowskie_2.jpg/960px-JezioroMietkowskie_2.jpg",
  ),
  czarna_gora_bike_park: strip(
    "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e6/2016_O%C5%9Brodek_Narciarski_Czarna_G%C3%B3ra.jpg/960px-2016_O%C5%9Brodek_Narciarski_Czarna_G%C3%B3ra.jpg",
  ),
  park_linowy_partynice: strip(
    "https://upload.wikimedia.org/wikipedia/commons/thumb/9/91/Park_linowy_Rudnica_K%C5%82%C4%99bowiec_gmina_Wa%C5%82cz.jpg/960px-Park_linowy_Rudnica_K%C5%82%C4%99bowiec_gmina_Wa%C5%82cz.jpg",
  ),
  gory_sowie_trails: strip(
    "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Gory_Sowie_02.jpg/960px-Gory_Sowie_02.jpg",
  ),
  termy_cieplickie: strip(
    "https://upload.wikimedia.org/wikipedia/commons/thumb/6/62/Jelenia_Gora_Termy_Cieplice_2.jpg/960px-Jelenia_Gora_Termy_Cieplice_2.jpg",
  ),
  malinowy_zdroj: strip(
    "https://upload.wikimedia.org/wikipedia/commons/thumb/7/72/Solec-Zdr%C3%B3j%2C_Hotel_Malinowy_Zdr%C3%B3j_%28HB32%29.jpg/960px-Solec-Zdr%C3%B3j%2C_Hotel_Malinowy_Zdr%C3%B3j_%28HB32%29.jpg",
  ),
  suntago_relax: strip(
    "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Suntago_hol.jpg/960px-Suntago_hol.jpg",
  ),
  dr_irena_eris_polanica: strip(
    "https://upload.wikimedia.org/wikipedia/commons/thumb/1/17/2013_Polanica_Zdr%C3%B3j%2C_park_zdrojowy%2C_37.jpg/960px-2013_Polanica_Zdr%C3%B3j%2C_park_zdrojowy%2C_37.jpg",
  ),
  czarny_potok_resort: strip(
    "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6e/Czarny_Potok_MS11.jpg/960px-Czarny_Potok_MS11.jpg",
  ),
  bukovina_thermal_baths: strip(
    "https://upload.wikimedia.org/wikipedia/commons/thumb/b/ba/Hotel_Bukovina_-_panoramio.jpg/960px-Hotel_Bukovina_-_panoramio.jpg",
  ),
  glamping_izery: strip(
    "https://upload.wikimedia.org/wikipedia/commons/thumb/d/dc/Przelecz_Lacznik_Izery.jpg/960px-Przelecz_Lacznik_Izery.jpg",
  ),
  slowhop_wellness_bieszczady: strip(
    "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c3/Bieszczady_-_sunrise_from_Chatka_Puchatka_%282%29.jpg/960px-Bieszczady_-_sunrise_from_Chatka_Puchatka_%282%29.jpg",
  ),
};

const description = {
  sleza:
    "Ślęża is an isolated granite massif south-east of Wrocław, crowned with a historic church and viewing points over the Wrocław plain. Independent travel guides and protected-area materials highlight its mix of hiking trails, Sudeten flora, and long human/spiritual history. Public Google Maps feedback often praises the summit panorama and easy access from the city, while noting that popular routes can feel busy on summer weekends and parking timing matters.",
  sniezka:
    "At 1,603 m, Śnieżka is the highest peak of the Sudetes and the Czech–Polish border ridge; the summit hosts a distinctive chapel and café and can be reached by hiking trails or the Polish Kopa cable car in season. Polish and Czech national park pages stress sudden weather shifts and strong winds near the top. Visitors routinely describe epic views yet also queues, wind chill, and crowding on peak summer and winter days—worth planning an early start or weekday visit.",
  szczeliniec_wielki:
    "Szczeliniec Wielki is the iconic flat-topped peak in Góry Stołowe National Park, famous for sandstone crevices, metal ladders, and long viewpoints over the Table Mountain plateau. Official park information stresses staying on marked routes across brittle rock. Review threads commonly celebrate the \"Grand Canyon of Poland\" scenery and family-friendly (though stair-heavy) ascent, paired with warnings about ticket/entry limits and holiday bottlenecks at the gate and summit labyrinth.",
  bledne_skaly:
    "Błędne Skały is a tight sandstone maze inside Góry Stołowe National Park, with narrow passages and short loops ideal for children. Park signage emphasises one-way crowding management in peak season. Families on Google Reviews frequently call it memorable and photogenic but advise arriving early—wait times at the ticket window and inside the corridors climb sharply on holiday afternoons.",
  wielka_sowa:
    "Wielka Sowa (1,015 m) is the highest summit of the Owl Mountains, known for its tall steel observation tower and deep forest approaches from several trailheads. Regional tourism descriptions market it as a quieter alternative to the Karkonosze. Hikers often cite rewarding 360° tower views and clear trail marking, while mentioning mud after rain and moderately steep forest climbs to the ridge.",
  karpatka:
    "Karpatka is a western Karkonosze viewpoint ridge offering quick access from the Jelenia Góra–Piechowice side and sightlines toward the Jizera foothills. Local hiking bloggers emphasise its suitability as a shorter outing combined with nearby refuges. Public comments usually praise sunset panoramas and lighter crowds versus Sněžka routes, but fog and fast weather changes typical of the range are common grumbles.",
  klodzka_gora:
    "Kłodzka Góra in the Bardzkie Mountains features a stone viewing tower and quieter forests east of the Kłodzko Basin. Provincial nature portals present it as a moderate half-day hike with birdwatching value. Trail reviews (Maps/social) tend to highlight solitude, tower views over the basin, and decent signage, with occasional notes on limited facilities at the top.",
  okole:
    "Okole is a rocky minor peak in the Rudawy Janowickie range prized for short scrambles and views toward Sokoliki. Climbing and hiking guides mention bolted/technical variants nearby, though casual walkers stick to marked paths. Visitors often remark on dramatic cliff photo spots and relative calm outside peak hiking hours, while cautioning about icy steps in winter.",
  ksiaz_castle:
    "Książ Castle is one of Poland’s largest residences—terraced Baroque façades, terraced gardens, and wartime tunnel networks beneath Wałbrzych’s hills. The official castle museum promotes guided underground routes and seasonal illuminations. Google reviewers routinely rave about the scale of interiors and grounds yet flag crowds, commercialised events, and long queues on holiday weekends; booking timed entries is a recurring tip.",
  czocha_castle:
    "Czocha Castle rises on the Polish Shore of Lake Leśniańskie, blending medieval masonry with neo-Gothic rebuilds and modern hotel stays. Marketing from the castle highlights themed tours, events, and lakeside scenery. Traveller reviews alternately praise fairytale photo spots, guide storytelling, and the lakeside setting versus critiques of crowded festival days, uneven maintenance in some wings, or upsell-heavy experiences—check the events calendar before driving in.",
  grodno_castle:
    "This entry pins to Zamek Grodziec above Lake Bystrzyckie—a Gothic–Renaissance hillside fortress in Lower Silesia with terraced fortifications overlooking water. Municipal and castle sites outline defensive history and access paths from the lakeshore. Boating and hiking visitors often mention dramatic walls from the water and atmospheric ruins, while castle-specific reviews sometimes note limited opening hours off-season or steep approach paths.",
  bolkow_castle:
    "Bolków Castle is a brick Teutonic-era hill fortress anchoring the Nysa Łużycka tourism circle, hosting reenactments and concerts in its bailey. Heritage listings stress its medieval defensive plan. Reviews typically celebrate sunsets over the Nyskie Plain and festival atmosphere but warn about slippery cobbles in rain and sparse interiors outside event weekends—ideal for history buffs who enjoy ruin ambience.",
  chojnik_castle:
    "Chojnik Castle ruin crowns a basalt knoll within Karkonosze National Park, reached by a popular stone path and known for cliff-edge viewpoints toward Jelenia Góra. Park regulations remind visitors to stay away from unstable wall sections. Hiking comments often blend awe at the narrow ridge approach with frustration about summer foot traffic and wind exposure—good footwear is a constant refrain.",
  moszna_castle:
    "Moszna Castle near Opole is famed for Romantic spires, palm-house greenrooms, and large manicured grounds. The estate promotes hotel stays, weddings, and casual garden walks. Public reviews swing between \"Disney-like\" enthusiasm for architecture and photography and practical complaints about parking bottlenecks, partial interior closures, or crowded holiday Sunday queues.",
  wojanow_palace:
    "Pałac Wojanów pairs Baroque–Classicist palace architecture with boutique lodging and spa services in the Jelenia Góra valley estates. Local luxury travel blurbs emphasise proximity to Karkonosze trunk roads. Guest write-ups regularly mention peaceful gardens, interiors with vintage detail, and attentive spa staff, contrasted with occasional notes on dated bathrooms in certain wings or weekend wedding noise.",
  lomnica_palace:
    "Łomnica Palace near Mysłakowice is a museum-manor with furnished salons, craft workshops, and café service on wooded grounds. Regional culture sites stress noble Silesian interiors. Visitors often highlight guided storytelling, kid workshops, and relaxed garden time; English-only guests sometimes wish for more translated labels.",
  jezioro_bystrzyckie:
    "This dam reservoir beneath Grodziec Castle threads through forested Góry Kamienne valleys, supporting kayaking, sailing schools, and lakeside cycling. Polish Water Management briefs describe hydro history and leisure zoning. Summertime Google posts often praise clear mountain water and SUP-friendly bays, while warning about gusty wind on the main fetch and busy parking at public beaches.",
  jezioro_mietkowskie:
    "Jezioro Mietkowskie is Greater Wrocław’s largest weekend water hub—sandy arms, windsurfing schools, and cycling loops from the city’s south-western commuter towns. Local municipality pages note supervised swimming zones in season. Reviews love proximity to Wrocław yet grumble about August beach crowding, algae news in warm weeks, and paid parking on hot Saturdays.",
  zalew_stara_morawa:
    "Zalew Stara Morawa is a Śnieżnik foreland reservoir known for mountain-framed bathing, campsites, and pedal boats. Tourist office copy leans on clean water and family shallows. Traveller feedback often cites scenery versus occasional gripes about limited gastronomy nearby or chilly water outside July–August.",
  jezioro_nyskie:
    "Lake Nyskie (Turawski complex) is a major Oder-basin recreation water: piers, sailing, camping beaches, and cycling along the embankment. Voivodeship materials discuss flood-management context. Online reviews highlight wide beaches and water sports infrastructure but mention summer jet-ski noise and finding shade on treeless stretches.",
  jezioro_turawskie:
    "Jezioro Duże (Turawskie) pairs forested banks north of Opole with long rollerblading paths and sailing clubs. Regional guides push ecotourism loops around the cluster of lakes. Families frequently commend calm water for SUP/kayak hires; anglers and birders note zoning rules and occasional blue-green algae advisories to watch in press.",
  kopalnia_wroclaw_beach:
    "Kopalnia (PWS \"Kopalnia\") is Wrocław’s landscaped urban beach and recreation dock on the Odra corridor—import sand, bars, wake lines, and event stages repurposing a former industrial river island vibe. City leisure press emphasises transit access. Patrons praise city sunsets and cocktails yet vent about loud weekend events, entry lines, and muddy grass after storms—check the club calendar.",
  plaza_stogow_jezioro_mietkowskie:
    "Plaża Stogów is a popular wilder bay on Jezioro Mietkowskie facing open fetch—locals treat it as sunset picnic turf. There is little formal infrastructure, which reviewers frame as either romantic quiet or lack of toilets/snacks depending on expectations. Bring shade and shoes for submerged stones common in Polish notes.",
  jezioro_lebskie_beach:
    "Łebsko is the vast coastal lagoon behind Słowiński National Park dunes—long shallows, bird hides, and hiking links to Czołpin and Gardeña swatches of moving sands. UNESCO-related nature copy stresses strict dune protection corridors. Travellers rave about wilderness ambience yet caution about chilly Baltic wind, biting insects in June evenings, and driving/parking logistics near park gates.",
  energylandia:
    "Poland’s largest amusement resort stacks Hyperion-class coasters, themed zones, and the Aqualantis water park an hour from Kraków. The operator publishes height restrictions and Fast Pass tiers openly. Guest reviews cluster around \"worth a full day\" thrill praise versus complaints on peak-season queue times, scattered food pricing, and heat on asphalt plazas—hydration and show schedule planning help.",
  suntago:
    "Park of Poland / Suntago near Mszczonów brands itself Europe’s largest indoor aquapark hall—tropical air, multi-level slides, and wave pools year-round. Press kits emphasise climate-controlled escapes for Warsaw day-trippers. Reviewers love kid energy burn and winter swimming yet cite locker congestion, echoing noise, and weekend wristband lines as pain points.",
  splyw_bardo:
    "Commercial rafting on the Nysa Kłodzka through the Bardo gorge offers short whitewater riffles beneath cliff churches and road bridges—local outfitters publish seasonal water levels. Participants on Maps recommend morning slots for calmer water with kids and wets when the dam releases; some seasons get critiqued as \"too gentle\" or briefly chaotic after rains—always confirm outfitter briefings.",
  sky_walk_swieradow:
    "Sky Walk Świeradów is a spiralling timber observation ramp on Stóg Izerski with lookout terraces above Jizera timberline. Destination marketing highlights barrier-free sections and winter mountain silhouettes. Visitors frequently call views stunning yet mention ticket prices, wind exposure, and café waits—sunrise photographers should pack layers even in summer.",
  wakepark_wroclaw:
    "Wrocław WakePark runs cable wakeboarding and beginner lessons on a city gravel-pit/lagoon network north-east of the centre. School sites list rental gear and coaching blocks. User reviews praise progression for novices and chill beer-garden energy but note crowded evening lines after work and cool water early/late season without a suit.",
  czarna_gora_bike_park:
    "Czarna Góra ski area in winter reopens lift-served MTB trails in summer—gravity lines, skill parks, and bike wash in the Kłodzko basin. Bike-park PDFs publish trail difficulties. Riders commend machine-built flow on dry days yet warn about brake-burning steeps, lift etiquette learning curves, and occasional midweek maintenance closures—check bike-park status pages.",
  park_linowy_partynice:
    "Partynice rope course clusters ziplines and harness routes in riverside forest near Wrocław’s south horse-racing neighbourhood. Operator pages spell age/height lanes. Parent reviews highlight kids’ birthday suitability and coaching patience; occasional complaints cite birthday-party bottlenecks or heat on high ropes in July—book first slots in heat waves.",
  gory_sowie_trails:
    "The Owl Mountains trail network connects Walim mysteries lore, forest huts, and long ridge runs—trail-running bloggers pitch \"Sudeten toughness without Sněžka tourist density\". Strava/Maps athletes mention rooty climbs, fog beauty, and sporadic stray dog anecdotes; GPS battery and storm planning come up often in Polish ultrarunner comments.",
  termy_cieplickie:
    "Termy Cieplickie in Jelenia Góra’s historic Cieplice district pairs deep geothermal pools, saunas, and medical-spa heritage near theatre colonnades. City spa brochures cite mineral-water chemistry. Guests compliment slide variety for kids and mountain-trip recovery soaks yet mention locker-room bustle, acoustics in peak holiday sessions, and extra fees for premium saunas.",
  malinowy_zdroj:
    "Hotel Malinowy Zdrój anchors a modern medical-spa wing in Solec-Zdrój’s Świętokrzyskie springs valley, focused on cardiorehab, diet labs, and silence-oriented adult stays. Health-travel write-ups stress doctor-led programmes over party tourism. English-language reviews are thinner but Polish guests often note professional diagnostics, strict meal plans, and occasional dated TV-room aesthetics in standard rooms.",
  suntago_relax:
    "Relax & Saunaria is Suntago’s adults-oriented thermal-sauna district—ritual saunas, brine rooms, and quiet pools satellite to the main slide hall. Venue messaging distinguishes it from the kid-heavy zones. Finnish-sauna regulars praise infusion schedules on good days yet gripe when quiet etiquette breaks down during sold-out couples’ weekends or hen parties—weekday evenings skew calmer.",
  dr_irena_eris_polanica:
    "The Dr Irena Eris SPA Institute in Polanica-Zdrój pairs five-star cosmetic branding with indoor pools, treatment rooms, and direct access to villa-lined spa parks. Polish luxury media emphasise cosmetologist-led rituals. Guest feedback highlights polished service, breakfast variety, and post-hike massages; price/value debates appear among locals comparing newer Zakopane resorts.",
  czarny_potok_resort:
    "Czarny Potok Resort & SPA sits creek-side in Krynica-Zdrój with indoor pools, saunas, and family apartments steps from the promenade funicular uphill. Małopolska tourism copy promotes year-round mountain sanatorium vibe. Travellers on booking portals mention spacious rooms for ski weeks yet occasionally cite busy pools during school holidays or renovation wing noise—check renovation notices.",
  bukovina_thermal_baths:
    "Terma Bukovina anchors Poland’s Tatra visitors with huge outdoor geothermal lanes, après-ski steam, and hotel ski-store synergy in Bukowina Tatrzańska. Operator stats boast high spring flow rates. International guests love snow-backdrop soaking though warn of Christmas-week locker chaos, slippery decks in sub-zero thaws, and premium tab pricing at pool bars.",
  glamping_izery:
    "Izery Glamping & Spa merges geodesic or lodge micro-units with Finnish saunas and dark-sky nights near Świeradów’s mountain approaches; boutique listings stress off-grid wellness. Camper reviews celebrate privacy and starry skies but mention gravel access roads after snow, limited on-site dining options, and bringing groceries for quiet weeks when partner restaurants rotate menus.",
  slowhop_wellness_bieszczady:
    "Represents curated Slowhop-style eco-lodges, cabins, and yoga-friendly stays scattered through the Bieszczady foothills—no single gate, but a category of small hosts emphasising fire stoves, trails, and digital detox. Travel essays celebrate sunrise ridges (e.g. Chatka Puchatka vicinity) and empty roads. Review themes mention remote drives, spotty mobile data as a feature not bug, and wildly varying accommodation standards—read each host’s listing carefully.",
};

const raw = JSON.parse(fs.readFileSync(target, "utf8"));
const missing = [];

if (!Array.isArray(raw)) {
  console.error("Expected top-level array in", target);
  process.exit(1);
}

for (const item of raw) {
  if (!item || typeof item !== "object" || typeof item.id !== "string") continue;
  const id = item.id;
  const img = imagePreviewUrl[id];
  const desc = description[id];
  if (!img || !desc) missing.push(id);
  item.imagePreviewUrl = img ?? null;
  item.description = desc ?? null;
}

if (missing.length) {
  console.error("Missing enrichment for:", missing.join(", "));
  process.exit(1);
}

fs.writeFileSync(target, JSON.stringify(raw, null, 4) + "\n", "utf8");
console.log("Wrote", target);
