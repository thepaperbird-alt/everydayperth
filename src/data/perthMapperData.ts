export interface MapHighlightItem {
  name: string;
  note: string;
  mapsQuery: string;
}

export interface PerthMapArea {
  id: string;
  name: string;
  shortName: string;
  tagline: string;
  suburbs: string;
  mapsQuery: string;
  /** SVG polygon/path d attribute in 680x560 coordinate space */
  path: string;
  /** Label anchor coordinates inside SVG */
  labelX: number;
  labelY: number;
  /** Soft pastel fill when unselected */
  baseFill: string;
  /** Stronger accent fill on hover/active */
  activeFill: string;
  parks: MapHighlightItem[];
  stores: MapHighlightItem[];
  restaurants: MapHighlightItem[];
  landmarks: MapHighlightItem[];
}

export const PERTH_MAP_AREAS: PerthMapArea[] = [
  {
    id: 'fremantle',
    name: 'Fremantle & Port',
    shortName: 'Fremantle',
    tagline: 'Historic coastal port city with lively cafes, markets & beaches',
    suburbs: 'Fremantle · South Fremantle · East Fremantle · White Gum Valley',
    mapsQuery: 'Fremantle WA',
    path: 'M 172 316 L 244 306 L 284 316 L 286 398 L 194 404 L 176 364 Z',
    labelX: 231,
    labelY: 356,
    baseFill: '#E6E8FF',
    activeFill: '#5B5CE6',
    parks: [
      {
        name: 'Esplanade Park & Ferris Wheel',
        note: 'Shady Norfolk pines, big playground, youth plaza & weekend events.',
        mapsQuery: 'Esplanade Park Fremantle WA',
      },
      {
        name: 'South Beach & Dog Beach',
        note: 'Calm swimming water, sunset grassed area & dedicated dog beach.',
        mapsQuery: 'South Beach Fremantle WA',
      },
      {
        name: 'Booyeembara Park',
        note: 'Native bushland park, lake, walking trails & skate park near White Gum Valley.',
        mapsQuery: 'Booyeembara Park Fremantle WA',
      },
    ],
    stores: [
      {
        name: 'Fremantle Markets',
        note: 'Iconic heritage hall (Fri–Sun) for fresh produce, Indian street food & local crafts.',
        mapsQuery: 'Fremantle Markets WA',
      },
      {
        name: 'FOMO Freo & High Street Mall',
        note: 'Retail precinct, Asian street-food court, boutiques & everyday groceries.',
        mapsQuery: 'FOMO Freo Fremantle WA',
      },
    ],
    restaurants: [
      {
        name: 'Cappuccino Strip (South Terrace)',
        note: 'Fremantle’s famous alfresco strip of cafes, gelato bars, pubs & restaurants.',
        mapsQuery: 'South Terrace Cappuccino Strip Fremantle WA',
      },
      {
        name: 'Fishing Boat Harbour (Kailis’ & Little Creatures)',
        note: 'Waterfront fish & chips, craft brewery dining & harbour views.',
        mapsQuery: 'Fremantle Fishing Boat Harbour WA',
      },
      {
        name: 'South Fremantle (South Terrace)',
        note: 'Trendy brunch spots, sourdough bakeries & neighbourhood bistros.',
        mapsQuery: 'South Terrace South Fremantle WA',
      },
    ],
    landmarks: [
      {
        name: 'Fremantle Hospital',
        note: 'Major southern metro public hospital on Alma Street.',
        mapsQuery: 'Fremantle Hospital WA',
      },
      {
        name: 'Fremantle Prison & WA Maritime Museum',
        note: 'UNESCO World Heritage site and waterfront museum at Victoria Quay.',
        mapsQuery: 'Fremantle Prison WA',
      },
    ],
  },
  {
    id: 'perth-cbd',
    name: 'Perth CBD & Kings Park',
    shortName: 'Perth CBD',
    tagline: 'City centre shopping, riverside dining & world-famous botanic park',
    suburbs: 'Perth CBD · Northbridge · West Perth · East Perth · Kings Park',
    mapsQuery: 'Perth CBD WA',
    path: 'M 294 188 L 434 188 L 422 252 L 352 264 L 296 254 Z',
    labelX: 360,
    labelY: 224,
    baseFill: '#E0EAFF',
    activeFill: '#4F46E5',
    parks: [
      {
        name: 'Kings Park & Botanic Garden',
        note: 'One of the world’s largest inner-city parks with skyline views & treetop walk.',
        mapsQuery: 'Kings Park and Botanic Garden Perth WA',
      },
      {
        name: 'Elizabeth Quay & Supreme Court Gardens',
        note: 'Waterfront promenade, ferry terminal, carousel & splash park.',
        mapsQuery: 'Elizabeth Quay Perth WA',
      },
    ],
    stores: [
      {
        name: 'Hay Street & Murray Street Malls',
        note: 'Central pedestrian shopping strips, Forrest Chase & London Court.',
        mapsQuery: 'Hay Street Mall Perth WA',
      },
      {
        name: 'Watertown Brand Outlet (West Perth)',
        note: 'Discounted outlet clothing, sports & homewares stores.',
        mapsQuery: 'Watertown Brand Outlet Centre West Perth WA',
      },
    ],
    restaurants: [
      {
        name: 'Northbridge (William St & James St)',
        note: 'Perth’s biggest multicultural dining hub — Indian, Asian, ramen & late-night eats.',
        mapsQuery: 'William Street Northbridge Perth WA',
      },
      {
        name: 'Hibernian Place & Brookfield Place',
        note: 'Polished city restaurants, coffee roasters & after-work dining.',
        mapsQuery: 'Brookfield Place Perth WA',
      },
    ],
    landmarks: [
      {
        name: 'Perth Train Station & Underground',
        note: 'Main hub connecting Fremantle, Mandurah, Joondalup & Airport lines.',
        mapsQuery: 'Perth Station WA',
      },
      {
        name: 'WA Museum Boola Bardip & Art Gallery',
        note: 'Perth Cultural Centre museums and family exhibitions.',
        mapsQuery: 'WA Museum Boola Bardip Perth WA',
      },
    ],
  },
  {
    id: 'western-suburbs',
    name: 'Western Suburbs & Beaches',
    shortName: 'Western Beaches',
    tagline: 'Iconic sunset beaches, leafy cafés & boutique high streets',
    suburbs: 'Cottesloe · Subiaco · Claremont · City Beach · Nedlands',
    mapsQuery: 'Cottesloe Beach WA',
    path: 'M 178 188 L 288 188 L 288 262 L 246 294 L 176 300 Z',
    labelX: 232,
    labelY: 242,
    baseFill: '#E6F4FE',
    activeFill: '#0284C7',
    parks: [
      {
        name: 'Cottesloe Beach & Terraced Lawns',
        note: 'Perth’s postcard sunset beach with crystal-clear water & shady pines.',
        mapsQuery: 'Cottesloe Beach WA',
      },
      {
        name: 'Bold Park & Reabold Hill',
        note: 'Coastal bushland reserve with panoramic city-to-ocean lookout.',
        mapsQuery: 'Bold Park City Beach WA',
      },
    ],
    stores: [
      {
        name: 'Claremont Quarter',
        note: 'Upscale fashion, lifestyle stores, groceries & dining courtyard.',
        mapsQuery: 'Claremont Quarter WA',
      },
      {
        name: 'Subiaco Rokeby Road & Farmers Market',
        note: 'Boutique shops, bookstores & lively Saturday morning Subi Farmers Market.',
        mapsQuery: 'Rokeby Road Subiaco WA',
      },
    ],
    restaurants: [
      {
        name: 'Marine Parade Cottesloe',
        note: 'Beachfront cafes, Il Lido Italian & Indigo Oscar sunset dining.',
        mapsQuery: 'Marine Parade Cottesloe WA',
      },
      {
        name: 'City Beach Waterfront (Odyssea & Clancy’s)',
        note: 'Relaxed oceanfront restaurants right beside the sand and playground.',
        mapsQuery: 'City Beach Restaurants WA',
      },
    ],
    landmarks: [
      {
        name: 'UWA Crawley & Blue Boat House',
        note: 'Historic university campus and Perth’s famous riverside photo spot.',
        mapsQuery: 'Crawley Edge Boatshed Perth WA',
      },
    ],
  },
  {
    id: 'south-perth',
    name: 'South Perth & Vic Park',
    shortName: 'South Perth & Vic Park',
    tagline: 'Foreshore skyline views, Perth Zoo & Perth’s favourite food strip',
    suburbs: 'South Perth · Victoria Park · Como · Burswood · Kensington',
    mapsQuery: 'South Perth WA',
    path: 'M 294 276 L 352 274 L 444 260 L 456 336 L 368 344 L 296 318 Z',
    labelX: 374,
    labelY: 306,
    baseFill: '#ECE9FE',
    activeFill: '#7C3AED',
    parks: [
      {
        name: 'South Perth Foreshore (Sir James Mitchell Park)',
        note: 'Wide riverfront lawns with the best panoramic view of the Perth CBD skyline.',
        mapsQuery: 'Sir James Mitchell Park South Perth WA',
      },
      {
        name: 'Perth Zoo',
        note: 'Tree-lined zoo home to Australian wildlife, elephants, lions & penguins.',
        mapsQuery: 'Perth Zoo South Perth WA',
      },
    ],
    stores: [
      {
        name: 'Angelo Street & Mends Street Precinct',
        note: 'Village boutiques, gourmet grocers, bakeries & ferry jetty shops.',
        mapsQuery: 'Mends Street South Perth WA',
      },
      {
        name: 'The Park Centre (East Vic Park)',
        note: 'Everyday supermarkets, Asian grocers & local retail along Albany Hwy.',
        mapsQuery: 'The Park Centre East Victoria Park WA',
      },
    ],
    restaurants: [
      {
        name: 'Albany Highway Food Strip (Victoria Park)',
        note: 'Huge stretch of Indian, Malaysian, Thai, Korean BBQ, dessert bars & cafes.',
        mapsQuery: 'Albany Highway Victoria Park restaurants WA',
      },
      {
        name: 'Crown Perth & Optus Stadium Dining',
        note: 'Riverside restaurants, cafes & weekend stadium precinct dining.',
        mapsQuery: 'Crown Perth Burswood WA',
      },
    ],
    landmarks: [
      {
        name: 'Optus Stadium & Matagarup Bridge',
        note: 'Major sports/concerts arena with riverside playgrounds & zip-line.',
        mapsQuery: 'Optus Stadium Perth WA',
      },
    ],
  },
  {
    id: 'melville-cannington',
    name: 'Booragoon, Melville & Cannington',
    shortName: 'Booragoon & Cannington',
    tagline: 'Major southern shopping hubs, calm river bays & family suburbs',
    suburbs: 'Booragoon · Applecross · Melville · Murdoch · Cannington · Willetton',
    mapsQuery: 'Booragoon WA',
    path: 'M 294 328 L 368 352 L 464 344 L 542 366 L 526 434 L 294 434 Z',
    labelX: 412,
    labelY: 394,
    baseFill: '#E6F7F0',
    activeFill: '#059669',
    parks: [
      {
        name: 'Point Walter Reserve & Sandbar',
        note: 'Iconic 1km Swan River sandbar, riverside picnic lawns & cafe.',
        mapsQuery: 'Point Walter Reserve Bicton WA',
      },
      {
        name: 'Piney Lakes Reserve & Wireless Hill Park',
        note: 'Peaceful bushland walking loops, wetlands & lookout views.',
        mapsQuery: 'Wireless Hill Park Ardross WA',
      },
    ],
    stores: [
      {
        name: 'Westfield Booragoon',
        note: 'Major southern-suburbs shopping mall close to Fremantle (Myer, David Jones, Coles).',
        mapsQuery: 'Westfield Booragoon WA',
      },
      {
        name: 'Westfield Carousel (Cannington)',
        note: 'Perth’s largest shopping centre with rooftop dining, HOYTS & big-box retail.',
        mapsQuery: 'Westfield Carousel Cannington WA',
      },
      {
        name: 'Canning Vale & Willetton Indian Grocers',
        note: 'Popular southern corridor for Indian supermarkets & spice stores.',
        mapsQuery: 'Indian grocery stores Willetton Cannington WA',
      },
    ],
    restaurants: [
      {
        name: 'Westfield Carousel Rooftop Dining',
        note: 'Outdoor restaurants, grills, bubble tea & family dining terrace.',
        mapsQuery: 'Westfield Carousel Rooftop Dining WA',
      },
      {
        name: 'Applecross Village (Ardross St) & Bull Creek',
        note: 'Leafy cafes, popular Indian restaurants & neighbourhood bistros.',
        mapsQuery: 'Ardross Street Applecross WA',
      },
    ],
    landmarks: [
      {
        name: 'Fiona Stanley Hospital & Murdoch University',
        note: 'WA’s flagship tertiary hospital and major southern medical/education hub.',
        mapsQuery: 'Fiona Stanley Hospital Murdoch WA',
      },
    ],
  },
  {
    id: 'cockburn-south',
    name: 'Cockburn & Southern Lakes',
    shortName: 'Cockburn & Lakes',
    tagline: 'Family theme parks, wetland playgrounds, Coogee coast & big retail',
    suburbs: 'Bibra Lake · Coogee · Success · Cockburn Central · Spearwood',
    mapsQuery: 'Cockburn Central WA',
    path: 'M 196 412 L 288 408 L 292 442 L 522 442 L 496 528 L 222 528 Z',
    labelX: 356,
    labelY: 486,
    baseFill: '#FEF3E2',
    activeFill: '#D97706',
    parks: [
      {
        name: 'Bibra Lake Regional Playground',
        note: 'Award-winning inclusive children’s playground, 6km lake loop & turtle viewing.',
        mapsQuery: 'Bibra Lake Regional Playground WA',
      },
      {
        name: 'Coogee Beach & Omeo Wreck Snorkel Trail',
        note: 'Calm turquoise water, shark net, coastal playground & shallow shipwreck snorkel.',
        mapsQuery: 'Coogee Beach WA',
      },
      {
        name: 'Manning Park (Hamilton Hill)',
        note: 'Lakefront picnic lawns, bush trails & ridge stairs with ocean views.',
        mapsQuery: 'Manning Park Hamilton Hill WA',
      },
    ],
    stores: [
      {
        name: 'Cockburn Gateway Shopping City',
        note: 'Super convenient southern mall (Coles, Woolworths, ALDI, Kmart, BIG W).',
        mapsQuery: 'Cockburn Gateway Shopping City Success WA',
      },
      {
        name: 'Spudshed Jandakot & Phoenix Shopping Centre',
        note: '24-hour WA produce bargains at Spudshed and everyday essentials in Spearwood.',
        mapsQuery: 'Spudshed Jandakot WA',
      },
    ],
    restaurants: [
      {
        name: 'Port Coogee Marina Cafes',
        note: 'Relaxed waterfront coffee, fish & chips and sunset dining by the boats.',
        mapsQuery: 'Port Coogee Marina WA',
      },
      {
        name: 'Cockburn Gateway Dining Piazza',
        note: 'Family-friendly restaurants, casual dining & dessert cafes.',
        mapsQuery: 'Cockburn Gateway Dining WA',
      },
    ],
    landmarks: [
      {
        name: 'Adventure World & Cockburn ARC',
        note: 'Perth’s main theme & water park plus massive aquatic & recreation centre.',
        mapsQuery: 'Adventure World Perth Bibra Lake WA',
      },
    ],
  },
  {
    id: 'north-coast',
    name: 'Northern Suburbs & Coast',
    shortName: 'Northern Coast',
    tagline: 'Surf beaches, AQWA marine park, Karrinyup & Joondalup hubs',
    suburbs: 'Scarborough · Karrinyup · Hillarys · Joondalup · Innaloo',
    mapsQuery: 'Scarborough Beach Perth WA',
    path: 'M 164 28 L 434 28 L 434 180 L 178 180 L 170 108 Z',
    labelX: 300,
    labelY: 106,
    baseFill: '#E2F5F9',
    activeFill: '#0891B2',
    parks: [
      {
        name: 'Scarborough Beach Esplanade',
        note: 'Beachfront amphitheatre, heated ocean pool, playground & sunset markets.',
        mapsQuery: 'Scarborough Beach Esplanade WA',
      },
      {
        name: 'Yellagonga Regional Park & Lake Monger',
        note: 'Scenic lakes, black swans, flat walking tracks & picnic spots.',
        mapsQuery: 'Lake Monger Reserve Wembley WA',
      },
    ],
    stores: [
      {
        name: 'Karrinyup Shopping Centre',
        note: 'Major coastal fashion, dining & cinema complex (Zara, Sephora, HOYTS).',
        mapsQuery: 'Karrinyup Shopping Centre WA',
      },
      {
        name: 'IKEA Perth (Innaloo) & Lakeside Joondalup',
        note: 'WA’s only IKEA store plus the northern suburbs’ largest shopping centre.',
        mapsQuery: 'IKEA Perth Innaloo WA',
      },
    ],
    restaurants: [
      {
        name: 'Hillarys Boat Harbour',
        note: 'Boardwalk seafood, gelato, family cafes & calm sheltered lagoon beach.',
        mapsQuery: 'Hillarys Boat Harbour WA',
      },
      {
        name: 'Scarborough Foreshore Dining',
        note: 'Ocean-view eateries, burger bars & summer Thursday night food trucks.',
        mapsQuery: 'Scarborough Beach restaurants WA',
      },
    ],
    landmarks: [
      {
        name: 'AQWA — The Aquarium of WA',
        note: 'Walk-through underwater shark & reef tunnel at Hillarys Boat Harbour.',
        mapsQuery: 'AQWA Aquarium of Western Australia Hillarys WA',
      },
    ],
  },
  {
    id: 'swan-valley',
    name: 'Swan Valley & Perth Hills',
    shortName: 'Swan Valley & Hills',
    tagline: 'Wildlife parks, chocolate factories, wineries & forest waterfalls',
    suburbs: 'Whiteman Park · Henley Brook · Guildford · Kalamunda · Mundaring',
    mapsQuery: 'Swan Valley WA',
    path: 'M 442 28 L 648 28 L 648 332 L 548 352 L 464 334 L 444 252 L 442 184 Z',
    labelX: 550,
    labelY: 174,
    baseFill: '#ECFDF3',
    activeFill: '#16A34A',
    parks: [
      {
        name: 'Whiteman Park & Caversham Wildlife Park',
        note: 'Hand-feed kangaroos, meet koalas, vintage trams & shady bush picnic zones.',
        mapsQuery: 'Caversham Wildlife Park Whiteman Park WA',
      },
      {
        name: 'John Forrest & Lesmurdie Falls National Parks',
        note: 'Perth Hills waterfalls, jarrah forests, kangaroo sightings & hiking trails.',
        mapsQuery: 'Lesmurdie Falls National Park WA',
      },
    ],
    stores: [
      {
        name: 'Margaret River Chocolate Co. & House of Honey',
        note: 'Free tastings, local WA honey, nougat & gourmet valley treats.',
        mapsQuery: 'Margaret River Chocolate Company Swan Valley WA',
      },
      {
        name: 'Costco Perth Airport & DFO Perth',
        note: 'Bulk warehouse groceries (Costco) and huge brand-outlet mall (DFO).',
        mapsQuery: 'DFO Perth Airport WA',
      },
    ],
    restaurants: [
      {
        name: 'Swan Valley Breweries & Winery Kitchens',
        note: 'Family-friendly lawn dining at Bailey Brewing Co., Mandoon & Sandalford.',
        mapsQuery: 'Mandoon Estate Swan Valley WA',
      },
      {
        name: 'Guildford Historic Cafes (James Street)',
        note: 'Heritage pubs, bakeries & antique-strip brunch spots.',
        mapsQuery: 'James Street Guildford WA',
      },
    ],
    landmarks: [
      {
        name: 'Perth Airport (T1–T4)',
        note: 'International & domestic terminals linked by the Airport Train Line.',
        mapsQuery: 'Perth Airport WA',
      },
    ],
  },
  {
    id: 'rottnest',
    name: 'Rottnest Island (Wadjemup)',
    shortName: 'Rottnest Island',
    tagline: 'Car-free island paradise 25 mins by ferry from Fremantle',
    suburbs: 'Thomson Bay · The Basin · Pinky Beach · Wadjemup Lighthouse',
    mapsQuery: 'Rottnest Island WA',
    path: 'M 28 302 C 32 280, 74 274, 108 286 C 122 292, 124 316, 106 326 C 78 338, 30 330, 28 302 Z',
    labelX: 75,
    labelY: 306,
    baseFill: '#E0F2FE',
    activeFill: '#0284C7',
    parks: [
      {
        name: 'The Basin & Pinky Beach',
        note: 'Crystal-clear natural reef pool for swimming, snorkelling & lighthouse sunsets.',
        mapsQuery: 'The Basin Rottnest Island WA',
      },
      {
        name: 'Quokka Spotting & Island Bike Loop',
        note: 'Rent bikes from Thomson Bay to explore 63 beaches and 20 bays.',
        mapsQuery: 'Rottnest Island Visitor Centre WA',
      },
    ],
    stores: [
      {
        name: 'Rottnest Bakery & General Store',
        note: 'Famous island meat pies, jam doughnuts, groceries & bike hire.',
        mapsQuery: 'Rottnest Bakery WA',
      },
    ],
    restaurants: [
      {
        name: 'Isola Bar e Cibo & Hotel Rottnest',
        note: 'Waterfront Italian dining and relaxed beachside pub lunches.',
        mapsQuery: 'Hotel Rottnest Thomson Bay WA',
      },
    ],
    landmarks: [
      {
        name: 'Fremantle B-Shed & Northport Ferries',
        note: 'Fastest 25-minute Rottnest Express / SeaLink ferry crossing from Fremantle.',
        mapsQuery: 'Rottnest Express B Shed Fremantle WA',
      },
    ],
  },
];
