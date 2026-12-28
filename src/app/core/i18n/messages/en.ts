import type { Messages } from './es';

/*
 * British English. Typed against the Spanish source: every key must exist,
 * and no other. Same placeholders, same raw values.
 */
export const en: Messages = {
  // ── App shell ────────────────────────────────────────────────
  'app.brand': 'LanzaMet',
  'app.description':
    'How the day looks in Lanzarote at a glance: weather, wind, sea and tides, place by place.',
  'app.skipLink': 'Skip to content',
  'app.home': 'LanzaMet — Home',

  'route.today': 'Today in Lanzarote',
  'route.zones': 'Places',
  'route.sea': 'Sea and tides',
  'route.plans': 'Where to go today?',
  'route.feedback': 'Help us',
  'route.legal': 'Legal and privacy',
  'route.notFound': 'Page not found',
  'route.title': '{page} · {brand}',

  // The suggestion is always shown in the language it offers.
  'langSuggest.label': 'Site language',
  'langSuggest.title': 'LanzaMet is also in English',
  'langSuggest.action': 'Read in English',
  'langSuggest.dismiss': 'No, thanks',

  'notFound.lead':
    "This address doesn't exist on LanzaMet. The link may be mistyped, or the page is gone.",
  'notFound.next': 'You can carry on here:',

  // ── For search engines: each page's title, description and main heading ──
  'seo.title.today': 'Lanzarote weather today: wind, sea and tides',
  'seo.title.zones': 'Lanzarote weather by area: today’s map',
  'seo.title.sea': 'Lanzarote tide times today: high tide, low tide and waves',
  'seo.title.plans': 'Sheltered beaches in Lanzarote today: where to go',
  'seo.description.today':
    'How the day looks in Lanzarote today: temperature, wind, sea and tides, area by area, in plain words. Hour by hour and 7 days ahead, no ads.',
  'seo.description.zones':
    'Compare the weather in Lanzarote’s 9 areas on a map: temperature, sky and wind from Famara to Playa Blanca, today and the next few days.',
  'seo.description.sea':
    'Estimated high and low tides for today and tomorrow, wave height and period, swell and water temperature in Lanzarote’s 9 areas.',
  'seo.description.plans':
    'Where in Lanzarote suits today: the least wind, the calmest sea or the best sunset, from each area’s forecast.',
  'seo.description.legal':
    'Privacy, terms of use and where LanzaMet’s data comes from: Open-Meteo, Météo-France, Copernicus and AEMET.',
  'seo.description.feedback':
    'Report a problem or suggest an improvement for LanzaMet, the weather and sea site for Lanzarote.',
  'seo.description.about':
    'Who makes LanzaMet and how each figure is worked out: models, sea points chosen area by area, estimated tides, calima and AEMET warnings.',
  'seo.heading.today': 'Lanzarote weather today',
  'seo.crumb.home': 'Home',
  // A place's two pages: its weather (/tiempo/:zona) and its sea (/mar/:zona).
  'seo.title.weatherZone': '{place} weather today, Lanzarote: wind and sea',
  'seo.title.seaZone': '{place} tide times and waves today, Lanzarote',
  'seo.description.weatherZone':
    'Forecast for {place} ({area}) today and tomorrow: temperature, wind and gusts, waves off its coast and estimated tide. Hour by hour and 7 days.',
  'seo.description.seaZone':
    'Estimated high and low tides in {place} ({area}), wave height and period, swell and water temperature, today and tomorrow.',
  'seo.heading.weatherZone': '{place} weather, Lanzarote',
  'seo.heading.seaZone': 'Tides and sea conditions in {place}',

  // ── About each place, at the end of its pages ───────────────
  'zone.about.title': 'About {place}',
  'zone.about.puerto-del-carmen':
    'The island’s main resort town, with Playa Grande facing south towards Fuerteventura.',
  'zone.about.arrecife':
    'The capital, on the seafront, between San Gabriel Castle and El Reducto beach.',
  'zone.about.playa-blanca':
    'At the southern tip, facing Fuerteventura across La Bocaina, with the Papagayo beaches close by.',
  'zone.about.costa-teguise':
    'On the east coast, open to the trade wind, with Las Cucharas beach and its windsurfing.',
  'zone.about.famara':
    'The great north-west beach beneath the Famara cliffs: waves and wind make it the surf beach.',
  'zone.about.la-santa': 'A village on the north-west coast, facing the El Quemao wave.',
  'zone.about.orzola': 'At the northern tip, the harbour the boats to La Graciosa leave from.',
  'zone.about.arrieta':
    'A fishing village on the east coast, with La Garita beach and Punta Mujeres next door.',
  'zone.about.el-golfo':
    'On the west coast, among volcanoes and black sand: one of the best places to watch the sunset.',
  'zone.fact.municipality': 'Municipality',
  'zone.fact.coast': 'Coast',
  'zone.fact.coast.value': 'Faces {dir}',
  'zone.fact.sea': 'The sea',
  'zone.fact.sea.value': 'Read offshore, {km} km out',
  'zone.fact.station': 'Readings',
  'zone.fact.station.value': 'AEMET station {station}',
  'zone.fact.station.none': 'No coastal station nearby',
  'zone.shared':
    'The weather model can’t tell {place} from {other}: you’ll see the same values. The sea of each is read separately.',
  'zone.nearby': 'Nearby',
  'zone.toSea': 'Tides and waves in {place}',
  'zone.toWeather': '{place} weather',

  // ── Wind (/viento) ──────────────────────────────────────────
  'seo.title.wind': 'Lanzarote wind today: gusts and where it blows least',
  'seo.description.wind':
    'Wind in Lanzarote now, area by area: speed, gusts and direction, hour by hour, and where it blows least today for the beach.',
  'windPage.title': 'Lanzarote wind today',
  'windPage.lead':
    'The island’s 9 areas, from least to most wind right now, with their gusts and the hours ahead.',
  'windPage.now':
    'Right now it blows least in {calm} ({calmKmh} km/h) and most in {windy} ({windyKmh} km/h).',
  'windPage.calmest': 'Where it’s least windy now',
  'windPage.calmestHint': 'From least to most, with the gusts of the next 24 h',
  'windPage.maxGust': 'Gusts up to {gust} km/h',
  'windPage.hoursHint': 'Pick an hour to see its wind',
  'windPage.hours': 'The wind hour by hour in {place}',
  'windPage.read': 'How to read the wind',
  'windPage.read.text':
    'The colour runs from the near-white of calm to the violet of very strong wind, in five steps of the Beaufort scale. Gusts are the strongest blows, above the average wind.',
  'windPage.range.below': 'Under {to} km/h',
  'windPage.range': '{from} to {to} km/h',
  'windPage.range.above': '{from} km/h or more',
  'windPage.tradeWind': 'The trade wind',
  'windPage.tradeWind.text':
    'Lanzarote’s wind almost always comes from the north-east: the trade wind. It tends to be stronger in summer and in the afternoon, and the south coast is more sheltered.',
  'today.windIsland': 'See the wind across the island',
  'seo.heading.sea': 'Tides and sea conditions in Lanzarote',
  'seo.heading.plans.place': ' in Lanzarote',
  'plans.heading.lead': 'Where to go today',

  // ── About (/sobre) ──────────────────────────────────────────
  'route.about': 'About LanzaMet',
  'settings.about.hint': 'Who makes it and how each figure is worked out.',
  'about.lead':
    'A free, ad-free site to see at a glance how the day looks in Lanzarote: the weather, the wind, the sea and the tides, area by area.',
  'about.who': 'Who makes it',
  'about.who.text': 'LanzaMet is a project conceived, designed and built by Fernando Montelongo.',
  'about.studio.member': 'Member of',
  'about.studio': 'A web design agency in Lanzarote.',
  'about.who.link': 'Fernando Montelongo on LinkedIn',
  'about.why': 'Why',
  'about.why.text':
    'Forecasts are usually tables of numbers for people who already know how to read them. LanzaMet puts them into words and compares the island’s areas, so you can quickly decide where to go. No accounts, no cookies and no tracking.',
  'about.method': 'How each figure is worked out',
  'about.method.forecast.label': 'The weather',
  'about.method.forecast':
    'The DWD ICON model through Open-Meteo, asked for at each area’s coordinates and updated every 30 minutes.',
  'about.method.sea.label': 'The sea',
  'about.method.sea':
    'Météo-France models. As the model doesn’t reach the shore, each area’s sea is read at an open-water point chosen by hand on the side its coast faces, 4 to 18 km out.',
  'about.method.tide.label': 'The tide',
  'about.method.tide':
    'Estimated from the model’s sea level. Compared with a harmonic prediction at Arrecife, it runs 24 to 37 minutes early. It isn’t an official table and isn’t for navigation.',
  'about.method.dust.label': 'Calima',
  'about.method.dust':
    'Dust in the air from the Copernicus service (CAMS), with an indicative threshold.',
  'about.method.official.label': 'Warnings and readings',
  'about.method.official':
    'Official AEMET warnings for the island and its coast, and readings from its stations. An area only shows “Measured” when a low-lying station is no more than 10 km away.',
  'about.limits': 'Its limits',
  'about.limits.text':
    'What you see are model forecasts, not guarantees. Some areas share a model cell and show the same values. Before swimming or going out to sea, check the flags and follow the lifeguards.',
  'about.more': 'Sources, licences and privacy, in detail',
  'about.feedback': 'Something to improve? Tell us',
  'about.credit': 'Kora Digital Solutions',
  'common.opensElsewhere': 'Opens on another website.',
  'about.updated': 'Last reviewed: 27 October 2026.',

  'nav.label': 'Main',
  'nav.today': 'Today',
  'nav.zones': 'Places',
  'nav.sea': 'Sea',
  'nav.plans': 'Where to go',
  'nav.feedback': 'Help us',
  'nav.settings': 'Settings',
  'nav.settingsDemo': 'Settings and demo',

  // ── Shared words and actions ─────────────────────────────────
  'common.retry': 'Try again',
  'common.refresh': 'Refresh',
  'common.close': 'Close',
  'common.backToNow': 'Back to now',
  'common.backToNow.short': 'Now',
  'common.seeAll': 'See all',
  'common.now': 'Now',
  'common.rightNow': 'Right now',
  'common.lanzarote': 'Lanzarote',
  'common.changePlace': ': change place',
  'common.favorite': 'Favourite: {name}',
  'common.favorite.add': 'Add {name} to favourites',
  'common.favorite.remove': 'Remove {name} from favourites',
  'common.value': '{^value}',
  'common.degrees': '{value}°',
  'common.celsius': '{value} °C',
  'common.metres': '{value} m',
  'common.and': '{a} and {b}',

  'day.today': 'Today',
  'day.tomorrow': 'Tomorrow',

  'duration.moment': 'a moment',
  'duration.minutes': '{m} min',
  'duration.hours': '{h} h',
  'duration.hoursMinutes': '{h} h {m} min',

  'time.hourShort': '{hour}:00',
  'time.window': '{^day}, {from} to {to}',
  'time.at': '{day} at {time}',

  // ── Errors ───────────────────────────────────────────────────
  'error.fallback': "We couldn't load this data.",
  'error.offline': "Can't reach {service}. Check your connection.",
  'error.busy': '{^service} is overloaded. Try again in a few minutes.',
  'error.down': "{^service} isn't responding right now.",
  'error.timeout': '{^service} is taking too long to respond.',
  'error.unreadable': "We couldn't read the data from {service}.",
  'error.provider': '{^service}: {reason}',
  'error.mismatch': "The response from {service} doesn't match the places requested.",
  'error.incomplete': 'The forecast arrived incomplete. Try again in a while.',
  'error.unknownPlace': "We don't have data for that place.",
  'error.connect': "We couldn't connect to {service}.",
  'service.weather': 'the weather service',
  'service.sea': 'the marine service',
  'service.air': 'the air quality service',
  'service.warnings': "AEMET's warning service",
  'service.observations': "AEMET's observation service",
  'service.places': 'the list of places',
  'service.tides': 'the tide service',

  // ── Places ───────────────────────────────────────────────────
  'area.norte': 'North',
  'area.este': 'East',
  'area.sur': 'South',
  'area.oeste': 'West',

  // One sentence about each place, for visitors (kept for place descriptions).
  'place.summary.puerto-del-carmen': 'A promenade of long beaches, sheltered from the trade wind.',
  'place.summary.arrecife': 'The capital: seafront, rock pools and El Reducto beach.',
  'place.summary.playa-blanca':
    'A promenade facing Fuerteventura, with water that is nearly always calm.',
  'place.summary.costa-teguise': 'Beaches open to the trade wind: windsurfing country.',
  'place.summary.famara': 'Six kilometres of sand beneath the Risco cliffs. Waves and wind.',
  'place.summary.la-santa': 'A fishing village on the lava, facing the El Quemao wave.',
  'place.summary.orzola': 'A fishing village facing La Graciosa, with white-sand coves.',
  'place.summary.arrieta':
    'A fishing village with La Garita beach, its harbour and Casa Juanita, the blue house.',
  'place.summary.el-golfo': 'A crater split by the sea, a black beach and the Green Lagoon.',

  // ── Sky and sun ──────────────────────────────────────────────
  'sky.day.despejado': 'Sunshine',
  'sky.day.poco-nuboso': 'Sun and some cloud',
  'sky.day.nuboso': 'Cloud and sunny spells',
  'sky.day.cubierto': 'Overcast',
  'sky.day.calima': 'Calima haze',
  'sky.day.lluvia': 'Showers',
  'sky.night.despejado': 'Clear skies',
  'sky.night.poco-nuboso': 'A few clouds',
  'sky.night.nuboso': 'Cloud and clear spells',
  'sky.night.cubierto': 'Overcast',
  'sky.night.calima': 'Calima haze',
  'sky.night.lluvia': 'Showers',

  'uv.bajo': 'Gentle sun',
  'uv.moderado': 'Moderate sun',
  'uv.alto': 'Strong sun',
  'uv.muy-alto': 'Very strong sun',
  'uv.extremo': 'Extreme sun',

  'sun.label': 'Sunrise and sunset',
  'sun.sunrise': 'Sunrise',
  'sun.sunset': 'Sunset',
  'sun.untilSunrise': 'Sunrise in {duration}',
  'sun.untilSunset': '{duration} of sunlight left',
  'sun.tomorrow': 'Sunrise tomorrow at {time}',
  'sun.down': 'The sun has set',
  'sun.dayLength': '{duration} of daylight',
  'sun.missing': "We don't have today's sunrise or sunset times for this place.",

  // ── Wind ─────────────────────────────────────────────────────
  'dir.N': 'north',
  'dir.NE': 'northeast',
  'dir.E': 'east',
  'dir.SE': 'southeast',
  'dir.S': 'south',
  'dir.SO': 'southwest',
  'dir.O': 'west',
  'dir.NO': 'northwest',
  'wind.from': 'from the {dir}',
  'wind.level.0.label': 'No wind',
  'wind.level.0.phrase': 'barely any wind',
  'wind.level.1.label': 'Light wind',
  'wind.level.1.phrase': 'a light breeze',
  'wind.level.2.label': 'Moderate wind',
  'wind.level.2.phrase': 'a moderate wind',
  'wind.level.3.label': 'Strong wind',
  'wind.level.3.phrase': 'a strong wind',
  'wind.level.4.label': 'Very strong wind',
  'wind.level.4.phrase': 'a very strong wind',
  'wind.scale.0': 'Calm',
  'wind.scale.1': 'Light',
  'wind.scale.2': 'Moderate',
  'wind.scale.3': 'Strong',
  'wind.scale.4': 'Very strong',
  'wind.title': 'Wind',
  'wind.strength': 'Strength: {scale}',
  'wind.gusts': 'gusts of {gust}',
  'wind.unit': 'km/h',
  'wind.more': '{^from} · {gusts}',
  'wind.labelFrom': '{label} {from}',
  'wind.withGusts': '{wind} with strong gusts',
  'wind.strongGusts': 'Strong gusts',
  'wind.detail': '{speed} km/h',
  'wind.detailGusts': '{speed} km/h, gusts of {gust}',
  'wind.trend.sube': 'picking up',
  'wind.trend.baja': 'easing off',
  'wind.tradeWind': 'trade wind',

  // ── Sea and tide ─────────────────────────────────────────────
  'sea.level.0.label': 'Flat as a mirror',
  'sea.level.0.phrase': 'a sea flat as a mirror',
  'sea.level.1.label': 'Calm sea',
  'sea.level.1.phrase': 'a calm sea',
  'sea.level.2.label': 'Some swell',
  'sea.level.2.phrase': 'some swell',
  'sea.level.3.label': 'Rough sea',
  'sea.level.3.phrase': 'a rough sea',
  'sea.level.4.label': 'Very rough sea',
  'sea.level.4.phrase': 'a very rough sea',
  'sea.waves.none': 'Barely any waves',
  'sea.waves.cm': 'Waves of about {cm} cm',
  'sea.waves.m': 'Waves of {m} m',
  'sea.water': 'Water at {temp} °C',
  'sea.swell': 'Swell {from}, {height} m every {period} s',
  'sea.swell.from': 'Coming {from}',
  'sea.swell.short': 'Short waves, from nearby wind',
  'sea.swell.mid': 'Medium waves',
  'sea.swell.long': 'Long waves, from far away',
  'sea.swell.numbers': '{height} m every {period} s',
  'sea.swell.detail': '{character} · {numbers}',
  'sea.swell.none': 'Hardly any',
  'sea.swell.none.text': 'No waves arriving from afar',
  'sea.wavesEvery': 'Every {period} s',
  'sea.waterFeel.cold': 'Cold',
  'sea.waterFeel.cool': 'Cool',
  'sea.waterFeel.pleasant': 'Pleasant',
  'sea.waterFeel.warm': 'Warm',

  'tide.kind.pleamar': 'High tide',
  'tide.kind.bajamar': 'Low tide',
  'tide.now.pleamar': 'High tide now',
  'tide.now.bajamar': 'Low tide now',
  'tide.subiendo': 'The tide is coming in',
  'tide.bajando': 'The tide is going out',
  'tide.next.at': '{kind} at {time}',
  'tide.next.around': '{kind} around {time}',

  // ── Verdicts: the moment in a few words ──────────────────────
  // Sentences
  'verdict.plain': '{sky} with {wind} in {place}.',
  'verdict.sunrise.sentence': '{sky} with {wind}. Sunrise at {time}.',
  'verdict.sunset.sentence': '{sky} with {wind}. Sunset at {time}.',
  'verdict.shade.sentence': '{sky} with {wind} in {place}. Find some shade and drink water.',
  // Hazards, said for the time of day
  'verdict.rain': 'Rain, for once',
  'verdict.rain.dawn': 'A wet start to the day',
  'verdict.rain.night': 'A rainy night',
  'verdict.rain.sentence': 'Showers in {place}. Better to plan something indoors.',
  'verdict.rain.night.sentence': 'Showers and {wind} in {place}.',
  'verdict.wind': "It's really blowing",
  'verdict.wind.dawn': 'A windy start to the day',
  'verdict.wind.night': 'A windy night',
  'verdict.wind.sentence': '{wind}. Best to find a sheltered beach.',
  'verdict.calima': 'A calima day',
  'verdict.calima.dawn': 'A hazy start to the day',
  'verdict.calima.night': 'A hazy night',
  'verdict.calima.sentence': 'Hazy sky and dry air in {place}. Water and shade.',
  'verdict.calima.night.sentence': 'Dry, dusty air in {place}.',
  'verdict.windRising': 'The wind is picking up',
  'verdict.windRising.sentence': 'Best to find a sheltered beach.',
  'verdict.waves': 'The waves are up',
  'verdict.waves.sentence': '{sea} in {place}: a day for surfing, not swimming.',
  // Night and small hours
  'verdict.smallHours.cool': 'Cool in the small hours',
  'verdict.smallHours.mild': 'Mild in the small hours',
  'verdict.smallHours.warm': 'Warm in the small hours',
  'verdict.night.cool': 'A cool night',
  'verdict.night.mild': 'A mild night',
  'verdict.night.warm': 'A warm night',
  'verdict.night.starry': 'A starry night',
  'verdict.night.cloudy': 'A cloudy night',
  // First light and sunset
  'verdict.dawn.clear': 'A clear dawn',
  'verdict.dawn.cloudy': 'A cloudy dawn',
  'verdict.dawn.cool': 'A cool start to the day',
  'verdict.dawn.mild': 'A mild start to the day',
  'verdict.dawn.warm': 'A warm start to the day',
  'verdict.sunset.clear': 'A clear sunset',
  'verdict.sunset.clouds': 'Sunset through the clouds',
  'verdict.sunset.grey': 'A grey evening',
  // Morning, midday and afternoon
  'verdict.hot': 'The heat is on',
  'verdict.strongSun': 'Fierce midday sun',
  'verdict.sunnyWindy': 'Sunny, but windy',
  'verdict.sunnyWindy.sentence':
    '{wind} in {place}. For lying on the sand, a sheltered beach is better.',
  'verdict.beach.today': 'A beach day today',
  'verdict.beach.tomorrow': 'A beach day tomorrow',
  'verdict.beach.later': 'A beach day',
  'verdict.beach.afternoon': 'An afternoon for the beach',
  'verdict.goodDay': 'A good day to get out',
  'verdict.goodAfternoon': 'A good afternoon to be out',
  'verdict.lookout': 'A perfect day for the views',
  'verdict.lookout.sentence': '{plain} A coast to look at, not to swim.',
  'verdict.grey': 'A grey, mild day',
  'verdict.grey.cool': 'A grey, cool day',
  'verdict.grey.warm': 'Grey but warm',
  'verdict.grey.sentence': '{sky} in {place}. A good time for a walk.',
  'verdict.cool': 'A cool day',
  'verdict.sunnySpells': 'The sun comes and goes',
  'verdict.calm': 'A quiet day',

  // ── The island and each place ────────────────────────────────
  'zone.skyCalm': '{sky}, calm',
  'zone.skyBreeze': '{sky}, breezy',
  'island.rain': 'Showers scattered across the island. Look for the clear spells.',
  'island.calima': 'Calima across the island: a whitish sky and dry air.',
  'island.calm': 'Calm across the island.',
  'island.northWindWaves': 'Wind and waves in the north. The south is sheltered.',
  'island.northWind': 'More wind in the north. The south is sheltered.',
  'island.southWind': 'This time the wind comes from the south. The north is calmer.',
  'island.northWindier': 'Windy across the island, and more so in the north.',
  'island.oceanWaves':
    'Waves of up to {height} m in the north and west. The south and east have the calmer sea.',
  'island.leeWaves':
    'Waves of up to {height} m in the south and east. The north and west have the calmer sea.',
  'island.windy': 'Windy across the island, with gusts of up to {gust} km/h.',
  'island.similar': 'Similar conditions across the island.',

  // ── The week ─────────────────────────────────────────────────
  'week.rain': 'Showers',
  'week.calimaHeat': 'Calima and heat',
  'week.calima': 'Calima',
  'week.overcast': 'Overcast',
  'week.cloudWind': 'Cloud and wind',
  'week.cloudSun': 'Cloud and sunny spells',
  'week.sunStrongWind': 'Sun and strong wind',
  'week.sunSomeWind': 'Sun and some wind',
  'week.sunBreeze': 'Sun and a breeze',
  'week.sunClouds': 'Sun and some cloud',
  'week.change.rainArrives': 'Rain on the way',
  'week.change.calimaArrives': 'Calima on the way',
  'week.change.calimaLeaves': 'The calima clears',
  'week.change.sunReturns': 'The sun returns',
  'week.change.moreWind': 'More wind',
  'week.change.lessWind': 'The wind eases',
  'week.change.warmer': 'Warmer',
  'week.change.cooler': 'Cooler',
  'week.min': 'low',
  'week.max': 'high',
  'week.meanWind': 'average wind',
  'week.head.wind': 'Avg. wind',
  'week.head.temps': 'High / low',
  // ── Choosing a day ────────────────────────────────────────────
  'dayPicker.title': 'Which day would you like to see?',
  'dayPicker.hint': "The weather, the sea and the island's zones switch to that day.",
  'dayPicker.change': ', choose another day',
  'sun.dayLength.full': 'A day with {duration} of daylight',
  'today.sun.day': 'Sunrise at {sunrise}, sunset at {sunset}.',
  'today.hours.day': '{^day}, hour by hour',
  'today.plans.tomorrow': 'Where to go tomorrow?',
  'today.plans.later': 'Where to go on {day}?',
  'today.noPlan.day': 'No clear plan that day',
  'today.details.day': '{^day} in detail',
  'hours.backTo': 'Back to {time}',
  'hours.labelDay': "The day's 24 hours. Use the arrow keys to move through them.",
  'seaPage.dayTitle': "{^day}'s tides",
  'seaPage.dayTitle.tomorrow': "Tomorrow's tides",
  'seaPage.dayLead': 'High tide at {high}; low tide at {low}.',
  'seaPage.dayLead.high': 'High tide at {high}.',
  'seaPage.dayLead.low': 'Low tide at {low}.',
  'seaPage.curve.day': 'The tide, hour by hour',
  'seaPage.seaTitle.day': 'The sea at {place}, {when}',
  'seaPage.when.tomorrow': 'tomorrow at midday',
  'seaPage.when.later': 'on {day} at midday',
  'share.when.later': 'on {day} at {time}',

  // ── Plans ────────────────────────────────────────────────────
  'plan.beach.title': 'Beach in {place}',
  'plan.beach.reason': '{sky}, {wind}.',
  'plan.beach.reasonSea': '{sky}, {wind} and {sea}.',
  'plan.beach.warning':
    '{reason} There is a coastal warning: swim only where there are lifeguards.',
  'plan.shelter.title': 'Out of the wind in {place}',
  'plan.shelter.reason':
    'The wind {from} barely gets there: {here} km/h, against {there} in {windiest}.',
  'plan.shelter.titleLess': 'Less wind in {place}',
  'plan.shelter.reasonLess':
    'The wind {from} loses strength there: {here} km/h, against {there} in {windiest}.',
  'plan.shelter.reasonGusts': 'Gusts of {here} km/h, against {there} in {windiest}.',
  'plan.calmSea.title': 'Calm water in {place}',
  'plan.calmSea.reason': '{waves} in the forecast: the calmest sea on the island.',
  'plan.sunset.title': 'Sunset in {place}',
  'plan.sunset.clear': 'The sun sets at {time} over a clear horizon.',
  'plan.sunset.clouds': 'The sun sets at {time} through a few clouds.',
  'plan.walk.title': 'A walk in {place}',
  'plan.walk.morning': 'Early on, at {temp} °C with the sun still gentle.',
  'plan.walk.evening': "At {temp} °C with the sun low, it's a pleasant walk.",
  'plan.surf.title': 'Waves in {place}',
  'plan.surf.reason': '{waves} and wind {from}: for those who already surf.',

  // ── Today ────────────────────────────────────────────────────
  'today.region': 'The weather now',
  'today.temperature': 'Temperature: ',
  'today.clock.island': 'In Lanzarote',
  'today.clock.zone': 'Canary Islands time',
  'today.todayRange': 'High {max}° · low {min}°',
  'today.settings': 'Settings and data sources',
  'today.demo': 'Demo',
  'today.demoSettings': 'Fictitious data: open the demo settings',
  'today.unknown': "We can't tell what today is like",
  'today.sun.rises': 'Sunrise at {time}, in {duration}.',
  'today.sun.sets': 'Sunset at {time}, in {duration}.',
  'today.loading': 'Loading the weather',
  'today.stale': "We couldn't update. Here is the latest data we have.",
  'today.nowTitle': '{moment}: wind, sea and tide',
  'today.hours': 'Next hours',
  'today.plans': 'Where to go today?',
  'today.noPlan': 'No clear plan today',
  'today.noPlan.text': "The weather isn't playing along anywhere. Have a look at the coming days.",
  'today.compareFailed': "We couldn't compare the places",
  'today.details': 'Today in detail',
  'today.days': 'Next days',

  // ── Sharing the weather ──────────────────────────────────────
  'share.button': 'Share the weather in {name}',
  'share.button.later': 'Share the forecast for {name}',
  'share.preparing': 'Preparing the image…',
  'share.text.now': "Here's the weather in {place} {emoji}.",
  'share.text.later': "Here's the forecast for {place} {when} {emoji}.",
  'share.text.link': '{text} Explore the full Lanzarote forecast here: {url}',
  'share.when.now': 'right now',
  'share.when.today': 'today at {time}',
  'share.when.tomorrow': 'tomorrow at {time}',
  'share.card.forecast': 'Forecast',
  'share.card.feels': 'Feels like {temp}°',
  'share.card.range': 'High {max}° · low {min}°',
  'share.card.tide.estimate': '{next} · estimated',
  'share.card.tagline': 'Weather and sea in Lanzarote',
  'share.card.credit': 'Forecast by Open-Meteo.com',
  'share.card.alt': 'The weather in {place}, {when}: {temp}°. {headline}.',
  'share.sheet.title': 'Share the weather',
  'share.sheet.intro':
    "This browser can't attach the image when sharing. Download or copy it and add it to your message.",
  'share.sheet.ready': 'The image is ready. Choose how to send it.',
  'share.sheet.failed': "We couldn't prepare the image. You can still share the text.",
  'share.sheet.message': 'Message',
  'share.action.share': 'Share the image',
  'share.action.download': 'Download the image',
  'share.action.copyImage': 'Copy the image',
  'share.action.copyText': 'Copy the text',
  'share.action.copyTextLink': 'Copy the text and link',
  'share.action.textOnly': 'Share the text only',
  'share.action.whatsapp': 'Send the text on WhatsApp',
  'share.action.whatsapp.hint': 'WhatsApp only gets the text: attach the image yourself.',
  'share.copied.image': 'Image copied',
  'share.copied.text': 'Text copied',
  'share.copyFailed': "Couldn't copy",

  'fact.feels': 'Feels like',
  'fact.feels.same': '{temp} °C, just what the thermometer says',
  'fact.feels.sun': '{temp} °C: the sun makes it feel warmer',
  'fact.feels.mild': '{temp} °C: it feels milder than it reads',
  'fact.feels.wind': '{temp} °C: the wind cools things down',
  'fact.uv': 'Sun',
  'fact.uv.window': '{uv} from {from} to {to}. Protect yourself.',
  'fact.uv.rest': '{uv} for the rest of the day.',
  'fact.uv.day': '{uv} all day.',
  'fact.uv.night': 'No more sun until tomorrow.',
  'fact.water': 'Water',
  'fact.observed': 'Measured',
  'fact.observed.calm': 'barely any wind',
  'fact.observed.wind': 'wind {from} at {speed} km/h',
  'fact.observed.source': '{station} (AEMET), at {time}',
  'fact.webcam': 'Live',

  // ── Live cameras ─────────────────────────────────────────────
  'webcam.live': 'Live',
  'webcam.watch': 'Watch {view} live',
  'webcam.detail': ': {view}, camera by {provider} ({place}). Opens on another website.',

  'conditions.wind.hours': 'See the wind hour by hour',
  'conditions.sea.none': 'No sea forecast',
  'conditions.sea.none.text': "This place doesn't have marine data yet.",
  'conditions.sea.error': 'No sea data right now',
  'conditions.sea.error.text': "We couldn't load it.",
  'conditions.tide.next': '{next} · in {until}',
  'conditions.tide.estimate': 'estimate',
  'conditions.tide.none': 'No tide data',
  'conditions.tide.none.text': 'There is no tide forecast or estimate for this place.',
  'conditions.tide.error': 'No tide data right now',
  'conditions.tide.error.text': "We couldn't load it.",

  'hours.label': 'Next 24 hours. Use the arrow keys to move through them.',
  'hours.cellDetail': '{sky}, {wind}',
  'hours.hint': 'Pick an hour to see it above',
  'hours.wind': 'Wind',
  'hours.previous': 'Earlier hours',
  'hours.next': 'Later hours',

  // ── Location picker ──────────────────────────────────────────
  'picker.title': 'Choose a place',
  'picker.search': 'Search for a town or municipality',
  'picker.searchLabel': 'Search places',
  'picker.favorites': 'Your places',
  'picker.previous': 'Previous places',
  'picker.next': 'More favourite places',
  'picker.error': "We couldn't load the places",
  'picker.noMatch': 'No place matches',
  'picker.noMatch.text': 'Try the name of a town, a beach or a municipality.',

  // ── Settings ─────────────────────────────────────────────────
  'settings.title': 'Settings',
  'settings.titleDemo': 'Settings and demo',
  'settings.language': 'Language',
  'settings.appearance': 'Appearance',
  'settings.theme.auto': 'Follow the sun',
  'settings.theme.auto.hint': "Light by day, dark by night, with the place's own sun.",
  'settings.theme.light': 'Light',
  'settings.theme.dark': 'Dark',
  'settings.legal.hint': 'Where the data comes from, privacy and terms of use.',
  'settings.feedback.hint': 'Report a problem or suggest an improvement.',
  'settings.more': 'More',

  // ── Legal and privacy (/legal) ──────────────────────────────
  'legal.lead':
    'What data LanzaMet uses, where it comes from and the terms on which you can use it.',
  'legal.updated': 'Last reviewed: 24 October 2026.',
  'legal.privacy': 'Privacy',
  'legal.privacy.summary':
    'LanzaMet has no accounts or sign-up, uses no cookies and carries no advertising, analytics or tracking tools.',
  'legal.privacy.location':
    "We don't use your location. The weather is requested for the whole island at once, so not even the place you're looking at leaves your device.",
  'legal.privacy.device':
    'Your device, and only your device, keeps the language, the appearance, the chosen place and your favourites, the latest copy of the weather data and whether you have installed the site, with a count of visits so as not to insist. None of it is ever sent anywhere.',
  'legal.privacy.offline':
    'The site also keeps a copy of itself so it opens quickly and works offline.',
  'legal.privacy.erase':
    "You can erase all of it whenever you like by clearing this site's data in your browser settings.",
  'legal.privacy.servers':
    "The data comes from our server, hosted on Cloudflare; if it doesn't answer, your browser asks Open-Meteo directly. As with any website, these services see technical connection data, such as the IP address and the browser, which they need to work and to protect themselves from abuse.",
  'legal.privacy.share':
    'When you share the weather, the image is created on your device and you send it yourself, with the app you choose.',
  'legal.privacy.feedback': 'If you write to us from Help us',
  'legal.terms': 'Terms of use',
  'legal.terms.free':
    'LanzaMet is free and is there to tell you about the weather and the sea in Lanzarote. You need no account to use it.',
  'legal.terms.asIs':
    'The information is provided as is, with no guarantee that it is accurate, complete or always available. Forecasts and the tide are model estimates and can be wrong.',
  'legal.terms.responsibility':
    "Don't use it as the only basis for safety decisions, for navigation or for risky activities. We accept no liability for any damage arising from its use.",
  'legal.terms.thirdParty':
    'The data belongs to its sources and is used under their licences, credited on this page. Links to other websites lead to sites we do not control.',
  'legal.terms.changes':
    'We may change the site or these terms, or stop offering it, at any time. The terms that apply are always the ones on this page.',
  'legal.terms.language':
    'These texts are in Spanish and in English. Should the two ever differ, the Spanish version prevails.',
  'legal.contact': 'Contact',
  'legal.contact.text':
    'For any question about these texts or about your data, write to us from Help us.',
  'legal.contact.link': 'Go to Help us',
  'legal.sources': 'Where the data comes from',
  'legal.source.forecast': 'Weather forecast',
  'legal.source.forecast.text': 'DWD ICON model. CC BY 4.0 licence. Updated every 30 minutes.',
  'legal.source.sea': 'Waves, water and tide',
  'legal.source.sea.text':
    "Open-Meteo Marine, Météo-France models, in open water off each place. The tide is the model's estimate, not an official table: don't use it for navigation.",
  'legal.source.dust': 'Calima',
  'legal.source.dust.text':
    'Airborne dust from Copernicus CAMS, via Open-Meteo. Contains modified Copernicus Atmosphere Monitoring Service information.',
  'legal.source.warnings': 'Official warnings',
  'legal.source.warnings.text': 'Meteoalerta plan. {status}.',
  'legal.source.observations': 'Station measurements',
  'legal.source.observations.text': 'AEMET OpenData. {status}.',
  'legal.source.map': 'Island map',
  'legal.source.map.credit': 'OpenStreetMap contributors',
  'legal.source.map.text':
    'ODbL licence. Coastline simplified and bundled with the site: never fetched live.',
  'legal.source.webcams': 'Live cameras',
  'legal.source.webcams.text':
    'Links to public cameras run by {providers}. They open on their own websites, which we do not control, and may be off or show something else.',
  'legal.status.ready': 'Connected',
  'legal.status.error': 'No connection right now',
  'legal.status.unavailable': 'Not available in this installation',
  'legal.status.noKey': 'Waiting for AEMET credentials',
  'legal.status.checking': 'Checking…',
  'legal.disclaimer':
    'These are forecasts and warnings, not guarantees: before swimming or going out to sea, check the flags and follow lifeguards and the authorities.',

  // ── Installing the web as an app ────────────────────────────
  'install.group': 'Quick access',
  'install.option.title.mobile': 'Add it to your home screen',
  'install.option.title.desktop': 'Keep it handy on your computer',
  'install.option.hint.mobile': 'With its own icon, among your apps. No app store.',
  'install.option.hint.desktop': 'As an app in its own window, or as a bookmark.',
  'install.option.hint.desktop.prompt': 'In its own window, with its own icon, like an app.',
  'install.option.installed': "It's already installed",
  'install.option.installed.mobile': 'Open it from your home screen.',
  'install.option.installed.desktop': 'Open it from your desktop or apps menu.',
  'install.action.install': 'Install',
  'install.action.how': 'Show me how',
  'install.action.more': 'See other ways',
  'install.done': "Installed. You'll find it with your apps.",

  'install.guide.title.mobile': 'Add to home screen',
  'install.guide.title.desktop': 'Keep LanzaMet handy',
  'install.guide.preview.mobile': "How it'll look among your apps",
  'install.guide.preview.desktop': "How it'll look on your computer",
  'install.guide.device': 'Instructions for',
  'install.device.ios': 'iPhone or iPad',
  'install.device.android': 'Android',
  'install.device.desktop': 'Computer',
  'install.guide.installed': "It's already installed on this device.",
  'install.guide.prompt': 'Your browser can install it right now.',
  'install.guide.prompt.menu': 'You can also do it from the browser menu.',
  'install.guide.note':
    'Same website, free and no app store: it updates itself and takes up hardly any space.',

  'install.ios.intro':
    "Safari doesn't install websites with a button: it's done from its Share menu.",
  'install.ios.inApp':
    "You're viewing the site inside another app. Open it in Safari and add it from there.",
  'install.ios.share': 'Tap "Share"',
  'install.ios.share.safari':
    "In Safari's toolbar. If you can't see it, tap the three-dots button first.",
  'install.ios.share.other': "In the address bar or the browser's menu.",
  'install.ios.add': 'Choose "Add to Home Screen"',
  'install.ios.add.hint': 'If it isn\'t there, scroll the list up or tap "View More".',
  'install.ios.confirm': 'Tap "Add"',
  'install.step.done': 'The icon will appear with your apps.',

  'install.android.intro': 'Your browser does it from its menu.',
  'install.android.inApp':
    "You're viewing the site inside another app. Open it in your browser and add it from there.",
  'install.android.menu': 'Open the browser menu',
  'install.android.menu.dots': "It's the three-dots button next to the address.",
  'install.android.menu.samsung': "It's the three-lines button, bottom right.",
  'install.android.add': 'Choose "Install app" or "Add to Home screen"',
  'install.android.add.samsung': 'Choose "Add page to", then "Home screen"',
  'install.android.confirm': 'Confirm with "Install" or "Add"',

  'install.desktop.app': 'As an app',
  'install.desktop.app.text':
    'Opens in its own window, with its own icon, without tabs or an address bar.',
  'install.desktop.chromium': 'Click the install icon',
  'install.desktop.chromium.hint':
    'At the end of the address bar. If you can\'t see it, look in the browser menu under "Save and share".',
  'install.desktop.edge.hint':
    'In the address bar. If you can\'t see it, look in the browser menu under "Apps".',
  'install.desktop.safari': 'Choose "File" › "Add to Dock"',
  'install.desktop.safari.hint': "In Safari's menu bar, on macOS Sonoma or later.",
  'install.desktop.firefox': "Firefox doesn't install websites as apps",
  'install.desktop.firefox.hint':
    'You can with Chrome or Edge, or with Safari on a Mac. Or bookmark it.',
  'install.desktop.generic': 'From your browser',
  'install.desktop.generic.hint':
    'In Chrome and Edge, with the install icon in the address bar. In Safari on a Mac, from "File" › "Add to Dock".',
  'install.desktop.bookmark': 'As a bookmark',
  'install.desktop.bookmark.text': 'Stays in your browser with your other sites, one click away.',
  'install.desktop.bookmark.press': 'Press',
  'install.desktop.bookmark.or': 'or',
  'install.desktop.shortcut':
    'For a desktop shortcut, drag the icon to the left of the web address onto your desktop.',

  'install.invite.label': 'Install LanzaMet',
  'install.invite.title': 'Keep LanzaMet handy',
  'install.invite.text.mobile': 'Add it to your home screen and open it like an app.',
  'install.invite.text.desktop': 'Install it and open it in its own window, like an app.',
  'install.invite.dismiss': 'Not now',

  // ── Official warnings and credits ────────────────────────────
  'warning.region': 'Official weather warnings',
  'warning.title': '{^level} warning: {phenomenon}',
  'warning.level.amarillo': 'yellow',
  'warning.level.naranja': 'orange',
  'warning.level.rojo': 'red',
  'warning.area.island': 'Lanzarote',
  'warning.area.coast': 'Lanzarote coast',
  'warning.until.today': 'In force until {time}',
  'warning.until.tomorrow': 'In force until tomorrow at {time}',
  'warning.until.weekday': 'In force until {weekday} at {time}',
  'warning.source': 'Official warnings from',
  'warning.phenomenon.AT': 'high temperatures',
  'warning.phenomenon.BT': 'low temperatures',
  'warning.phenomenon.CO': 'coastal',
  'warning.phenomenon.NE': 'snow',
  'warning.phenomenon.NI': 'fog',
  'warning.phenomenon.PR': 'rain',
  'warning.phenomenon.TO': 'thunderstorms',
  'warning.phenomenon.VI': 'wind',
  'warning.phenomenon.VS': 'airborne dust',
  'warning.phenomenon.DU': 'airborne dust',
  'warning.phenomenon.GL': 'gale',
  'warning.phenomenon.OL': 'heatwave',

  'credit.weather': 'DWD ICON model forecast, from',
  'credit.sea': 'Waves and estimated tide from Météo-France models, via',
  'credit.island': 'Forecast for each place, from',
  'credit.demo': 'Fictitious demo data',
  'credit.fetched': '· fetched at {time}',
  'credit.licenceUrl': 'https://creativecommons.org/licenses/by/4.0/deed.en',

  // ── Zones ────────────────────────────────────────────────────
  'zones.title': 'Lanzarote, place by place',
  'zones.error': "We couldn't load the places",
  'zones.loading': 'Loading places',
  'zones.map': 'Map of the island',
  'zones.legend.good': 'Good day',
  'zones.legend.fair': 'So-so',
  'zones.legend.poor': 'Better another plan',
  'zones.calm': 'Barely any wind on the island',
  'zones.wind': 'Wind {from}',
  'zones.openDay': 'See the day',
  'zones.all': 'All places',

  // ── Sea ──────────────────────────────────────────────────────
  'seaPage.next': '{next}, in {until}.',
  'seaPage.noTide.title': 'No tide data for {place}',
  'seaPage.noTide.text': 'There is no tide forecast or estimate for this place.',
  'seaPage.tideError': 'No tide data right now',
  'seaPage.curve': "Today's tide",
  'seaPage.curveNow': 'Now · {time}',
  'seaPage.extremes': 'High and low tides',
  'seaPage.extremesEstimated': 'High and low tides (estimated)',
  'seaPage.source.station': 'Tide gauge: {name}.',
  'seaPage.source.reference': 'Reference prediction: {name}.',
  'seaPage.source.demo': 'Fictitious data.',
  'seaPage.noTideHere': 'This place has no tide forecast',
  'seaPage.nearest': 'The nearest place with data is {place}.',
  'seaPage.goNearest': 'See the tide in {place}',
  'seaPage.tideLoadError': "We couldn't load the tide",
  'seaPage.seaTitle': 'The sea in {place}',
  'seaPage.offshore':
    "The model's forecast for open water, about {km} km from the place. Waves at the shore may be different.",
  'seaPage.seaNone': 'No sea forecast',
  'seaPage.seaNone.text': 'The marine model has no data for this place.',
  'seaPage.seaError': "We couldn't load the state of the sea",
  'seaPage.calmest': 'Where the sea is calmest',
  'seaPage.facet.waves': 'Waves',
  'seaPage.facet.swell': 'Swell',
  'seaPage.facet.water': 'Water',
  'seaPage.waterNone': 'No reading',
  'seaPage.calmestHint': 'From the fewest waves to the most, as forecast',

  // ── Plans page ───────────────────────────────────────────────
  'plans.lead':
    "Suggestions based on each place's forecast. They are a guide, not a guarantee: at sea, follow the flags and the lifeguards.",
  'plans.leadDemo':
    "Suggestions based on each place's weather. In this version they are examples with fictitious data.",
  'plans.more': 'More ideas',
  'plans.now': 'Now in {place}',
  'plans.loading': 'Loading suggestions',
  'plans.zones.title': 'Each area right now',
  'plans.zones.hint':
    'From the most sheltered to the one with the most wind or waves. Tap one to see its day.',
  'plans.zones.place': 'Area',
  'plans.zones.wind': 'Wind',
  'plans.zones.sea': 'Sea',
  'plans.zones.water': 'Water',
  'plans.zones.waves': '{height} m',
  'plans.zones.sea.0': 'Flat',
  'plans.zones.sea.1': 'Calm',
  'plans.zones.sea.2': 'Some swell',
  'plans.zones.sea.3': 'Rough',
  'plans.zones.sea.4': 'Very rough',
  'plans.zones.temp': '{temp}°',
  'plans.zones.none': 'No data',
  'plans.zones.windHours': 'Each area’s wind, hour by hour',
  'plans.guide.title': 'Where to go when it’s windy',
  'plans.guide.answer':
    'Usually, the south: Playa Blanca, the Papagayo beaches and Puerto del Carmen. Lanzarote’s wind is mostly the trade wind from the north-east, and the island itself shelters that coast. But not every day is the same:',
  'plans.guide.today': 'Today',
  'plans.guide.label.better': 'Best',
  'plans.guide.label.windier': 'Windiest',
  'plans.guide.label.calmerSea': 'Calmest sea',
  'plans.guide.label.bigWaves': 'Big waves',
  'plans.guide.label.goodFor': 'A good day for',
  'plans.guide.alisio.title': 'North-easterly trade wind',
  'plans.guide.alisio.when': 'The usual one, especially in summer and in the afternoon.',
  'plans.guide.alisio.better': 'Playa Blanca, Papagayo and Puerto del Carmen.',
  'plans.guide.alisio.windier': 'Costa Teguise, Famara and Órzola.',
  'plans.guide.swell.title': 'Northerly swell',
  'plans.guide.swell.when':
    'Mostly in winter: big Atlantic waves arrive even when there’s no wind.',
  'plans.guide.swell.calmer': 'Playa Blanca, Puerto del Carmen and Arrecife.',
  'plans.guide.swell.waves': 'Famara, La Santa and Órzola.',
  'plans.guide.south.title': 'Southerly or easterly wind',
  'plans.guide.south.when': 'A few days a year, often with calima.',
  'plans.guide.south.better': 'Famara and La Santa.',
  'plans.guide.south.windier': 'Puerto del Carmen, Arrecife and Costa Teguise.',
  'plans.guide.calm.title': 'Calm all over the island',
  'plans.guide.calm.when': 'Light wind everywhere.',
  'plans.guide.calm.goodFor':
    'Famara, Costa Teguise and Arrieta, which usually get the wind with the trades.',
  'plans.guide.note':
    'This is what usually happens, not a promise: the wind changes from one cove to the next. The table above shows each area right now.',

  // ── Feedback ─────────────────────────────────────────────────
  'feedback.lead':
    'If something breaks or you can think of a way to make the site more useful, tell us. We read every message.',
  'feedback.form': 'Feedback form',

  'feedback.kind.legend': 'What would you like to tell us?',
  'feedback.kind.bug': 'Bug',
  'feedback.kind.bug.hint': 'Something fails or looks wrong',
  'feedback.kind.suggestion': 'Suggestion',
  'feedback.kind.suggestion.hint': "Something new you'd like to see",
  'feedback.kind.improvement': 'Improvement',
  'feedback.kind.improvement.hint': 'Something that exists, but better',
  'feedback.kind.other': 'Other',
  'feedback.kind.other.hint': 'Anything else',

  'feedback.message.label': 'Your message',
  'feedback.message.limits': 'Between {min} and {max} characters.',
  'feedback.message.count': '{count} of {max} characters',
  'feedback.message.counter': '{count}/{max}',
  'feedback.message.placeholder.none': "Choose what it's about above, then tell us here.",
  'feedback.message.placeholder.bug':
    'What happened, on which screen, and what you expected to see.',
  'feedback.message.placeholder.suggestion': "What you'd like to find and how it would help you.",
  'feedback.message.placeholder.improvement': "What you'd change and why.",
  'feedback.message.placeholder.other': "Whatever you'd like to tell us.",

  'feedback.email.label': 'Email (optional)',
  'feedback.email.placeholder': 'name@example.com',
  'feedback.email.hint': 'Only to reply to you. Never for anything else.',
  'feedback.honeypot': 'Leave this field empty',

  'feedback.invalid.kind': 'Choose what you would like to tell us.',
  'feedback.invalid.messageEmpty': 'Write your message.',
  'feedback.invalid.messageShort': 'Tell us a little more: at least {min} characters.',
  'feedback.invalid.messageLong': '{n} characters over the limit. Try to shorten it.',
  'feedback.invalid.email': "That email doesn't look right. Check it or leave it blank.",
  'feedback.invalid.emailLong': 'That email is too long.',

  'feedback.submit': 'Send',
  'feedback.sending': 'Sending…',

  'feedback.failed': 'Not sent',
  'feedback.failed.not-configured':
    "Sending feedback isn't switched on in this version of the site yet. Your message is still here.",
  'feedback.failed.offline':
    "Can't reach the sending service. Check your connection and try again.",
  'feedback.failed.timeout':
    'The sending service is taking too long to answer. Try again in a moment.',
  'feedback.failed.rate-limited':
    'The sending service is getting too many messages. Try again in a few minutes.',
  'feedback.failed.too-soon': 'Wait {wait} and try again.',
  'feedback.failed.duplicate':
    'This exact message has already reached us from here. To add something, change it a little.',
  'feedback.failed.rejected':
    "The sending service didn't accept the message. Check the text and try again.",
  'feedback.failed.unavailable':
    "The sending service didn't confirm it received the message, so we don't count it as sent. Try again in a while.",
  'feedback.failed.kept': 'Your message is still here.',

  'feedback.notConfigured': 'Sending not switched on yet',
  'feedback.notConfigured.text':
    "This version of the site has no receiving service set up, so the form can't send anything yet.",

  'feedback.sent': 'Got it, thank you!',
  'feedback.sent.withEmail': "Your message has arrived. If needed, we'll write to you at {email}.",
  'feedback.sent.noEmail':
    "Your message has arrived. You didn't leave an email, so we won't be able to reply.",
  'feedback.sent.again': 'Send more feedback',

  'feedback.privacy': 'How we handle your data',
  'feedback.privacy.what':
    "We send the kind of feedback, your message and the site's language, and your email only if you type it. Never your location, your places or device data.",
  'feedback.privacy.who':
    'Messages are received by {provider}, an external service that forwards them to us by email. It may keep a copy for a while, under its own terms.',
  'feedback.privacy.technical':
    'Like any online service, the receiving one sees connection data, such as your IP address and browser, and may use it, for instance, to stop spam.',
  'feedback.privacy.use':
    "We use messages only to fix bugs and improve the site, and your email only to reply. We don't use it for advertising or share it with anyone.",
  'feedback.privacy.content': "Don't put personal details you don't need to in your message.",
  'feedback.privacy.device':
    'On this device we only keep when you sent your last messages and a fingerprint of the last one (not its text), to prevent repeated submissions.',
  'feedback.privacy.providerLink': 'Web3Forms privacy policy',
  'feedback.privacy.erase':
    'If you left your email and want your message deleted, ask us in a new message from that same email.',

  // ── Widget for other websites (/widget/{zona}) and its page (/en/for-your-website) ──
  'widget.title': '{place} weather',
  'widget.at': 'At {time}',
  'widget.wind': '{wind} · {speed} km/h',
  'widget.sea': '{waves} · {water}',
  'widget.more': 'Full forecast on LanzaMet',
  'widget.unavailable': "The forecast isn't available right now.",
  'widget.embed.credit': '{place} weather by',
  'route.widget': 'Your place’s weather, on your website',
  'seo.title.widget': 'Free Lanzarote weather widget for your website',
  'seo.description.widget':
    'Add the weather and sea of your part of Lanzarote to your website: a free card with no ads or cookies that updates itself. Choose the place and copy the code.',
  'widget.page.lead':
    'A card with your place’s weather and sea that updates itself, for holiday lets, schools, bars or any website. Free, with no ads, no cookies and no sign-up.',
  'widget.page.options': 'Choose your card',
  'widget.page.zone': 'Place',
  'widget.page.lang': 'Language',
  'widget.page.theme': 'Appearance',
  'widget.page.theme.auto': 'Match the device',
  'widget.page.theme.light': 'Light',
  'widget.page.theme.dark': 'Dark',
  'widget.page.preview': 'Preview',
  'widget.page.previewLabel': 'Preview of the card',
  'widget.page.code': 'Code for your website',
  'widget.page.code.help':
    'Paste it into your website’s HTML editor (WordPress, Wix, Squarespace…), wherever you want it to appear.',
  'widget.page.copy': 'Copy the code',
  'widget.page.copyLink': 'Copy the link',
  'widget.page.copied': 'Copied',
  'widget.page.copyFailed': "Couldn't copy it: select it and copy it by hand.",
  'widget.page.link': 'No website? Your place’s link',
  'widget.page.link.help':
    'For a guest guide, a PDF or a message: it leads to the place’s forecast, always up to date.',
  'widget.page.notes': 'Good to know',
  'widget.page.note.updates':
    'It updates itself every few minutes, with the same data and the same verdict as LanzaMet.',
  'widget.page.note.privacy':
    'It uses no cookies or scripts, and collects nothing from the people who visit your website.',
  'widget.page.note.size': 'It is 320 × 210 px. You can make it 280 to 480 px wide.',
  'widget.page.note.credit':
    'Below it there is a line with LanzaMet’s name. We’d be grateful if you kept it: that’s how others find it.',
  'about.widget': 'Got a website? Add your place’s weather',

  // ── Demo build only ──────────────────────────────────────────
  'demo.intro':
    'This version uses fictitious data. Change the scenario or the time to see how the interface responds to other days on the island.',
  'demo.scenario': 'Scenario',
  'demo.time': 'Time on the island',
  'demo.time.now': 'Now',
  'demo.time.sunrise': 'Sunrise',
  'demo.time.noon': 'Midday',
  'demo.time.sunset': 'Sunset',
  'demo.time.night': 'Night',
  'demo.network': 'Simulate the connection',
  'demo.slow': 'Slow connection',
  'demo.slow.hint': 'To see the loading states.',
  'demo.fail': 'Service failure',
  'demo.fail.hint': 'To see how an error is reported.',
  'demo.scenario.alisio': 'Autumn trade wind',
  'demo.scenario.alisio.text':
    'Sun, a north-easterly trade wind and waves in the north. The south, calm.',
  'demo.scenario.calma': 'Dead calm',
  'demo.scenario.calma.text':
    'Barely any wind, a sea flat as a mirror and heat. A beach day all over the island.',
  'demo.scenario.ventoso': 'Strong trade wind',
  'demo.scenario.ventoso.text':
    'Strong north-easterly wind and a rough sea. Time to look for shelter in the south.',
  'demo.scenario.calima': 'Calima',
  'demo.scenario.calima.text': 'Saharan dust, a whitish sky and dry heat with an easterly wind.',
  'demo.scenario.borrasca': 'South-westerly storm',
  'demo.scenario.borrasca.text':
    'Cloud, showers and a south-westerly wind: this time the south gets the swell.',
};
