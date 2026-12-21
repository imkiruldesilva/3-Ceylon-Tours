import 'dotenv/config';
import { db, initSchema, getSetting, setSetting } from './db.js';
import { hashPassword } from './auth.js';

const DEFAULT_SETTINGS = {
  business_name: '3 Ceylon Tours',
  tagline: 'Private Chauffeur-Guided Journeys Across Sri Lanka',
  location: 'Galle, Sri Lanka',
  whatsapp_display: '+94 76 402 9705',
  whatsapp_number: '94764029705',
  email: 'Info3ceylontours@gmail.com',
  instagram_url: 'https://www.instagram.com/3ceylontours/',
  tripadvisor_url:
    'https://www.tripadvisor.com/Attraction_Review-g297896-d34309567-Reviews-3_Ceylon_Tours-Galle_Galle_District_Southern_Province.html',
  facebook_url: '',
  youtube_url: '',

  hero_heading: 'DISCOVER THE MAGIC OF SRI LANKA',
  hero_subheading: 'Your Journey, Our Passion. Experience Sri Lanka Beyond Expectations.',
  hero_images: [
    '/images/hero/hero-sigiriya.jpg',
    '/images/hero/hero-ella-train.jpg',
    '/images/hero/hero-tea.jpg',
    '/images/hero/hero-coast.jpg',
    '/images/hero/hero-wildlife.jpg',
  ],

  section_backgrounds: {
    welcome: '/images/destinations/galle-fort.jpg',
    why_us: '/images/hero/hero-tea.jpg',
    tailor_made: '/images/destinations/ella.jpg',
    experiences: '/images/hero/hero-coast.jpg',
    reviews: '/images/destinations/sigiriya.jpg',
    contact: '/images/destinations/mirissa.jpg',
  },

  welcome_title: 'Welcome to 3 Ceylon Tours',
  welcome_subtitle: 'Curated from Galle, Sri Lanka for Discerning World Travellers',
  welcome_body:
    'Based in the historic coastal city of Galle, 3 Ceylon Tours crafts deeply personal journeys across the pearl of the Indian Ocean. From misty central tea estates and UNESCO-listed rock fortresses to wild leopard country and golden southern bays, every itinerary is thoughtfully paced, privately guided, and shaped around the way you love to travel.',

  about_content: {
    hero_title: 'Our Story & Passion for Sri Lanka',
    hero_subtitle: 'Thoughtful hospitality rooted in Galle on Sri Lanka’s storied southern coast.',
    intro:
      '3 Ceylon Tours is a dedicated Sri Lankan travel company headquartered in Galle, created to introduce international guests to the true warmth, diversity, and natural wonder of our island home.',
    story:
      'Every traveller arrives in Sri Lanka with a different dream—some come seeking ancient stone citadels and sacred temples, others come for wild elephants roaming open plains, scenic hill-country railways, surf breaks, or slow afternoons beside turquoise bays. We founded 3 Ceylon Tours to move beyond rushed group checklists and instead design calm, flexible private journeys shaped around real local insight.',
    passion:
      'Our island may be compact enough to cross in a day, yet its landscapes transform from coral reefs to cloud forests in a matter of hours. Sharing quiet viewpoints, family-run tea estates, authentic rice-and-curry kitchens, and unhurried wildlife moments is what drives everything we do.',
    commitment:
      'From your very first message on WhatsApp or email until your final airport farewell, we commit to clear communication, honest recommendations, well-maintained private comfort, and genuine care for your safety and enjoyment.',
    why_choose: [
      {
        title: 'Tailor-Made Private Itineraries',
        description: 'Every route is designed around your dates, interests, and preferred travel pace—never forced into rigid templates.',
      },
      {
        title: 'Authentic Local Knowledge',
        description: 'Operating directly from Galle, Sri Lanka, we guide guests to iconic landmarks as well as quieter viewpoints and authentic cultural moments.',
      },
      {
        title: 'Seamless End-to-End Care',
        description: 'From airport arrival and private transfers to safari coordination and scenic train planning, logistics are handled smoothly.',
      },
      {
        title: 'Direct & Personal Communication',
        description: 'Speak directly with our team before and throughout your journey via WhatsApp or email for responsive assistance.',
      },
    ],
  },

  footer_description:
    'Private, tailor-made Sri Lankan journeys crafted with care in Galle, Sri Lanka. Discover heritage, misty highlands, wildlife, and serene tropical coastlines.',
  footer_copyright: '© 2026 3 Ceylon Tours. All rights reserved.',

  // Seasonal & Site Controls
  snowfall_mode: 'auto', // 'auto' (active in December) | 'on' | 'off'
  christmas_theme: false,
  seasonal_banner_enabled: false,
  seasonal_banner_text: 'Festive Season in Sri Lanka — Plan Your Dream December & New Year Escape with 3 Ceylon Tours',
  maintenance_mode: false,
  maintenance_message: 'We are updating our travel collections. Please reach us directly on WhatsApp (+94 76 402 9705) or email Info3ceylontours@gmail.com.',
  reviews_enabled: true,

  sections: {
    hero: true,
    welcome: true,
    destinations: true,
    tours: true,
    whyUs: true,
    map3d: false,
    tailorMade: true,
    experiences: true,
    reviews: true,
    instagram: true,
    tripadvisor: true,
    contact: true,
  },
};

const DESTINATIONS = [
  // CULTURAL & HISTORICAL
  {
    slug: 'sigiriya',
    name: 'Sigiriya',
    category: 'Cultural & Historical',
    short_description: 'Ancient 5th-century rock citadel rising dramatically above emerald jungle plains and royal water gardens.',
    detailed_description:
      'A UNESCO World Heritage masterpiece carved atop a towering 200-metre volcanic monolith, Sigiriya—the Lion Rock Fortress—combines hydraulic engineering, royal pleasure gardens, sheltered frescoes, the polished Mirror Wall, and breathtaking 360-degree sunrise panoramas across Sri Lanka’s Cultural Triangle.',
    image_url: '/images/destinations/sigiriya.jpg',
    activities: ['Sunrise Fortress Climb', 'Royal Water Gardens Walk', 'Pidurangala Viewpoint Hike', 'Village Bicycle Tour', 'Cultural Triangle Photography'],
    best_time: 'January to April & June to September (early morning climbs recommended)',
    region: 'Matale District, Central Province',
    latitude: 7.9570,
    longitude: 80.7603,
    elevation_m: 200,
    recommended_hours: 4,
    is_popular: 1,
    sort_order: 1,
  },
  {
    slug: 'dambulla',
    name: 'Dambulla',
    category: 'Cultural & Historical',
    short_description: 'Sri Lanka’s largest and best-preserved golden rock cave temple complex filled with vivid murals and statues.',
    detailed_description:
      'Set high above the central plains, the Dambulla Cave Temple shelters five historic sanctuaries adorned with intricate Buddhist ceiling frescoes and over 150 statues spanning centuries of Sri Lankan devotional art. It is an unmissable spiritual landmark linking Sigiriya and Kandy.',
    image_url: '/images/destinations/dambulla.jpg',
    activities: ['Guided Cave Temple Visit', 'Golden Temple Exploration', 'Local Produce Market Walk', 'Sunset Panoramic Views'],
    best_time: 'Year-round (best explored early morning or late afternoon)',
    region: 'Matale District, Central Province',
    latitude: 7.8567,
    longitude: 80.6492,
    elevation_m: 180,
    recommended_hours: 3,
    is_popular: 1,
    sort_order: 2,
  },
  {
    slug: 'anuradhapura',
    name: 'Anuradhapura',
    category: 'Cultural & Historical',
    short_description: 'Sacred ancient capital dotted with towering brick stupas, tranquil monasteries, and the revered Sri Maha Bodhi.',
    detailed_description:
      'Founded over two millennia ago, Anuradhapura served as Sri Lanka’s first grand royal capital. Today pilgrims and travellers wander among gleaming white dagobas like Ruwanwelisaya, towering brick monuments including Jetavanaramaya, tranquil twin ponds, and the sacred Jaya Sri Maha Bodhi tree.',
    image_url: '/images/destinations/anuradhapura.jpg',
    activities: ['Sacred City Cycling Tour', 'Ruwanwelisaya Evening Offering', 'Jaya Sri Maha Bodhi Visit', 'Mihintale Sunset Climb'],
    best_time: 'December to March & May to September',
    region: 'North Central Province',
    latitude: 8.3114,
    longitude: 80.4037,
    elevation_m: 81,
    recommended_hours: 6,
    is_popular: 0,
    sort_order: 3,
  },
  {
    slug: 'polonnaruwa',
    name: 'Polonnaruwa',
    category: 'Cultural & Historical',
    short_description: 'Medieval royal ruins framed by shimmering reservoirs, sculpted stone Buddhas, and tree-lined pathways.',
    detailed_description:
      'Sri Lanka’s second ancient capital showcases remarkably refined 12th-century architecture. Cycle beneath shaded canopies between the circular Vatadage, the royal palace ruins, and the awe-inspiring granite Buddha sculptures of Gal Vihara reflected beside the vast Parakrama Samudra tank.',
    image_url: '/images/destinations/polonnaruwa.jpg',
    activities: ['Ancient Ruins Cycling', 'Gal Vihara Stone Carvings', 'Vatadage Courtyard Walk', 'Parakrama Samudra Sunset'],
    best_time: 'January to April & June to September',
    region: 'North Central Province',
    latitude: 7.9403,
    longitude: 81.0188,
    elevation_m: 58,
    recommended_hours: 5,
    is_popular: 0,
    sort_order: 4,
  },
  {
    slug: 'kandy',
    name: 'Kandy',
    category: 'Cultural & Historical',
    short_description: 'Cultural hill capital home to the sacred Temple of the Tooth, serene Kandy Lake, and royal botanical gardens.',
    detailed_description:
      'Encircled by mist-wreathed hills, Kandy preserves the living heritage of Sri Lanka’s last royal kingdom. Experience evening ceremonial drumming at Sri Dalada Maligawa (Temple of the Sacred Tooth Relic), stroll around peaceful Kandy Lake, and explore the sprawling Peradeniya Royal Botanical Gardens.',
    image_url: '/images/destinations/kandy.jpg',
    activities: ['Temple of the Tooth Evening Ceremony', 'Kandy Lake Promenade', 'Peradeniya Botanical Gardens', 'Traditional Kandyan Dance Performance'],
    best_time: 'December to April (July/August for Esala Perahera)',
    region: 'Kandy District, Central Province',
    latitude: 7.2936,
    longitude: 80.6413,
    elevation_m: 500,
    recommended_hours: 6,
    is_popular: 1,
    sort_order: 5,
  },
  {
    slug: 'galle-fort',
    name: 'Galle Fort',
    category: 'Cultural & Historical',
    short_description: 'Historic walled coastal citadel of cobblestone streets, boutique cafes, Dutch ramparts, and the iconic lighthouse.',
    detailed_description:
      'Home to 3 Ceylon Tours, the UNESCO-listed Galle Dutch Fort blends centuries of maritime history with vibrant coastal charm. Walk along golden sunset ramparts overlooking the Indian Ocean, photograph the iconic white Galle Lighthouse, browse artisan boutiques, and dine in atmospheric heritage courtyards.',
    image_url: '/images/destinations/galle-fort.jpg',
    activities: ['Fort Ramparts Sunset Walk', 'Galle Lighthouse Photography', 'Maritime & Heritage Museums', 'Boutique Shopping & Dining'],
    best_time: 'November to April (warm, sunny southern coast season)',
    region: 'Galle District, Southern Province',
    latitude: 6.0269,
    longitude: 80.2170,
    elevation_m: 12,
    recommended_hours: 5,
    is_popular: 1,
    sort_order: 6,
  },

  // HILL COUNTRY
  {
    slug: 'ella',
    name: 'Ella',
    category: 'Hill Country',
    short_description: 'Laid-back highland haven famed for the Nine Arch Bridge, dramatic mountain gaps, and scenic rail journeys.',
    detailed_description:
      'Perched on the southern edge of Sri Lanka’s central highlands, Ella draws travellers with cool mountain air, sweeping valley vistas, lush tea ridges, and iconic hikes. Watch the highland train glide across the stone arches of Demodara’s Nine Arch Bridge and catch sunrise over Little Adam’s Peak.',
    image_url: '/images/destinations/ella.jpg',
    activities: ['Nine Arch Bridge Train Spotting', 'Little Adam’s Peak Hike', 'Ella Rock Trek', 'Scenic Highland Rail Journey', 'Ravana Falls Stop'],
    best_time: 'January to May & August to September',
    region: 'Badulla District, Uva Province',
    latitude: 6.8667,
    longitude: 81.0466,
    elevation_m: 1041,
    recommended_hours: 8,
    is_popular: 1,
    sort_order: 7,
  },
  {
    slug: 'nuwara-eliya',
    name: 'Nuwara Eliya',
    category: 'Hill Country',
    short_description: 'Cool misty highlands carpeted in emerald Ceylon tea gardens, waterfalls, and heritage bungalows.',
    detailed_description:
      'Known affectionately as “Little England,” Nuwara Eliya sits high among rolling slopes of world-famous Ceylon tea. Tour working tea factories to learn traditional leaf processing, taste freshly brewed highland cups, wander past Gregory Lake, and enjoy crisp mountain mornings.',
    image_url: '/images/destinations/nuwara-eliya.jpg',
    activities: ['Ceylon Tea Estate & Factory Tasting', 'Gregory Lake Stroll', 'Ramboda & Devon Falls', 'Colonial Town Exploration'],
    best_time: 'February to April & August to September',
    region: 'Nuwara Eliya District, Central Province',
    latitude: 6.9497,
    longitude: 80.7891,
    elevation_m: 1868,
    recommended_hours: 6,
    is_popular: 1,
    sort_order: 8,
  },
  {
    slug: 'haputale',
    name: 'Haputale',
    category: 'Hill Country',
    short_description: 'Quiet ridge town wrapped in cloud forest views, historic tea plantations, and the famous Lipton’s Seat lookout.',
    detailed_description:
      'Resting on a dramatic mountain ridge with sweeping views over the southern plains, Haputale offers serene, uncrowded highland charm. Rise early for the drive up to Lipton’s Seat, tour the historic Dambatenne Tea Factory, and visit the tranquil stone sanctuary of Adisham Bungalow.',
    image_url: '/images/destinations/haputale.jpg',
    activities: ['Lipton’s Seat Sunrise Lookout', 'Dambatenne Tea Factory Tour', 'Adisham Bungalow Visit', 'Cloud Ridge Walks'],
    best_time: 'January to May & August to September',
    region: 'Badulla District, Uva Province',
    latitude: 6.7681,
    longitude: 80.9589,
    elevation_m: 1431,
    recommended_hours: 5,
    is_popular: 0,
    sort_order: 9,
  },
  {
    slug: 'horton-plains',
    name: 'Horton Plains',
    category: 'Hill Country',
    short_description: 'High-altitude cloud-forest national park featuring sweeping grasslands, Baker’s Falls, and World’s End cliff.',
    detailed_description:
      'A UNESCO-listed highland plateau over 2,000 metres above sea level, Horton Plains rewards early risers with an unforgettable circular trek past misty montane forests, herds of sambar deer, cascading Baker’s Falls, and the sheer 870-metre escarpment drop of World’s End.',
    image_url: '/images/destinations/horton-plains.jpg',
    activities: ['World’s End Morning Trek', 'Baker’s Falls Trail', 'Endemic Birdwatching', 'Sambar Deer Spotting'],
    best_time: 'January to March (clearest morning cliff views)',
    region: 'Nuwara Eliya District, Central Province',
    latitude: 6.8096,
    longitude: 80.8024,
    elevation_m: 2100,
    recommended_hours: 5,
    is_popular: 0,
    sort_order: 10,
  },
  {
    slug: 'adams-peak',
    name: 'Adam’s Peak',
    category: 'Hill Country',
    short_description: 'Sacred 2,243-metre conical mountain summit famed for lantern-lit pilgrimage ascents and awe-inspiring sunrises.',
    detailed_description:
      'Revered by Buddhists, Hindus, Muslims, and Christians alike, Sri Pada (Adam’s Peak) rises majestically above the western hill country. Travellers begin the storied step ascent under starlit skies to witness golden dawn break over endless mountain ridges and cast the peak’s iconic triangular shadow.',
    image_url: '/images/destinations/adams-peak.jpg',
    activities: ['Night Lantern Pilgrimage Climb', 'Summit Sunrise Viewing', 'Highland Reservoir Views', 'Sacred Heritage Experience'],
    best_time: 'December to May (official pilgrimage season, dry clear dawns)',
    region: 'Ratnapura / Nuwara Eliya Border',
    latitude: 6.8096,
    longitude: 80.4994,
    elevation_m: 2243,
    recommended_hours: 8,
    is_popular: 0,
    sort_order: 11,
  },

  // BEACH DESTINATIONS
  {
    slug: 'mirissa',
    name: 'Mirissa',
    category: 'Beach Destinations',
    short_description: 'Palm-fringed southern bay celebrated for golden sunsets, Coconut Tree Hill, and seasonal whale watching.',
    detailed_description:
      'One of Sri Lanka’s most photographed coastal escapes, Mirissa pairs a crescent bay of soft golden sand with calm swimming corners, beginner-friendly surf breaks, the iconic palm grove of Coconut Tree Hill, and seasonal boat excursions to spot blue whales offshore.',
    image_url: '/images/destinations/mirissa.jpg',
    activities: ['Coconut Tree Hill Sunset', 'Seasonal Whale Watching Cruise', 'Beachfront Dining & Relaxation', 'Parrot Rock Viewpoint', 'Beginner Surfing'],
    best_time: 'November to April (prime whale watching & sunny beach weather)',
    region: 'Matara District, Southern Province',
    latitude: 5.9483,
    longitude: 80.4716,
    elevation_m: 8,
    recommended_hours: 6,
    is_popular: 1,
    sort_order: 12,
  },
  {
    slug: 'unawatuna',
    name: 'Unawatuna',
    category: 'Beach Destinations',
    short_description: 'Sheltered turquoise swimming cove minutes from Galle Fort with reef snorkelling and relaxed coastal cafes.',
    detailed_description:
      'Just south of Galle Fort, Unawatuna’s curved bay is protected by an offshore reef, creating gentle turquoise waters ideal for swimming and snorkelling. Explore quiet neighbouring Jungle Beach, climb to the Japanese Peace Pagoda for bay panoramas, and enjoy candlelit seafood dinners by the water.',
    image_url: '/images/destinations/unawatuna.jpg',
    activities: ['Protected Bay Swimming', 'Reef Snorkelling', 'Jungle Beach Cove', 'Peace Pagoda Sunset View'],
    best_time: 'November to April',
    region: 'Galle District, Southern Province',
    latitude: 6.0102,
    longitude: 80.2484,
    elevation_m: 6,
    recommended_hours: 5,
    is_popular: 0,
    sort_order: 13,
  },
  {
    slug: 'bentota',
    name: 'Bentota',
    category: 'Beach Destinations',
    short_description: 'Wide golden shoreline framed by tranquil lagoon rivers, mangrove boat safaris, and serene coastal resorts.',
    detailed_description:
      'Where the peaceful Bentota River meets the Indian Ocean, this classic west-coast resort town balances lazy palm-lined beaches with gentle water adventures. Glide through shaded mangrove tunnels along the Madu and Bentota rivers, visit nearby Geoffrey Bawa gardens, or enjoy calm sunsets.',
    image_url: '/images/destinations/bentota.jpg',
    activities: ['Mangrove River Boat Safari', 'Golden Beach Strolls', 'Lunuganga Garden Visit', 'Jet-Skiing & Paddleboarding'],
    best_time: 'November to April',
    region: 'Galle District, Southern Province',
    latitude: 6.4211,
    longitude: 79.9969,
    elevation_m: 5,
    recommended_hours: 5,
    is_popular: 0,
    sort_order: 14,
  },
  {
    slug: 'hikkaduwa',
    name: 'Hikkaduwa',
    category: 'Beach Destinations',
    short_description: 'Vibrant beach town famed for coral reef sanctuaries, sea turtle sightings, surfing, and lively sunsets.',
    detailed_description:
      'A classic coastal favourite north of Galle, Hikkaduwa blends laid-back beach cafes with a protected marine sanctuary home to colourful reef fish and visiting sea turtles. Surf rolling Indian Ocean swells, explore coastal lagoons, and relax along long golden sands at dusk.',
    image_url: '/images/destinations/hikkaduwa.jpg',
    activities: ['Coral Sanctuary Snorkelling', 'Sea Turtle Spotting', 'Beach Break Surfing', 'Sunset Beachfront Dining'],
    best_time: 'November to April',
    region: 'Galle District, Southern Province',
    latitude: 6.1395,
    longitude: 80.1063,
    elevation_m: 6,
    recommended_hours: 4,
    is_popular: 0,
    sort_order: 15,
  },
  {
    slug: 'arugam-bay',
    name: 'Arugam Bay',
    category: 'Beach Destinations',
    short_description: 'East-coast paradise celebrated worldwide for warm right-hand surf breaks, wild lagoons, and bohemian calm.',
    detailed_description:
      'Set along Sri Lanka’s sunlit eastern shoreline, Arugam Bay comes alive between May and September when steady ocean swells roll past its golden crescent bay. Beyond world-class surf points, discover serene lagoon safaris, coastal birdlife, and untouched neighbouring coves.',
    image_url: '/images/destinations/arugam-bay.jpg',
    activities: ['Surfing Main Point & Whiskey Point', 'Pottuvil Lagoon Boat Safari', 'Kumana Bird & Wildlife Excursion', 'Sunrise Beach Yoga'],
    best_time: 'May to September (prime east-coast dry & surf season)',
    region: 'Ampara District, Eastern Province',
    latitude: 6.8404,
    longitude: 81.8368,
    elevation_m: 5,
    recommended_hours: 7,
    is_popular: 0,
    sort_order: 16,
  },
  {
    slug: 'trincomalee',
    name: 'Trincomalee',
    category: 'Beach Destinations',
    short_description: 'Crystal-clear east-coast waters at Nilaveli Beach, dramatic clifftop temples, and coral reef island escapes.',
    detailed_description:
      'Blessed with powdery white sands and remarkably calm turquoise seas during the summer months, Trincomalee and neighbouring Nilaveli offer sublime swimming and snorkelling near Pigeon Island Marine National Park, balanced with the cliffside spiritual drama of Koneswaram Temple.',
    image_url: '/images/destinations/trincomalee.jpg',
    activities: ['Nilaveli Beach Relaxation', 'Pigeon Island Snorkelling', 'Koneswaram Clifftop Temple', 'Natural Harbour Exploration'],
    best_time: 'April to September (east-coast sunny season)',
    region: 'Trincomalee District, Eastern Province',
    latitude: 8.5874,
    longitude: 81.2152,
    elevation_m: 9,
    recommended_hours: 6,
    is_popular: 0,
    sort_order: 17,
  },

  // WILDLIFE & NATURE
  {
    slug: 'yala',
    name: 'Yala National Park',
    category: 'Wildlife & Nature',
    short_description: 'Iconic dry-zone wilderness renowned for Sri Lankan leopards, elephants, sloth bears, and coastal lagoons.',
    detailed_description:
      'Bordering the wild southeastern coastline, Yala National Park protects a dramatic mosaic of scrub jungle, rocky outcrops, freshwater tanks, and sandy shores. Set out in a private 4x4 safari jeep at dawn or late afternoon in search of the elusive Sri Lankan leopard, elephant herds, mugger crocodiles, and vibrant birdlife.',
    image_url: '/images/destinations/yala.jpg',
    activities: ['Sunrise 4x4 Leopard Safari', 'Afternoon Game Drive', 'Coastal Lagoon Birdwatching', 'Wildlife Photography'],
    best_time: 'February to July (dry waterholes bring high wildlife visibility)',
    region: 'Hambantota & Monaragala Districts',
    latitude: 6.3728,
    longitude: 81.5169,
    elevation_m: 35,
    recommended_hours: 6,
    is_popular: 1,
    sort_order: 18,
  },
  {
    slug: 'udawalawe',
    name: 'Udawalawe National Park',
    category: 'Wildlife & Nature',
    short_description: 'Open grasslands surrounding a shimmering reservoir offering extraordinary year-round wild elephant sightings.',
    detailed_description:
      'Ideal for travellers linking the hill country with the southern beaches, Udawalawe’s wide open savannas provide effortless sightings of wild Asian elephant herds—often mothers with playful calves—alongside water buffalo, spotted deer, jackals, and soaring raptors.',
    image_url: '/images/destinations/udawalawe.jpg',
    activities: ['Private Elephant 4x4 Safari', 'Elephant Transit Home Viewing', 'Reservoir Sunrise Photography', 'Birdlife Spotting'],
    best_time: 'Year-round (peak dry season June to September)',
    region: 'Ratnapura & Monaragala Border',
    latitude: 6.4746,
    longitude: 80.8763,
    elevation_m: 110,
    recommended_hours: 5,
    is_popular: 0,
    sort_order: 19,
  },
  {
    slug: 'minneriya',
    name: 'Minneriya National Park',
    category: 'Wildlife & Nature',
    short_description: 'Historic reservoir sanctuary hosting the famed dry-season gathering of wild Sri Lankan elephants.',
    detailed_description:
      'Centered around an ancient 3rd-century reservoir in the Cultural Triangle, Minneriya National Park attracts dozens—and during peak dry months, large seasonal gatherings—of wild Sri Lankan elephants grazing on lush receding lakebed grasses beneath wide golden skies.',
    image_url: '/images/destinations/minneriya.jpg',
    activities: ['Afternoon Elephant Safari', 'Reservoir Wildlife Photography', 'Bird & Primate Spotting', 'Cultural Triangle Combo Drive'],
    best_time: 'July to October (dry-season elephant gathering)',
    region: 'Polonnaruwa District, North Central Province',
    latitude: 8.0167,
    longitude: 80.8333,
    elevation_m: 95,
    recommended_hours: 4,
    is_popular: 0,
    sort_order: 20,
  },
  {
    slug: 'sinharaja',
    name: 'Sinharaja Forest Reserve',
    category: 'Wildlife & Nature',
    short_description: 'UNESCO World Heritage lowland rainforest alive with towering canopy trees, waterfalls, and endemic wildlife.',
    detailed_description:
      'Sri Lanka’s last viable primary tropical rainforest shelters an astonishing share of the island’s endemic birds, butterflies, reptiles, and rare flora. Accompanied by a naturalist guide, trek shaded jungle trails to secluded waterfalls and witness lively mixed-species bird flocks.',
    image_url: '/images/destinations/sinharaja.jpg',
    activities: ['Guided Rainforest Trek', 'Endemic Birdwatching Walk', 'Jungle Waterfall Swim', 'Botanical & Butterfly Exploration'],
    best_time: 'December to April & August to September',
    region: 'Ratnapura, Galle & Matara Border',
    latitude: 6.4000,
    longitude: 80.4667,
    elevation_m: 460,
    recommended_hours: 6,
    is_popular: 0,
    sort_order: 21,
  },
  {
    slug: 'wilpattu',
    name: 'Wilpattu National Park',
    category: 'Wildlife & Nature',
    short_description: 'Sri Lanka’s largest and most tranquil national park dotted with natural sand-rimmed “willu” lakes.',
    detailed_description:
      'Far quieter than the southern parks, Wilpattu spans dense forest wilderness punctuated by serene rainwater lakes that draw leopards, sloth bears, spotted deer, barking deer, and abundant migratory birds—ideal for unhurried travellers seeking authentic wilderness solitude.',
    image_url: '/images/destinations/wilpattu.jpg',
    activities: ['Full-Day Wilderness Safari', 'Leopard & Sloth Bear Tracking', 'Willu Lake Photography', 'Quiet Nature Immersion'],
    best_time: 'February to October',
    region: 'North Western & North Central Provinces',
    latitude: 8.4586,
    longitude: 80.0258,
    elevation_m: 42,
    recommended_hours: 7,
    is_popular: 0,
    sort_order: 22,
  },

  // ARRIVAL GATEWAY (for Day 01 Itinerary & route builder)
  {
    slug: 'negombo',
    name: 'Negombo',
    category: 'Beach Destinations',
    short_description: 'Welcoming coastal lagoon town minutes from Colombo Airport—ideal for relaxed arrivals and sunset boat rides.',
    detailed_description:
      'Conveniently located near Bandaranaike International Airport, Negombo offers a calm first or final night by the sea. Watch traditional outrigger catamarans glide past the lagoon, stroll the lively morning fish market, and unwind beside breezy palm-lined sands after your flight.',
    image_url: '/images/destinations/negombo.jpg',
    activities: ['Lagoon Sunset Boat Ride', 'Dutch Canal Exploration', 'Morning Fish Market Walk', 'Post-Flight Beach Relaxation'],
    best_time: 'December to April',
    region: 'Gampaha District, Western Province',
    latitude: 7.2008,
    longitude: 79.8737,
    elevation_m: 4,
    recommended_hours: 3,
    is_popular: 0,
    sort_order: 23,
  },
];

const TOURS = [
  {
    slug: 'classic-ceylon-8-day-journey',
    title: 'Classic Ceylon: Heritage, Hills, Safari & Coast',
    subtitle: 'Our signature 8-day private journey capturing the timeless soul of Sri Lanka.',
    category: 'Signature',
    duration_days: 8,
    duration_label: '8 Days / 7 Nights',
    starting_location: 'Colombo Airport / Negombo',
    ending_location: 'Colombo Airport / Galle',
    description:
      'Travel smoothly from welcoming coastal lagoons through the ancient wonders of Sigiriya and Dambulla, cultural Kandy, misty tea hills of Nuwara Eliya and Ella, wild leopard trails in Yala, and the historic ramparts and golden beaches of Galle.',
    main_image_url: '/images/hero/hero-sigiriya.jpg',
    gallery_urls: [
      '/images/destinations/sigiriya.jpg',
      '/images/destinations/kandy.jpg',
      '/images/destinations/ella.jpg',
      '/images/destinations/yala.jpg',
      '/images/destinations/galle-fort.jpg',
    ],
    highlights: [
      'Climb the iconic UNESCO Lion Rock Fortress of Sigiriya',
      'Explore sacred cave sanctuaries at Dambulla & Temple of the Tooth in Kandy',
      'Experience Ceylon tea estates & the scenic highland train to Ella',
      'Venture on a private 4x4 wildlife safari in Yala National Park',
      'Unwind beside Galle Dutch Fort and Sri Lanka’s golden southern beaches',
    ],
    included_services: [
      'Private air-conditioned vehicle with English-speaking chauffeur-guide',
      'Airport meet, greet & private arrival/departure transfers',
      'Daily breakfast at carefully selected hotels (when accommodation included)',
      'Fuel, parking fees, highway tolls & driver accommodation',
      'On-ground WhatsApp travel support throughout your journey',
    ],
    excluded_services: [
      'International airfare & Sri Lanka travel visa (ETA)',
      'Entrance tickets to monuments, temples & national park safaris (optional add-on)',
      'Lunches, dinners & personal beverages',
      'Travel insurance & optional gratuities',
    ],
    price_from: null,
    currency: 'USD',
    price_mode: 'quote',
    is_featured: 1,
    sort_order: 1,
    days: [
      {
        day_number: 1,
        heading: 'Airport Arrival / Negombo',
        description:
          'Arrive at Bandaranaike International Airport, where your dedicated 3 Ceylon Tours chauffeur-guide greets you with warm Sri Lankan hospitality. Transfer a short distance to coastal Negombo to rest, enjoy a refreshing tropical drink, and take a gentle sunset stroll by the lagoon.',
        destinations: ['Negombo'],
        activities: ['Airport Welcome', 'Hotel Check-In', 'Optional Lagoon Sunset Walk'],
        image_url: '/images/destinations/negombo.jpg',
        overnight_location: 'Negombo',
        distance_km: 12,
        duration_text: '30 min',
      },
      {
        day_number: 2,
        heading: 'Sigiriya / Dambulla',
        description:
          'Journey inland to Sri Lanka’s Cultural Triangle. Visit the ornate Dambulla Rock Cave Temple with its centuries-old murals before ascending the breathtaking Lion Rock Fortress of Sigiriya for sweeping afternoon views over emerald forests and royal water gardens.',
        destinations: ['Dambulla', 'Sigiriya'],
        activities: ['Dambulla Cave Temple', 'Sigiriya Rock Fortress Climb', 'Water Gardens Walk'],
        image_url: '/images/destinations/sigiriya.jpg',
        overnight_location: 'Sigiriya',
        distance_km: 155,
        duration_text: '3 hr 45 min',
      },
      {
        day_number: 3,
        heading: 'Kandy',
        description:
          'Travel south past fragrant spice gardens toward the royal hill city of Kandy. Check into your hillside retreat, promenade along peaceful Kandy Lake, witness an evening cultural dance performance, and attend the atmospheric ceremony at the Temple of the Sacred Tooth Relic.',
        destinations: ['Kandy'],
        activities: ['Spice Garden Visit', 'Kandy Lake Promenade', 'Temple of the Tooth Relic Ceremony'],
        image_url: '/images/destinations/kandy.jpg',
        overnight_location: 'Kandy',
        distance_km: 90,
        duration_text: '2 hr 45 min',
      },
      {
        day_number: 4,
        heading: 'Nuwara Eliya',
        description:
          'Ascend winding mountain roads framed by tumbling waterfalls and velvety slopes of Ceylon tea. Stop at Ramboda Falls, tour a working hillside tea factory to discover how fine leaves are crafted, and explore the cool, mist-kissed charm of Nuwara Eliya.',
        destinations: ['Nuwara Eliya'],
        activities: ['Ramboda Falls Viewpoint', 'Ceylon Tea Estate & Factory Tasting', 'Gregory Lake'],
        image_url: '/images/destinations/nuwara-eliya.jpg',
        overnight_location: 'Nuwara Eliya',
        distance_km: 78,
        duration_text: '2 hr 45 min',
      },
      {
        day_number: 5,
        heading: 'Ella',
        description:
          'Board the legendary blue highland train (subject to ticket availability) for one of the world’s most scenic rail rides through cloud forests and emerald tea ridges to Ella. Spend the afternoon photographing Nine Arch Bridge and enjoying relaxed mountain views.',
        destinations: ['Ella'],
        activities: ['Scenic Hill-Country Train Ride', 'Nine Arch Bridge Visit', 'Little Adam’s Peak Sunset'],
        image_url: '/images/destinations/ella.jpg',
        overnight_location: 'Ella',
        distance_km: 58,
        duration_text: '2 hr 30 min (approx. 3 hr by train)',
      },
      {
        day_number: 6,
        heading: 'Yala',
        description:
          'Descend from the misty highlands pausing at Ravana Falls on your way to Sri Lanka’s southeastern wildlife frontier. In the afternoon, board a private 4x4 safari jeep into Yala National Park in search of wild elephants, leopards, spotted deer, peacocks, and lagoons.',
        destinations: ['Yala National Park'],
        activities: ['Ravana Falls Photo Stop', 'Afternoon 4x4 Safari in Yala National Park'],
        image_url: '/images/destinations/yala.jpg',
        overnight_location: 'Tissamaharama / Yala',
        distance_km: 130,
        duration_text: '3 hr 15 min',
      },
      {
        day_number: 7,
        heading: 'Galle / Southern Beaches',
        description:
          'Follow the shimmering southern coastline past golden bays like Mirissa and Weligama to our hometown of Galle. Unwind by the sea, watch traditional stilt fishermen along the reef edge, and stroll the golden ramparts of UNESCO-listed Galle Dutch Fort at sunset.',
        destinations: ['Mirissa', 'Galle Fort'],
        activities: ['Southern Coast Beach Time', 'Galle Dutch Fort & Lighthouse Sunset Walk'],
        image_url: '/images/destinations/galle-fort.jpg',
        overnight_location: 'Galle / Unawatuna',
        distance_km: 145,
        duration_text: '3 hr',
      },
      {
        day_number: 8,
        heading: 'Departure',
        description:
          'Enjoy a leisurely coastal breakfast and morning souvenir browsing inside the fort alleys before your smooth private transfer via the Southern Expressway to Bandaranaike International Airport with unforgettable memories of Sri Lanka.',
        destinations: ['Galle Fort'],
        activities: ['Coastal Morning Breakfast', 'Private Airport Departure Transfer'],
        image_url: '/images/destinations/unawatuna.jpg',
        overnight_location: 'Departure',
        distance_km: 155,
        duration_text: '2 hr 30 min',
      },
    ],
  },
  {
    slug: 'grand-island-10-day-odyssey',
    title: 'Grand Sri Lanka: Culture, Mist, Wildlife & Shores',
    subtitle: 'Ten unhurried days uniting ancient capitals, rainforest calm, safaris, and tropical bays.',
    category: 'Cultural & Heritage',
    duration_days: 10,
    duration_label: '10 Days / 9 Nights',
    starting_location: 'Colombo Airport',
    ending_location: 'Colombo Airport',
    description:
      'Designed for travellers wishing to slow down and soak in every contrast of Ceylon—combining Polonnaruwa, Sigiriya, Kandy, Horton Plains, Ella, Udawalawe, Mirissa whale waters, and colonial Galle Fort.',
    main_image_url: '/images/destinations/polonnaruwa.jpg',
    gallery_urls: [
      '/images/destinations/anuradhapura.jpg',
      '/images/destinations/minneriya.jpg',
      '/images/destinations/horton-plains.jpg',
      '/images/destinations/mirissa.jpg',
    ],
    highlights: [
      'Ancient kingdoms of Anuradhapura, Polonnaruwa & Sigiriya',
      'Seasonal elephant gathering safari in Minneriya National Park',
      'World’s End dawn hike in Horton Plains National Park',
      'Scenic highland railway & quiet Haputale tea ridge panoramas',
      'Golden coastal days across Mirissa, Unawatuna & Galle Fort',
    ],
    included_services: [
      'Private air-conditioned touring vehicle & English-speaking guide',
      'Airport meet & greet transfers',
      'Custom hotel pairing recommendations',
      'All road tolls, fuel & parking',
      'Dedicated WhatsApp concierge assistance',
    ],
    excluded_services: [
      'International flights & ETA visa',
      'Sightseeing & safari entry tickets unless requested',
      'Personal expenses, meals & travel insurance',
    ],
    price_from: null,
    currency: 'USD',
    price_mode: 'quote',
    is_featured: 1,
    sort_order: 2,
    days: [
      { day_number: 1, heading: 'Arrival & Negombo Coastal Welcome', description: 'Warm airport greeting and serene overnight beside Negombo’s breezing coast.', destinations: ['Negombo'], activities: ['Airport Transfer', 'Lagoon Stroll'], image_url: '/images/destinations/negombo.jpg', overnight_location: 'Negombo', distance_km: 12, duration_text: '30 min' },
      { day_number: 2, heading: 'Sacred Anuradhapura', description: 'Explore gleaming white stupas, ancient monastic reservoirs, and the revered Sri Maha Bodhi.', destinations: ['Anuradhapura'], activities: ['Ruwanwelisaya', 'Sacred City Tour'], image_url: '/images/destinations/anuradhapura.jpg', overnight_location: 'Anuradhapura / Habarana', distance_km: 175, duration_text: '4 hr' },
      { day_number: 3, heading: 'Polonnaruwa & Minneriya Safari', description: 'Cycle through medieval Vatadage and Gal Vihara ruins before spotting wild elephant herds at Minneriya.', destinations: ['Polonnaruwa', 'Minneriya National Park'], activities: ['Ancient Ruins Cycling', 'Evening Elephant Safari'], image_url: '/images/destinations/minneriya.jpg', overnight_location: 'Sigiriya', distance_km: 115, duration_text: '3 hr' },
      { day_number: 4, heading: 'Sigiriya Rock & Dambulla Caves', description: 'Early ascent of Lion Rock followed by a calm afternoon touring Dambulla’s gilded cave sanctuaries.', destinations: ['Sigiriya', 'Dambulla'], activities: ['Sunrise Fortress Hike', 'Cave Temple Visit'], image_url: '/images/destinations/dambulla.jpg', overnight_location: 'Sigiriya', distance_km: 42, duration_text: '1 hr' },
      { day_number: 5, heading: 'Kandy Royal Heritage', description: 'Journey into the hill capital for Peradeniya Gardens and the evening drumming ritual at Sri Dalada Maligawa.', destinations: ['Kandy'], activities: ['Royal Botanical Gardens', 'Temple of the Tooth'], image_url: '/images/destinations/kandy.jpg', overnight_location: 'Kandy', distance_km: 90, duration_text: '2 hr 45 min' },
      { day_number: 6, heading: 'Nuwara Eliya Tea Gardens', description: 'Drive past emerald estates and mountain waterfalls into crisp highland air and traditional Ceylon tea tastings.', destinations: ['Nuwara Eliya'], activities: ['Tea Factory Tour', 'Gregory Lake'], image_url: '/images/destinations/nuwara-eliya.jpg', overnight_location: 'Nuwara Eliya', distance_km: 78, duration_text: '2 hr 45 min' },
      { day_number: 7, heading: 'Horton Plains & Train to Ella', description: 'Morning trek to World’s End cliff drop before continuing along misty tracks into laid-back Ella.', destinations: ['Horton Plains', 'Ella'], activities: ['World’s End Trek', 'Nine Arch Bridge'], image_url: '/images/destinations/horton-plains.jpg', overnight_location: 'Ella', distance_km: 95, duration_text: '3 hr 30 min' },
      { day_number: 8, heading: 'Udawalawe Elephant Country', description: 'Descend past scenic waterfalls for a close-up afternoon jeep safari among wild elephant families.', destinations: ['Udawalawe National Park'], activities: ['4x4 Elephant Safari'], image_url: '/images/destinations/udawalawe.jpg', overnight_location: 'Udawalawe', distance_km: 105, duration_text: '2 hr 45 min' },
      { day_number: 9, heading: 'Mirissa & Galle Dutch Fort', description: 'Relax along palm-fringed southern bays and conclude your journey strolling sunset ramparts inside Galle Fort.', destinations: ['Mirissa', 'Galle Fort'], activities: ['Coconut Tree Hill', 'Galle Lighthouse Sunset'], image_url: '/images/destinations/mirissa.jpg', overnight_location: 'Galle Fort', distance_km: 135, duration_text: '2 hr 45 min' },
      { day_number: 10, heading: 'Coastal Farewell & Airport Departure', description: 'Final relaxed morning beside the ocean before your expressway transfer to Colombo Airport.', destinations: ['Galle Fort'], activities: ['Expressway Transfer'], image_url: '/images/destinations/galle-fort.jpg', overnight_location: 'Departure', distance_km: 155, duration_text: '2 hr 30 min' },
    ],
  },
  {
    slug: 'hill-country-scenic-rail-6-days',
    title: 'Misty Highlands & Tea Trails Retreat',
    subtitle: 'Six serene days across Kandy, tea valleys, Horton Plains, Haputale, and Ella.',
    category: 'Hill Country',
    duration_days: 6,
    duration_label: '6 Days / 5 Nights',
    starting_location: 'Colombo / Airport',
    ending_location: 'Galle / Colombo Airport',
    description:
      'Crafted for lovers of cool mountain air, sweeping sunrise ridges, artisan Ceylon tea, cascading waterfalls, and Sri Lanka’s iconic blue highland railway.',
    main_image_url: '/images/hero/hero-ella-train.jpg',
    gallery_urls: [
      '/images/destinations/nuwara-eliya.jpg',
      '/images/destinations/haputale.jpg',
      '/images/destinations/horton-plains.jpg',
      '/images/destinations/ella.jpg',
    ],
    highlights: [
      'Sacred evening ceremony & gardens in royal Kandy',
      'Private tasting inside historic Ceylon tea factories',
      'World’s End & Lipton’s Seat panoramic morning climbs',
      'Scenic highland train crossing Demodara’s Nine Arch Bridge',
    ],
    included_services: [
      'Private touring vehicle & experienced hill-country driver-guide',
      'All transfers, tolls & fuel',
      'Flexible pacing with curated photography stops',
      'WhatsApp travel support',
    ],
    excluded_services: [
      'International airfare & visa',
      'Train tickets & park permits (coordinated on request)',
      'Meals & personal expenses',
    ],
    price_from: null,
    currency: 'USD',
    price_mode: 'quote',
    is_featured: 1,
    sort_order: 3,
    days: [
      { day_number: 1, heading: 'Airport to Kandy', description: 'Leave the coast behind for Kandy’s serene lakes and temple heritage.', destinations: ['Kandy'], activities: ['Temple of the Tooth', 'Kandy Lake'], image_url: '/images/destinations/kandy.jpg', overnight_location: 'Kandy', distance_km: 115, duration_text: '3 hr 15 min' },
      { day_number: 2, heading: 'Waterfalls & Tea Valleys to Nuwara Eliya', description: 'Scenic climb past cascading falls and lush tea estates to cool highland bungalows.', destinations: ['Nuwara Eliya'], activities: ['Tea Tasting', 'Ramboda Falls'], image_url: '/images/destinations/nuwara-eliya.jpg', overnight_location: 'Nuwara Eliya', distance_km: 78, duration_text: '2 hr 45 min' },
      { day_number: 3, heading: 'Horton Plains & Cloud Forests', description: 'Dawn walk to World’s End and Baker’s Falls across misty alpine plains.', destinations: ['Horton Plains'], activities: ['World’s End Hike'], image_url: '/images/destinations/horton-plains.jpg', overnight_location: 'Nuwara Eliya', distance_km: 64, duration_text: '2 hr' },
      { day_number: 4, heading: 'Haputale & Lipton’s Seat', description: 'Quiet ridge vistas, historic Dambatenne Tea Factory, and mountain serenity.', destinations: ['Haputale'], activities: ['Lipton’s Seat', 'Adisham Bungalow'], image_url: '/images/destinations/haputale.jpg', overnight_location: 'Haputale / Ella', distance_km: 72, duration_text: '2 hr 30 min' },
      { day_number: 5, heading: 'Ella & Nine Arch Bridge', description: 'Hike Little Adam’s Peak and watch the iconic train curve across Nine Arch Bridge.', destinations: ['Ella'], activities: ['Nine Arch Bridge', 'Little Adam’s Peak'], image_url: '/images/destinations/ella.jpg', overnight_location: 'Ella', distance_km: 26, duration_text: '55 min' },
      { day_number: 6, heading: 'Return to Southern Coast or Airport', description: 'Scenic descent via Ravana Falls to your onward beach retreat or Colombo Airport.', destinations: ['Ella'], activities: ['Ravana Falls', 'Private Transfer'], image_url: '/images/gallery/waterfall-ravana.jpg', overnight_location: 'Departure', distance_km: 195, duration_text: '4 hr 30 min' },
    ],
  },
  {
    slug: 'wild-ceylon-safari-5-days',
    title: 'Wild Sri Lanka: Elephants, Leopards & Rainforest',
    subtitle: 'Five nature-rich days exploring Udawalawe, Yala, and the primary canopy of Sinharaja.',
    category: 'Wildlife & Safari',
    duration_days: 5,
    duration_label: '5 Days / 4 Nights',
    starting_location: 'Galle / Colombo',
    ending_location: 'Galle / Colombo Airport',
    description:
      'Immerse yourself in Sri Lanka’s extraordinary biodiversity—from open elephant savannas and dry-zone leopard sanctuaries to lush endemic-rich rainforest trails.',
    main_image_url: '/images/destinations/yala.jpg',
    gallery_urls: [
      '/images/destinations/udawalawe.jpg',
      '/images/destinations/yala.jpg',
      '/images/destinations/sinharaja.jpg',
    ],
    highlights: [
      'Wild elephant herd encounters inside Udawalawe National Park',
      'Sunrise & dusk private 4x4 game drives inside Yala National Park',
      'Guided endemic birdwatching trek through Sinharaja Rainforest',
      'Comfortable private transfers between every eco-region',
    ],
    included_services: [
      'Private air-conditioned transfer vehicle & driver-guide',
      'Safari timing & park logistics coordination',
      'Flexible photography & nature rest stops',
    ],
    excluded_services: [
      'National park entry fees & jeep hire (added transparently to quote)',
      'Meals, drinks & travel insurance',
    ],
    price_from: null,
    currency: 'USD',
    price_mode: 'quote',
    is_featured: 1,
    sort_order: 4,
    days: [
      { day_number: 1, heading: 'Journey to Sinharaja Rainforest', description: 'Travel inland toward lush mountain slopes bordering UNESCO-listed Sinharaja.', destinations: ['Sinharaja Forest Reserve'], activities: ['Forest Lodge Check-In', 'Evening Nature Walk'], image_url: '/images/destinations/sinharaja.jpg', overnight_location: 'Deniyaya / Sinharaja', distance_km: 95, duration_text: '2 hr 45 min' },
      { day_number: 2, heading: 'Sinharaja Guided Rainforest Trek', description: 'Full morning walking beneath towering dipterocarp trees watching mixed-species flocks and waterfalls.', destinations: ['Sinharaja Forest Reserve'], activities: ['Guided Canopy Trek', 'Waterfall Stop'], image_url: '/images/destinations/sinharaja.jpg', overnight_location: 'Deniyaya / Sinharaja', distance_km: 15, duration_text: '30 min' },
      { day_number: 3, heading: 'Udawalawe Elephant Safari', description: 'Cross to dry-zone savannas for an unforgettable afternoon among wild Asian elephants.', destinations: ['Udawalawe National Park'], activities: ['Private 4x4 Elephant Safari'], image_url: '/images/destinations/udawalawe.jpg', overnight_location: 'Udawalawe', distance_km: 98, duration_text: '2 hr 45 min' },
      { day_number: 4, heading: 'Yala Leopard Country', description: 'Head southeast to Yala for an afternoon wildlife drive along coastal lagoons and granite outcrops.', destinations: ['Yala National Park'], activities: ['Afternoon Yala Safari'], image_url: '/images/destinations/yala.jpg', overnight_location: 'Yala / Tissamaharama', distance_km: 86, duration_text: '2 hr 15 min' },
      { day_number: 5, heading: 'Dawn Safari & Onward Transfer', description: 'Optional sunrise safari drive before transferring smoothly along the southern coast to Galle or Colombo.', destinations: ['Yala National Park', 'Galle Fort'], activities: ['Sunrise Game Drive', 'Coastal Transfer'], image_url: '/images/destinations/galle-fort.jpg', overnight_location: 'Departure', distance_km: 148, duration_text: '3 hr' },
    ],
  },
  {
    slug: 'southern-shores-heritage-7-days',
    title: 'Golden Shores & Colonial Galle Escape',
    subtitle: 'Relaxed coastal luxury across Bentota, Hikkaduwa, Galle Fort, Unawatuna, and Mirissa.',
    category: 'Beach & Coast',
    duration_days: 7,
    duration_label: '7 Days / 6 Nights',
    starting_location: 'Colombo Airport',
    ending_location: 'Colombo Airport',
    description:
      'Designed for pure tropical restoration—pair sunlit Indian Ocean coves, river mangrove safaris, reef snorkelling, whale watching in Mirissa, and lantern-lit evenings inside Galle Fort.',
    main_image_url: '/images/destinations/mirissa.jpg',
    gallery_urls: [
      '/images/destinations/bentota.jpg',
      '/images/destinations/hikkaduwa.jpg',
      '/images/destinations/galle-fort.jpg',
      '/images/destinations/unawatuna.jpg',
    ],
    highlights: [
      'Mangrove boat cruise along the tranquil Bentota River',
      'Protected reef snorkelling & coastal sunsets in Hikkaduwa',
      'Sunset ramparts walk inside UNESCO Galle Dutch Fort',
      'Mirissa Coconut Tree Hill & seasonal whale watching',
    ],
    included_services: [
      'Private air-conditioned coastal vehicle & chauffeur-guide',
      'Airport meet & greet & expressway transfers',
      'Local dining & boutique experience curation',
    ],
    excluded_services: [
      'Boat tickets, diving & snorkelling rentals',
      'Flights, visas, meals & insurance',
    ],
    price_from: null,
    currency: 'USD',
    price_mode: 'quote',
    is_featured: 0,
    sort_order: 5,
    days: [
      { day_number: 1, heading: 'Airport to Bentota Coast', description: 'Check in beside calm golden sands along Sri Lanka’s peaceful southwest shore.', destinations: ['Bentota'], activities: ['Beach Relaxation'], image_url: '/images/destinations/bentota.jpg', overnight_location: 'Bentota', distance_km: 108, duration_text: '2 hr' },
      { day_number: 2, heading: 'Bentota Mangrove River & Gardens', description: 'Explore serene river channels by boat and admire iconic tropical architecture nearby.', destinations: ['Bentota'], activities: ['River Boat Safari', 'Sunset Stroll'], image_url: '/images/destinations/bentota.jpg', overnight_location: 'Bentota', distance_km: 20, duration_text: '35 min' },
      { day_number: 3, heading: 'Hikkaduwa Reef & Sea Turtles', description: 'Head south for coral reef snorkelling and relaxed beachfront dining.', destinations: ['Hikkaduwa'], activities: ['Snorkelling', 'Sunset Coast'], image_url: '/images/destinations/hikkaduwa.jpg', overnight_location: 'Hikkaduwa / Galle', distance_km: 38, duration_text: '50 min' },
      { day_number: 4, heading: 'Galle Fort Heritage & Ramparts', description: 'Discover cobblestone streets, artisan shops, maritime history, and the white lighthouse at dusk.', destinations: ['Galle Fort'], activities: ['Fort Walking Tour', 'Lighthouse Sunset'], image_url: '/images/destinations/galle-fort.jpg', overnight_location: 'Galle Fort', distance_km: 20, duration_text: '35 min' },
      { day_number: 5, heading: 'Unawatuna & Jungle Beach', description: 'Swim inside Unawatuna’s sheltered turquoise cove and stroll to peaceful Jungle Beach.', destinations: ['Unawatuna'], activities: ['Cove Swimming', 'Peace Pagoda View'], image_url: '/images/destinations/unawatuna.jpg', overnight_location: 'Unawatuna', distance_km: 8, duration_text: '20 min' },
      { day_number: 6, heading: 'Mirissa Bay & Coconut Tree Hill', description: 'Seasonal morning ocean excursion followed by sunset photography over Coconut Tree Hill.', destinations: ['Mirissa'], activities: ['Whale Watching (Seasonal)', 'Coconut Tree Hill'], image_url: '/images/destinations/mirissa.jpg', overnight_location: 'Mirissa / Galle', distance_km: 35, duration_text: '50 min' },
      { day_number: 7, heading: 'Southern Expressway Departure', description: 'Easy expressway drive back to Bandaranaike International Airport.', destinations: ['Galle Fort'], activities: ['Airport Transfer'], image_url: '/images/hero/hero-coast.jpg', overnight_location: 'Departure', distance_km: 155, duration_text: '2 hr 30 min' },
    ],
  },
];

const GALLERY_ITEMS = [
  { title: 'Sigiriya Lion Rock Fortress', caption: 'Ancient rock citadel rising above the Cultural Triangle.', category: 'Cultural Heritage', image_url: '/images/destinations/sigiriya.jpg', is_featured: 1, is_instagram: 1 },
  { title: 'Nine Arch Bridge & Highland Train', caption: 'Iconic stone viaduct winding through Ella’s lush hills.', category: 'Mountains', image_url: '/images/hero/hero-ella-train.jpg', is_featured: 1, is_instagram: 1 },
  { title: 'Mirissa Tropical Coast', caption: 'Golden palms framing Sri Lanka’s radiant southern shoreline.', category: 'Beaches', image_url: '/images/destinations/mirissa.jpg', is_featured: 1, is_instagram: 1 },
  { title: 'Wild Sri Lankan Elephants', caption: 'Graceful herds roaming the island’s protected national parks.', category: 'Wildlife', image_url: '/images/hero/hero-wildlife.jpg', is_featured: 1, is_instagram: 1 },
  { title: 'Ceylon Tea Estate Morning', caption: 'Mist rolling across rolling emerald tea plantations.', category: 'Tea Plantations', image_url: '/images/hero/hero-tea.jpg', is_featured: 1, is_instagram: 1 },
  { title: 'Galle Dutch Fort & Lighthouse', caption: 'Timeless coastal bastion on the southern tip of Sri Lanka.', category: 'Cultural Heritage', image_url: '/images/destinations/galle-fort.jpg', is_featured: 1, is_instagram: 1 },
  { title: 'Ravana Falls, Ella', caption: 'Cascading highland waterfall surrounded by emerald cliffs.', category: 'Waterfalls', image_url: '/images/gallery/waterfall-ravana.jpg', is_featured: 1, is_instagram: 0 },
  { title: 'Diyaluma Highland Waterfall', caption: 'Dramatic cliffside falls dropping across Sri Lanka’s hills.', category: 'Waterfalls', image_url: '/images/gallery/waterfall-diyaluma.jpg', is_featured: 0, is_instagram: 0 },
  { title: 'Traditional Sri Lankan Rice & Curry', caption: 'Vibrant homemade curries, sambols, and fragrant island spices.', category: 'Sri Lankan Food', image_url: '/images/gallery/food-rice-curry.jpg', is_featured: 1, is_instagram: 1 },
  { title: 'Sri Lankan Hoppers (Appam)', caption: 'Crisp bowl-shaped rice-flour pancakes served warm with sambol.', category: 'Sri Lankan Food', image_url: '/images/gallery/food-hoppers.jpg', is_featured: 0, is_instagram: 0 },
  { title: 'Kitulgala White-Water & Surf Adventure', caption: 'Energetic outdoor adventures across Sri Lanka’s rivers and breaks.', category: 'Adventure', image_url: '/images/gallery/adventure-rafting.jpg', is_featured: 0, is_instagram: 0 },
  { title: 'Highland Summit Hiking', caption: 'Rewarding dawn trails gazing across endless mountain valleys.', category: 'Adventure', image_url: '/images/gallery/adventure-hiking.jpg', is_featured: 0, is_instagram: 1 },
  { title: 'Esala Perahera Cultural Tradition', caption: 'Living Sri Lankan heritage, rhythm, and ceremonial artistry.', category: 'Cultural Heritage', image_url: '/images/gallery/culture-perahera.jpg', is_featured: 0, is_instagram: 0 },
  { title: 'Ceylon Tea Harvest', caption: 'Hand-picking tender two-leaves-and-a-bud in the central hills.', category: 'Tea Plantations', image_url: '/images/gallery/tea-plucking.jpg', is_featured: 0, is_instagram: 0 },
  { title: 'Architectural Heritage Stay', caption: 'Blending timeless tropical hospitality with Sri Lankan nature.', category: 'Hotels and Experiences', image_url: '/images/gallery/hotel-experience.jpg', is_featured: 1, is_instagram: 0 },
  { title: 'Southern Coast Horizon', caption: 'Calm ocean mornings along Weligama and Mirissa.', category: 'Beaches', image_url: '/images/gallery/beach-whale.jpg', is_featured: 0, is_instagram: 0 },
  { title: 'Sri Lankan Wildlife & Birdlife', caption: 'Vibrant native peafowl thriving inside protected sanctuaries.', category: 'Wildlife', image_url: '/images/gallery/wildlife-peacock.jpg', is_featured: 0, is_instagram: 0 },
  { title: 'Sigiriya Royal Gardens', caption: 'Symmetrical ancient pools beneath the towering rock fortress.', category: 'Cultural Heritage', image_url: '/images/gallery/culture-sigiriya-frescoes.jpg', is_featured: 0, is_instagram: 0 },
  { title: 'Southern Stilt Horizon', caption: 'Classic coastal silhouettes along Sri Lanka’s south shore.', category: 'Beaches', image_url: '/images/hero/hero-coast.jpg', is_featured: 0, is_instagram: 0 },
  { title: 'Yala Leopard Wilderness', caption: 'Untamed dry-zone beauty inside Sri Lanka’s premier park.', category: 'Wildlife', image_url: '/images/destinations/yala.jpg', is_featured: 0, is_instagram: 0 },
  { title: 'Kandy Sacred Lake & Temple', caption: 'Peaceful twilight reflecting the heritage of the hill capital.', category: 'Cultural Heritage', image_url: '/images/destinations/kandy.jpg', is_featured: 0, is_instagram: 0 },
  { title: 'Horton Plains World’s End', caption: 'Misty plateau vistas perched above the central escarpment.', category: 'Mountains', image_url: '/images/destinations/horton-plains.jpg', is_featured: 0, is_instagram: 0 },
  { title: 'Haputale & Lipton’s Seat', caption: 'Endless mountain tea ridges unfolding beneath clear dawns.', category: 'Tea Plantations', image_url: '/images/destinations/haputale.jpg', is_featured: 0, is_instagram: 0 },
  { title: 'Unawatuna Turquoise Bay', caption: 'Sheltered coral cove ideal for calm swimming near Galle.', category: 'Beaches', image_url: '/images/destinations/unawatuna.jpg', is_featured: 0, is_instagram: 0 },
];

export function seedDatabase({ forceResetContent = false } = {}) {
  initSchema();

  // 1. Seed initial admin user ONLY if no users exist yet (never overwrites user-changed password)
  const adminCount = db.prepare('SELECT COUNT(*) AS c FROM users').get().c;
  if (adminCount === 0) {
    const initUsername = (process.env.ADMIN_USERNAME || '3ctsrilanka').trim();
    const initPassword = process.env.ADMIN_PASSWORD || '3ctsrilanka@2026';
    const hash = hashPassword(initPassword);
    db.prepare(`
      INSERT INTO users (username, password_hash, role, display_name, must_change_password)
      VALUES (?, ?, 'admin', '3 Ceylon Tours Admin', 0)
    `).run(initUsername, hash);
    console.log(`[seed] Initial admin user "${initUsername}" created securely.`);
  }

  // 2. Seed default website settings (only missing keys unless forceResetContent)
  for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
    if (forceResetContent || getSetting(key) === null) {
      setSetting(key, value);
    }
  }

  // 3. Seed destinations if empty
  const destCount = db.prepare('SELECT COUNT(*) AS c FROM destinations').get().c;
  if (destCount === 0 || forceResetContent) {
    const insertDest = db.prepare(`
      INSERT OR REPLACE INTO destinations (
        slug, name, category, short_description, detailed_description, image_url,
        gallery_urls, activities, best_time, region, latitude, longitude, elevation_m,
        recommended_hours, is_popular, is_published, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
    `);
    for (const d of DESTINATIONS) {
      insertDest.run(
        d.slug,
        d.name,
        d.category,
        d.short_description,
        d.detailed_description,
        d.image_url,
        JSON.stringify([d.image_url]),
        JSON.stringify(d.activities),
        d.best_time,
        d.region,
        d.latitude,
        d.longitude,
        d.elevation_m,
        d.recommended_hours,
        d.is_popular,
        d.sort_order
      );
    }
    console.log(`[seed] Seeded ${DESTINATIONS.length} authentic Sri Lankan destinations.`);
  }

  // 4. Seed tours & day-by-day itineraries if empty
  const tourCount = db.prepare('SELECT COUNT(*) AS c FROM tours').get().c;
  if (tourCount === 0 || forceResetContent) {
    const insertTour = db.prepare(`
      INSERT OR REPLACE INTO tours (
        slug, title, subtitle, category, duration_days, duration_label,
        starting_location, ending_location, description, main_image_url,
        gallery_urls, highlights, included_services, excluded_services,
        price_from, currency, price_mode, is_featured, is_published, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
    `);
    const deleteDays = db.prepare('DELETE FROM tour_days WHERE tour_id = ?');
    const insertDay = db.prepare(`
      INSERT INTO tour_days (
        tour_id, day_number, heading, description, destinations, activities,
        image_url, overnight_location, distance_km, duration_text
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const t of TOURS) {
      const info = insertTour.run(
        t.slug,
        t.title,
        t.subtitle,
        t.category,
        t.duration_days,
        t.duration_label,
        t.starting_location,
        t.ending_location,
        t.description,
        t.main_image_url,
        JSON.stringify(t.gallery_urls),
        JSON.stringify(t.highlights),
        JSON.stringify(t.included_services),
        JSON.stringify(t.excluded_services),
        t.price_from,
        t.currency,
        t.price_mode,
        t.is_featured,
        t.sort_order
      );
      const tourId = Number(info.lastInsertRowid);
      deleteDays.run(tourId);
      for (const day of t.days) {
        insertDay.run(
          tourId,
          day.day_number,
          day.heading,
          day.description,
          JSON.stringify(day.destinations),
          JSON.stringify(day.activities),
          day.image_url,
          day.overnight_location,
          day.distance_km,
          day.duration_text
        );
      }
    }
    console.log(`[seed] Seeded ${TOURS.length} curated tours with full day-by-day itineraries.`);
  }

  // 5. Seed gallery items if empty
  const galCount = db.prepare('SELECT COUNT(*) AS c FROM gallery_images').get().c;
  if (galCount === 0 || forceResetContent) {
    const insertGal = db.prepare(`
      INSERT INTO gallery_images (
        title, caption, category, image_url, is_featured, is_instagram, is_published, sort_order, credit
      ) VALUES (?, ?, ?, ?, ?, ?, 1, ?, 'Verified Wikimedia Commons Photography')
    `);
    GALLERY_ITEMS.forEach((g, idx) => {
      insertGal.run(g.title, g.caption, g.category, g.image_url, g.is_featured, g.is_instagram, idx + 1);
    });
    console.log(`[seed] Seeded ${GALLERY_ITEMS.length} authentic gallery photographs.`);
  }

  // NOTE: No fake guest reviews or fake bookings are ever seeded!
}

// Allow running directly via `node server/seed.js`
if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  seedDatabase();
  console.log('[seed] Done.');
}
