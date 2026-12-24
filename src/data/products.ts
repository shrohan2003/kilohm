import sizes from './pictures.json'

export type Picture = keyof typeof sizes

/** The first digit of a part number is the category, as in the resistor colour code. */
export const CATEGORIES = [
  { digit: 1, id: 'headphones', name: 'Headphones' },
  { digit: 2, id: 'speakers', name: 'Speakers' },
  { digit: 3, id: 'microphones', name: 'Microphones' },
  { digit: 4, id: 'wearables', name: 'Wearables' },
  { digit: 5, id: 'power', name: 'Power and cables' },
  { digit: 6, id: 'computer', name: 'Computer' },
  { digit: 7, id: 'desk', name: 'Desk' },
  { digit: 8, id: 'parts', name: 'Parts and kits' },
  { digit: 9, id: 'cases', name: 'Phone cases' },
] as const
export type CategoryId = (typeof CATEGORIES)[number]['id']

export type Link = 'Bluetooth' | 'USB' | '3.5 mm jack' | '2.4 GHz radio'

export interface Variant {
  id: string
  name: string
  price: number
  stock: number
  picture: Picture
  /** Real width of the picture, when it is framed differently from the first one. */
  mm?: number
}

export interface Product {
  /** Three digits, shown as colour bands. */
  part: number
  slug: string
  name: string
  category: CategoryId
  summary: string
  /** What `variants` differ in, for example "Colour". */
  choice?: string
  variants: [Variant, ...Variant[]]
  morePictures?: Picture[]
  /** Real width in millimetres of what the main picture shows. */
  pictureMm: number
  /** Body size in millimetres: width, height, depth. */
  body: [number, number, number]
  weight: number
  battery?: number
  charging?: number
  /** Second digit of the IP code: how much water it can take. */
  water?: number
  power?: number
  links: Link[]
  warranty: number
  extra: [name: string, value: string][]
  inBox: string
  /** Slug of something it cannot work without and that is not in the box. */
  needs?: string
}

const one = (picture: Picture, price: number, stock: number): [Variant] => [{ id: 'standard', name: 'Standard', price, stock, picture }]

export const products: Product[] = [
  {
    part: 110, slug: 'over-ear-headphones', name: 'Over-ear headphones', category: 'headphones',
    summary: 'Closed back, soft pads. Runs on Bluetooth, or on the cable when the battery is empty.',
    variants: one('headphones-1', 2450, 18), morePictures: ['headphones-2'], pictureMm: 190, body: [168, 190, 78], weight: 212,
    battery: 14, charging: 2.5, links: ['Bluetooth', '3.5 mm jack'], warranty: 12,
    extra: [['Driver', '40 mm'], ['Impedance', '32 Ω'], ['Range', '20 Hz to 20 kHz'], ['Radio', 'FM, built in']], inBox: 'Headphones, 1.2 m audio cable, charging cable',
  },
  {
    part: 120, slug: 'wireless-earbuds', name: 'Wireless earbuds', category: 'headphones',
    summary: 'Two buds and a charging case with a soft, matt finish. The case holds three more charges.',
    choice: 'Colour',
    variants: [
      { id: 'mint', name: 'Mint', price: 1890, stock: 12, picture: 'earbuds-mint' },
      { id: 'yellow', name: 'Yellow', price: 1890, stock: 4, picture: 'earbuds-yellow' },
      { id: 'red', name: 'Red', price: 1690, stock: 9, picture: 'earbuds-red' },
    ],
    pictureMm: 104, body: [45, 54, 21], weight: 46, battery: 4, charging: 1, water: 4, links: ['Bluetooth'], warranty: 6,
    extra: [['Driver', '13 mm'], ['With the case', '16 hours'], ['Each bud', '4 g']], inBox: 'Earbuds, charging case, charging cable',
  },
  {
    part: 130, slug: 'sport-earphones', name: 'Sport earphones', category: 'headphones',
    summary: 'Ear hooks and a flat cable that does not tangle. Buttons sit where your hand finds them while running.',
    variants: one('sport', 990, 23), pictureMm: 230, body: [30, 640, 22], weight: 18, battery: 6, charging: 1.5, water: 5, links: ['Bluetooth'], warranty: 6,
    extra: [['Driver', '10 mm'], ['Microphone', 'In the remote']], inBox: 'Earphones, three sizes of ear tips, charging cable',
  },
  {
    part: 210, slug: 'block-speaker', name: 'Block speaker', category: 'speakers',
    summary: 'A brick with two drivers and a memory card slot. Loud enough for a rooftop, small enough for a bag.',
    variants: one('block-1', 1650, 14), morePictures: ['block-2'], pictureMm: 128, body: [128, 68, 56], weight: 342, battery: 8, charging: 3, power: 6, links: ['Bluetooth', '3.5 mm jack', 'USB'], warranty: 12,
    extra: [['Drivers', '2 × 3 W'], ['Memory card', 'microSD, up to 32 GB']], inBox: 'Speaker, charging cable, audio cable',
  },
  {
    part: 220, slug: 'shower-speaker', name: 'Shower speaker', category: 'speakers',
    summary: 'Holds on to tiles and glass with a suction cup. Skip a song or take a call with wet hands.',
    choice: 'Colour',
    variants: [
      { id: 'pink', name: 'Pink', price: 780, stock: 16, picture: 'shower-pink' },
      { id: 'blue', name: 'Blue', price: 780, stock: 0, picture: 'shower-blue' },
    ],
    morePictures: ['shower-face'], pictureMm: 86, body: [86, 72, 86], weight: 158, battery: 6, charging: 2, water: 5, power: 3, links: ['Bluetooth'], warranty: 6,
    extra: [['Driver', '1 × 3 W'], ['Holds on to', 'Tiles, glass, polished stone']], inBox: 'Speaker, charging cable',
  },
  {
    part: 230, slug: 'pocket-speaker', name: 'Pocket speaker', category: 'speakers',
    summary: 'Plugs straight into a headphone jack. No pairing, no app, and it folds its own cable away.',
    choice: 'Colour',
    variants: [
      { id: 'green', name: 'Green', price: 420, stock: 31, picture: 'mini-green' },
      { id: 'orange', name: 'Orange', price: 420, stock: 26, picture: 'mini-orange' },
      { id: 'yellow', name: 'Yellow', price: 390, stock: 3, picture: 'mini-yellow' },
    ],
    pictureMm: 62, body: [46, 46, 42], weight: 54, battery: 5, charging: 1.5, power: 2, links: ['3.5 mm jack'], warranty: 3,
    extra: [['Driver', '1 × 2 W'], ['Key ring', 'Yes']], inBox: 'Speaker, charging cable',
  },
  {
    part: 310, slug: 'studio-microphone', name: 'Studio microphone', category: 'microphones',
    summary: 'A large condenser microphone in a shock mount, for voices and recorded lessons. Plugs into USB.',
    variants: one('mic-1', 5400, 6), pictureMm: 118, body: [50, 168, 50], weight: 420, links: ['USB'], warranty: 12,
    extra: [['Capsule', '16 mm condenser'], ['Pattern', 'Cardioid'], ['Sample rate', '48 kHz, 16 bit']], inBox: 'Microphone, shock mount, stand adapter, 2 m USB cable',
  },
  {
    part: 320, slug: 'desk-microphone', name: 'Desk microphone', category: 'microphones',
    summary: 'The same shape without the mount. Lighter, cheaper and fine for online classes.',
    variants: one('mic-2', 2900, 11), pictureMm: 172, body: [46, 158, 46], weight: 265, links: ['USB'], warranty: 12,
    extra: [['Capsule', '14 mm condenser'], ['Pattern', 'Cardioid'], ['Sample rate', '44.1 kHz, 16 bit']], inBox: 'Microphone, 1.5 m USB cable',
  },
  {
    part: 410, slug: 'fitness-band', name: 'Fitness band', category: 'wearables',
    summary: 'Steps, sleep and heart rate on one small screen. Charge it twice a month.',
    choice: 'Strap',
    variants: [
      { id: 'black', name: 'Black', price: 1950, stock: 20, picture: 'band-black' },
      { id: 'purple', name: 'Purple', price: 2090, stock: 7, picture: 'band-purple' },
    ],
    pictureMm: 42, body: [16, 40, 11], weight: 19, battery: 360, charging: 2, water: 7, links: ['Bluetooth'], warranty: 12,
    extra: [['Screen', '0.42 inch OLED'], ['Strap', '155 to 210 mm']], inBox: 'Band, strap, charging clip',
  },
  {
    part: 420, slug: 'step-tracker', name: 'Step tracker', category: 'wearables',
    summary: 'A bigger screen that shows the time, the date and your steps together. Shakes for calls.',
    variants: one('track-navy', 1290, 9), pictureMm: 40, body: [20, 46, 12], weight: 26, battery: 120, charging: 1.5, water: 5, links: ['Bluetooth'], warranty: 6,
    extra: [['Screen', '0.86 inch OLED'], ['Strap', '150 to 220 mm']], inBox: 'Tracker, strap, charging cable',
  },
  {
    part: 430, slug: 'quartz-watch', name: 'Quartz watch', category: 'wearables',
    summary: 'No pairing, no charging. One battery runs it for about two years.',
    choice: 'Dial and strap',
    variants: [
      { id: 'white', name: 'White, black strap', price: 2200, stock: 8, picture: 'watch-white' },
      { id: 'black', name: 'Black, black strap', price: 2200, stock: 5, picture: 'watch-black' },
      { id: 'aqua', name: 'Aqua disc', price: 1980, stock: 2, picture: 'watch-aqua' },
      { id: 'wood', name: 'Bamboo, tan leather', price: 2850, stock: 6, picture: 'watch-wood' },
    ],
    pictureMm: 45, body: [41, 41, 9], weight: 44, battery: 17500, water: 3, links: [], warranty: 12,
    extra: [['Movement', 'Quartz'], ['Cell', 'SR626SW'], ['Strap width', '20 mm']], inBox: 'Watch, spare cell',
  },
  {
    part: 510, slug: 'braided-cable', name: 'Braided cable', category: 'power',
    summary: 'Nylon braid over a USB-A cable. The metal ends do not bend loose after a year of use.',
    choice: 'Length and colour',
    variants: [
      { id: '1m-white', name: '1 m, white', price: 320, stock: 60, picture: 'cable-white' },
      { id: '1m-gold', name: '1 m, gold', price: 340, stock: 41, picture: 'cable-gold', mm: 110 },
      { id: '2m-black', name: '2 m, black', price: 450, stock: 35, picture: 'cable-black', mm: 160 },
    ],
    pictureMm: 90, body: [12, 1000, 7], weight: 28, power: 12, links: ['USB'], warranty: 12,
    extra: [['Current', 'Up to 2.4 A'], ['Computer end', 'USB-A']], inBox: 'One cable',
  },
  {
    part: 520, slug: 'wall-charger', name: 'Wall charger', category: 'power',
    summary: 'One USB-A port and round pins that fit the sockets at home. Stays cool at full load.',
    variants: one('charger', 650, 38), pictureMm: 40, body: [40, 82, 24], weight: 48, power: 12, links: ['USB'], warranty: 12,
    extra: [['Input', '100 to 240 V, 50/60 Hz'], ['Output', '5 V, 2.4 A'], ['Plug', 'Type C']], inBox: 'Charger, without a cable', needs: 'braided-cable',
  },
  {
    part: 530, slug: 'cork-charger', name: 'Cork wireless charger', category: 'power',
    summary: 'Put the phone down on the cross and it charges. Cork outside, so nothing slides or scratches.',
    variants: one('qi', 1480, 13), pictureMm: 94, body: [94, 24, 94], weight: 112, power: 10, links: ['USB'], warranty: 12,
    extra: [['Works through', 'Cases up to 4 mm'], ['Input', '9 V, 1.67 A'], ['Cable', '1.5 m, fixed']], inBox: 'Charging pad, without a wall charger', needs: 'wall-charger',
  },
  {
    part: 610, slug: 'desk-mouse', name: 'Low mouse', category: 'computer',
    summary: 'Low and wide with a dark red shell. The receiver hides under the battery cover.',
    variants: one('mouse-red', 890, 22), pictureMm: 105, body: [62, 36, 105], weight: 78, battery: 1440, links: ['2.4 GHz radio'], warranty: 12,
    extra: [['Resolution', '1,600 dpi'], ['Buttons', '3 and a wheel'], ['Cells', '1 × AA']], inBox: 'Mouse, USB receiver, one AA cell',
  },
  {
    part: 620, slug: 'wing-mouse', name: 'Wing mouse', category: 'computer',
    summary: 'Side wings hold your thumb and little finger off the desk. Three speeds on one button.',
    variants: one('mouse-black', 1150, 0), pictureMm: 72, body: [72, 38, 110], weight: 92, battery: 960, links: ['2.4 GHz radio'], warranty: 12,
    extra: [['Resolution', '800, 1,600 or 2,400 dpi'], ['Buttons', '5 and a wheel'], ['Cells', '2 × AAA']], inBox: 'Mouse, USB receiver, two AAA cells',
  },
  {
    part: 630, slug: 'usb-stick', name: 'USB stick', category: 'computer',
    summary: 'Brushed metal with a cap. Bigger sizes cost less for each gigabyte.',
    choice: 'Size',
    variants: [
      { id: '32gb', name: '32 GB', price: 480, stock: 44, picture: 'stick' },
      { id: '64gb', name: '64 GB', price: 690, stock: 29, picture: 'stick' },
      { id: '128gb', name: '128 GB', price: 1150, stock: 5, picture: 'stick' },
    ],
    pictureMm: 62, body: [62, 18, 9], weight: 13, links: ['USB'], warranty: 24,
    extra: [['Port', 'USB 3.0'], ['Reads', '90 MB/s'], ['Writes', '25 MB/s']], inBox: 'USB stick',
  },
  {
    part: 640, slug: 'rugged-drive', name: 'Rugged drive', category: 'computer',
    summary: 'An aluminium drive in a rubber frame. Made to be dropped by accident, not on purpose.',
    choice: 'Size',
    variants: [
      { id: '1tb', name: '1 TB', price: 7900, stock: 7, picture: 'drive' },
      { id: '2tb', name: '2 TB', price: 11200, stock: 3, picture: 'drive' },
    ],
    pictureMm: 138, body: [89, 145, 25], weight: 310, water: 4, links: ['USB'], warranty: 24,
    extra: [['Port', 'USB 3.0'], ['Reads', '130 MB/s'], ['Drop', '1.2 m on to wood']], inBox: 'Drive, short USB cable',
  },
  {
    part: 710, slug: 'arm-lamp', name: 'Arm lamp', category: 'desk',
    summary: 'A steel shade on a wooden arm with four joints. Stays exactly where you leave it.',
    variants: one('lamp-wood', 4600, 4), pictureMm: 300, body: [300, 596, 160], weight: 1850, power: 40, links: [], warranty: 24,
    extra: [['Lamp holder', 'E27'], ['Cable', '1.8 m with switch'], ['Bulb', 'Not included']], inBox: 'Lamp, spanner for the joints',
  },
  {
    part: 720, slug: 'desk-clock', name: 'Desk clock', category: 'desk',
    summary: 'A brass ring, a white face and a second hand that sweeps instead of ticking.',
    variants: one('clock', 1750, 10), pictureMm: 110, body: [110, 110, 45], weight: 240, battery: 8760, links: [], warranty: 12,
    extra: [['Movement', 'Quartz, silent'], ['Cells', '1 × AA']], inBox: 'Clock, one AA cell',
  },
  {
    part: 810, slug: 'breadboard', name: 'Breadboard', category: 'parts',
    summary: 'Build a circuit without solder, take it apart and build the next one.',
    variants: one('breadboard', 260, 80), pictureMm: 165, body: [165, 9, 55], weight: 78, links: [], warranty: 3,
    extra: [['Contacts', '830'], ['Pitch', '2.54 mm'], ['Wire', '0.3 to 0.8 mm']], inBox: 'One breadboard with a sticky back',
  },
  {
    part: 820, slug: 'jumper-wires', name: 'Jumper wires', category: 'parts',
    summary: 'Ten colours, so you can follow a circuit back. Pins on both ends.',
    variants: one('jumpers', 90, 120), pictureMm: 200, body: [26, 200, 3], weight: 8, links: [], warranty: 3,
    extra: [['Pieces', '10'], ['Length', '200 mm'], ['Pitch', '2.54 mm']], inBox: 'Ten wires',
  },
  {
    part: 830, slug: 'rover-kit', name: 'Rover kit', category: 'parts',
    summary: 'Gears, tracks, switches and two motors in a bag. An afternoon of building, then it drives.',
    variants: one('robot', 1850, 8), pictureMm: 260, body: [170, 60, 100], weight: 236, battery: 3, links: [], warranty: 3,
    extra: [['Motors', '2, with gearboxes'], ['Cells', '2 × AA, not included'], ['Tools', 'Small screwdriver, side cutters']], inBox: 'All parts and a printed plan',
  },
  {
    part: 910, slug: 'phone-case', name: 'Printed phone case', category: 'cases',
    summary: 'A soft case for 4.7 inch phones with a raised edge around the screen.',
    choice: 'Print',
    variants: [
      { id: 'ocean', name: 'Ocean', price: 550, stock: 17, picture: 'case-ocean' },
      { id: 'prism', name: 'Prism', price: 550, stock: 12, picture: 'case-prism' },
      { id: 'splash', name: 'Splash', price: 490, stock: 0, picture: 'case-splash' },
      { id: 'charcoal', name: 'Charcoal', price: 550, stock: 21, picture: 'case-charcoal' },
      { id: 'glitter', name: 'Gold glitter', price: 690, stock: 6, picture: 'case-gold' },
      { id: 'lines', name: 'Silver lines', price: 690, stock: 4, picture: 'case-lines' },
    ],
    pictureMm: 70, body: [70, 141, 10], weight: 22, links: [], warranty: 1,
    extra: [['Fits', '138.4 × 67.3 × 7.3 mm phones'], ['Material', 'TPU'], ['Raised edge', '0.8 mm']], inBox: 'One case, no phone',
  },
]

const bySlug = new Map(products.map((p) => [p.slug, p]))
export const findProduct = (slug: string | undefined | null) => (slug ? bySlug.get(slug) : undefined)
export const variantOf = (product: Product, id?: string | null): Variant => product.variants.find((v) => v.id === id) ?? product.variants.find((v) => v.stock > 0) ?? product.variants[0]
export const inStock = (product: Product) => product.variants.some((v) => v.stock > 0)
export const priceFrom = (product: Product) => Math.min(...product.variants.map((v) => v.price))
export const categoryOf = (product: Product) => CATEGORIES.find((c) => c.id === product.category)!
