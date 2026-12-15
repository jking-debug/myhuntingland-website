/* Seed data for the MyHuntingLand prototype.
   All ranches, people, prices and photos are fictional sample data. */

const TOWNS = {
  'Cotulla':      { county: 'La Salle', lat: 28.44, lon: -99.23 },
  'Encinal':      { county: 'La Salle', lat: 28.04, lon: -99.36 },
  'Hebbronville': { county: 'Jim Hogg', lat: 27.31, lon: -98.68 },
  'Falfurrias':   { county: 'Brooks',   lat: 27.23, lon: -98.14 },
  'Kingsville':   { county: 'Kleberg',  lat: 27.52, lon: -97.86 },
  'Riviera':      { county: 'Kleberg',  lat: 27.33, lon: -97.82 },
  'Anahuac':      { county: 'Chambers', lat: 29.77, lon: -94.68 }
};
const SPECIES = ['Whitetail', 'Mule deer', 'Elk', 'Turkey', 'Dove', 'Duck', 'Quail', 'Hog', 'Javelina', 'Bobcat', 'Coyote', 'Alligator'];
const GAME_LABEL = { 'Whitetail': 'Whitetail deer', 'Mule deer': 'Mule deer', 'Elk': 'Elk', 'Turkey': 'Turkey', 'Dove': 'Dove', 'Duck': 'Ducks', 'Quail': 'Quail', 'Hog': 'Hogs', 'Alligator': 'Alligator', 'Javelina': 'Javelina', 'Bobcat': 'Bobcats', 'Coyote': 'Coyotes' };
function gameLabel(x) { return GAME_LABEL[x] || x; }
const EXOTIC_NOTE = 'Sample data: each property lists the exotic species its manager reports on the property.';
const TERM_META = {
  annual: { label: 'Annual lease', plural: 'Annual leases', noun: 'annual leases', unit: ' / yr', unitWord: 'per year', blurb: 'Join a property for the full season, with annual dues and a membership agreement.' },
  seasonal: { label: 'Seasonal lease', plural: 'Seasonal leases', noun: 'seasonal leases', unit: ' / season per hunter', unitWord: 'per season', blurb: 'Hunt one season on a property with a seasonal agreement and no annual commitment.' },
  day: { label: 'Day hunt', plural: 'Day hunts', noun: 'day hunts', unit: ' / day per hunter', unitWord: 'per day', blurb: 'Book a single day. No membership and no annual agreement.' }
};
TERM_META.lease = { label: 'Lease', plural: 'Leases', noun: 'leases', unit: '', unitWord: 'per person', blurb: 'Annual leases run a full year with a membership agreement. Seasonal leases cover one hunting season with no annual commitment.' };
const AMENITIES = ['Lodge', 'RV hookups', 'Electricity', 'Water', 'Pool'];

const TODAY_LABEL = 'Nov 25, 2026';

function SEED() {
  return {
    /* ---------- marketplace listings (other managers' ranches) ---------- */
    listings: [
      { id: 1, term: 'annual', name: 'Caliche Creek Ranch', town: 'Cotulla', acres: 2400, price: 4800, type: 'Individual', open: 4, total: 12,
        species: ['Whitetail', 'Hog', 'Quail', 'Dove'], exotics: ['Axis deer', 'Blackbuck antelope'], amen: ['Lodge', 'Electricity', 'Pool'],
        fence: 'Low fence', season: 'Archery through spring turkey', avail: 'Jan 1, 2027', days: 3, pal: 0, scene: 'windmill', dx: 8, dy: -6,
        desc: 'Rolling brush country with live oak mottes and a seasonal creek that holds game through the dry months. Hunters share a renovated lodge, a skinning shed, and a network of feeders and blinds.' },
      { id: 2, term: 'annual', name: 'Los Alamos Brush Ranch', town: 'Encinal', acres: 3100, price: 5500, type: 'Individual', open: 1, total: 10,
        species: ['Whitetail', 'Javelina', 'Dove'], exotics: ['Aoudad'], amen: ['Lodge', 'Electricity', 'Water'],
        fence: 'Low fence', season: 'General season', avail: 'Jan 15, 2027', days: 6, pal: 2, scene: 'oak', dx: -6, dy: 8,
        desc: 'Thick native brush broken by food plots and caliche roads south of Encinal. Individual memberships include blind access, a shared lodge, and electricity at camp.' },
      { id: 3, term: 'annual', name: 'Dos Cuervos Ranch', town: 'Hebbronville', acres: 1950, price: 3900, type: 'Individual', open: 3, total: 12,
        species: ['Whitetail', 'Quail', 'Hog', 'Duck'], exotics: [], amen: ['Electricity', 'Water', 'RV hookups'],
        fence: 'Low fence', season: 'Archery through spring turkey', avail: 'Dec 15, 2026', days: 9, pal: 1, scene: 'tank', dx: -10, dy: -8,
        desc: 'A working cattle property with hunting reserved for hunters on the north pasture. Windmill-fed water and low-fence boundaries keep game moving through the property.' },
      { id: 4, term: 'annual', name: 'Santa Rita Flats', town: 'Hebbronville', acres: 5200, price: 62000, type: 'Full property', open: 1, total: 1,
        species: ['Whitetail', 'Turkey', 'Quail', 'Hog', 'Javelina', 'Duck', 'Coyote', 'Bobcat'], exotics: ['Axis deer', 'Nilgai', 'Blackbuck antelope', 'Gemsbok'], amen: ['Lodge', 'Electricity', 'Water', 'RV hookups', 'Pool'],
        fence: 'Low fence', season: 'Archery through spring turkey', avail: 'Jan 1, 2027', days: 12, pal: 3, scene: 'blind', dx: 12, dy: 10,
        desc: 'Full-property lease for a group or family with exclusive use of the entire property. Includes a bunkhouse and an established network of blinds and feeders.' },
      { id: 5, term: 'annual', name: 'Palo Blanco Ranch', town: 'Kingsville', acres: 1200, price: 3200, type: 'Individual', open: 5, total: 15,
        species: ['Whitetail', 'Dove', 'Duck'], exotics: ['Axis deer', 'Fallow deer', 'Sika deer', 'Blackbuck antelope'], amen: ['Electricity', 'Water'],
        fence: 'High fence', season: 'General season', avail: 'Jan 1, 2027', days: 2, pal: 4, scene: 'feeder', dx: 6, dy: -10,
        desc: 'High-fence acreage near Kingsville with a small group of long-term hunters. Camp access includes power, water, and a processing area.' },
      { id: 6, term: 'annual', name: 'Laguna Seca Ranch', town: 'Riviera', acres: 2000, price: 4100, type: 'Individual', open: 2, total: 8,
        species: ['Whitetail', 'Dove', 'Quail', 'Hog'], exotics: ['Nilgai'], amen: ['Lodge', 'Electricity'],
        fence: 'Low fence', season: 'Archery through spring turkey', avail: 'Feb 1, 2027', days: 15, pal: 5, scene: 'tank', dx: -8, dy: 6,
        desc: 'Coastal-plain property near Riviera with open grassland, brush strips, and seasonal ponds. Strong dove and quail habitat alongside whitetail.' },
      { id: 7, term: 'annual', name: 'Cinco Aguas Ranch', town: 'Falfurrias', acres: 2800, price: 5200, type: 'Individual', open: 3, total: 12,
        species: ['Whitetail', 'Turkey', 'Hog', 'Coyote'], exotics: ['Axis deer', 'Aoudad'], amen: ['Lodge', 'Electricity', 'Water', 'RV hookups'],
        fence: 'Low fence', season: 'General season', avail: 'Jan 10, 2027', days: 5, pal: 0, scene: 'oak', dx: 10, dy: 4,
        desc: 'Five stock tanks and a mix of mesquite and native grasses south of Falfurrias. Hunters hunt from permanent blinds with a shared lodge on site.' },
      { id: 8, term: 'annual', name: 'Rincon Mesquite Ranch', town: 'Cotulla', acres: 900, price: 2800, type: 'Individual', open: 6, total: 20,
        species: ['Whitetail', 'Dove', 'Hog', 'Bobcat', 'Coyote'], exotics: [], amen: ['Electricity', 'Water'],
        fence: 'Low fence', season: 'General season', avail: 'Dec 1, 2026', days: 1, pal: 2, scene: 'windmill', dx: -12, dy: -4,
        desc: 'A smaller, budget-friendly lease outside Cotulla with plenty of open positions and a friendly hunter group. Basic camp with electricity and water.' },
      { id: 9, term: 'seasonal', name: 'Brasada Creek Ranch', town: 'Cotulla', acres: 2100, price: 2400, type: 'Individual', open: 3, total: 6, sz: { name: 'Late general season', dates: 'Dec 1, 2026 to Jan 17, 2027' },
        species: ['Whitetail', 'Hog', 'Dove', 'Coyote'], exotics: ['Axis deer'], amen: ['Lodge', 'Electricity'],
        fence: 'Low fence', season: 'General season', avail: 'Dec 1, 2026', days: 2, pal: 3, scene: 'oak', dx: -4, dy: 6,
        desc: 'Hunt the late general season on a brush-country lease with a shared lodge and a skinning shed. One season, one agreement, no annual commitment; a small group keeps pressure low.' },
      { id: 10, term: 'seasonal', name: 'Sendero Viejo Ranch', town: 'Falfurrias', acres: 1650, price: 1900, type: 'Individual', open: 2, total: 4, sz: { name: 'Spring turkey season', dates: 'Mar 20 to Apr 30, 2027' },
        species: ['Whitetail', 'Turkey', 'Quail'], exotics: [], amen: ['Lodge', 'RV hookups', 'Water'],
        fence: 'Low fence', season: 'Spring turkey season', avail: 'Mar 20, 2027', days: 7, pal: 1, scene: 'blind', dx: 6, dy: -6,
        desc: 'Four spots for spring turkey on a quiet property south of Falfurrias. Bring your own camp or use the lodge, and hunt the whole season with one agreement.' },
      { id: 16, term: 'seasonal', name: 'Palo Blanco Creek Ranch', town: 'Hebbronville', acres: 1500, price: 1800, type: 'Individual', open: 4, total: 6, sz: { name: 'Late general season', dates: 'Dec 1, 2026 to Jan 17, 2027' },
        species: ['Whitetail', 'Hog', 'Coyote'], exotics: [], amen: ['Electricity', 'Water'],
        fence: 'Low fence', season: 'General season through February', avail: 'Dec 1, 2026', days: 4, pal: 2, scene: 'windmill', dx: 5, dy: 2,
        desc: 'A modest brush-country lease for hunters who want one season in the field at a lower price. Shared skinning shed and a good well.' },
      { id: 17, term: 'seasonal', name: 'Las Animas Ranch', town: 'Encinal', acres: 2900, price: 4800, type: 'Individual', open: 2, total: 5, sz: { name: 'Full 2027 fall season', dates: 'Oct 2, 2027 to Jan 16, 2028' },
        species: ['Whitetail', 'Turkey', 'Hog', 'Duck'], exotics: ['Nilgai', 'Axis deer'], amen: ['Lodge', 'Electricity'],
        fence: 'High fence', season: 'Archery through general season', avail: 'Oct 2, 2027', days: 1, pal: 4, scene: 'blind', dx: -3, dy: -5,
        desc: 'High-fence acreage with a lodge, leased for the whole fall season from archery through the late general season. Few spots keep the group small.' },
      { id: 18, term: 'seasonal', name: 'Rio Grulla Hunting Club', town: 'Falfurrias', acres: 1100, price: 2100, type: 'Individual', open: 3, total: 8, sz: { name: 'Dove and quail season', dates: 'Sep 1, 2027 to Feb 28, 2028' },
        species: ['Dove', 'Quail', 'Whitetail', 'Bobcat'], exotics: [], amen: ['RV hookups', 'Electricity', 'Water'],
        fence: 'Low fence', season: 'Bird season', avail: 'Sep 1, 2027', days: 6, pal: 3, scene: 'oak', dx: 2, dy: 4,
        desc: 'A seasonal club lease with RV hookups, good for quail and dove hunters who also want deer in season.' },
      { id: 11, term: 'day', name: 'Mesquite Flats Day Hunts', town: 'Encinal', acres: 2600, price: 750, type: 'Individual', open: 4, total: 4, maxHunters: 4, guided: true, huntType: 'Guided whitetail and hog hunt',
        dates: ['2026-11-28', '2026-11-29', '2026-12-05', '2026-12-06', '2026-12-12', '2026-12-13', '2026-12-19', '2027-01-02'], includes: ['Guide', 'Field dressing', 'Lunch'],
        species: ['Whitetail', 'Hog'], exotics: ['Axis deer', 'Aoudad'], amen: ['Electricity'],
        fence: 'Low fence', season: 'Day hunts through January', avail: 'Weekends', days: 2, pal: 2, scene: 'blind', dx: 4, dy: -4,
        desc: 'A guided morning or evening hunt from a prepared blind, with a guide who knows the property. Hog and whitetail are common, and aoudad and axis deer are on the property. Meet at the gate before sunrise.' },
      { id: 12, term: 'day', name: 'Cuervo Draw Dove and Quail', town: 'Hebbronville', acres: 1400, price: 250, type: 'Individual', open: 8, total: 8, maxHunters: 8, guided: false, huntType: 'Self-guided dove and quail hunt',
        dates: ['2026-11-28', '2026-11-29', '2026-12-05', '2026-12-06', '2026-12-12', '2026-12-13', '2026-12-19', '2026-12-20', '2027-01-02', '2027-01-03'], includes: ['Shaded stands', 'Water and ice'],
        species: ['Dove', 'Quail'], exotics: [], amen: ['Electricity', 'Water'],
        fence: 'Low fence', season: 'Day hunts through the bird seasons', avail: 'Weekends', days: 1, pal: 4, scene: 'tank', dx: -2, dy: 8,
        desc: 'Open, self-guided bird hunting over fields and water. Up to eight hunters per day; bring your own dog and gear. Directions and the gate code are sent after your booking is confirmed.' },
      { id: 13, term: 'day', name: 'Blackbuck Basin Ranch', town: 'Kingsville', acres: 1800, price: 3000, type: 'Individual', open: 2, total: 2, maxHunters: 2, guided: true, huntType: 'Guided exotic hunt', huntDays: 2, lodging: 'included',
        dates: ['2026-12-05', '2026-12-19', '2027-01-09'], includes: ['Guide', 'Meals', 'Field dressing'],
        species: ['Whitetail'], exotics: ['Blackbuck antelope', 'Axis deer', 'Fallow deer'], amen: ['Lodge', 'Electricity'],
        fence: 'High fence', season: 'Day hunts through February', avail: 'Weekends', days: 3, pal: 5, scene: 'feeder', dx: 8, dy: 2,
        desc: 'High-fence exotic hunts with a guide, meals and field dressing included. Two hunters per day keeps it personal. Trophy fees, if any, are set by the property and confirmed before you book.' },
      { id: 14, term: 'day', name: 'Brush Country Hog Hunts', town: 'Cotulla', acres: 3000, price: 250, type: 'Individual', open: 3, total: 3, maxHunters: 3, guided: true, huntType: 'Guided hog hunt',
        dates: ['2026-11-27', '2026-11-28', '2026-12-04', '2026-12-05', '2026-12-11', '2026-12-12', '2026-12-18', '2026-12-19'], includes: ['Guide', 'Field dressing'],
        species: ['Hog'], exotics: [], amen: ['Electricity'],
        fence: 'Low fence', season: 'Year-round hog hunts', avail: 'Fridays and Saturdays', days: 4, pal: 0, scene: 'windmill', dx: 10, dy: -8,
        desc: 'Evening hog hunts over bait sites with a guide. Hogs are plentiful on this big brush property and there is no bag limit. Meet at the barn one hour before dusk.' },
      { id: 15, term: 'day', name: 'Riviera Bottoms Ranch', town: 'Riviera', acres: 1500, price: 750, type: 'Individual', open: 3, total: 3, maxHunters: 3, guided: true, huntType: 'Guided whitetail hunt',
        dates: ['2026-11-28', '2026-12-05', '2026-12-06', '2026-12-12', '2026-12-26', '2027-01-02'], includes: ['Guide', 'Lunch', 'Field dressing'],
        species: ['Whitetail', 'Dove'], exotics: ['Nilgai'], amen: ['Lodge', 'Electricity'],
        fence: 'Low fence', season: 'Day hunts through the general season', avail: 'Weekends', days: 6, pal: 2, scene: 'tank', dx: -10, dy: 4,
        desc: 'Guided whitetail hunts on open coastal-plain property with nilgai crossing the pastures. Three hunters per day, lunch at the lodge, and field dressing when you are done.' }
,
      { id: 19, term: 'day', name: 'Anahuac Bayou Gator Hunts', town: 'Anahuac', acres: 900, price: 3000, type: 'Individual', open: 2, total: 2, maxHunters: 2, guided: true, huntType: 'Guided alligator hunt', huntDays: 2, lodging: 'available',
        dates: ['2027-09-10', '2027-09-17'], includes: ['Guide and boat', 'Gear and tackle', 'Help with tags and processing'],
        species: ['Alligator', 'Duck'], exotics: [], amen: ['Electricity'],
        fence: 'Low fence', season: 'September alligator season', avail: 'Weekends', days: 6, pal: 3, scene: 'tank', dx: 6, dy: 4,
        desc: 'Guided alligator hunts on private coastal marsh and bayou, run from a boat at night with an experienced guide. Hunters need the Texas Parks and Wildlife alligator permit and tags, and the guide walks you through the process before you book. Two hunters per day.' }

    ],

    /* ---------- the demo manager's ranch (profile the AI uses) ---------- */
    ranch: {
      name: 'Dos Arroyos Ranch', town: 'Hebbronville', county: 'Jim Hogg', acres: 1850, capacity: 16, open: 2,
      species: ['Whitetail', 'Quail', 'Dove', 'Hog'], exotics: ['Axis deer', 'Blackbuck antelope'],
      amen: ['Lodge (sleeps 10)', 'Electricity', 'Water', 'Feeders', 'Elevated blinds'],
      fence: 'Low fence', season: 'Archery through spring turkey', photos: 6,
      price: 4200
    },
    draft: null,          // AI listing draft
    published: false,     // is the demo ranch live on the marketplace

    /* ---------- manager data ---------- */
    members: [
      { id: 'm1',  name: 'Alex Rivera',     email: 'alex.rivera@example.com',  dues: 4200, status: 'due',     since: 2023 },
      { id: 'm2',  name: 'Marcus Delgado',  email: 'm.delgado@example.com',    dues: 4200, status: 'paid',    since: 2021 },
      { id: 'm3',  name: 'Tom Hartley',     email: 't.hartley@example.com',    dues: 4200, status: 'paid',    since: 2019 },
      { id: 'm4',  name: 'Ben Okafor',      email: 'ben.okafor@example.com',   dues: 4200, status: 'paid',    since: 2022 },
      { id: 'm5',  name: 'Sam Whitaker',    email: 's.whitaker@example.com',   dues: 4200, status: 'paid',    since: 2020 },
      { id: 'm6',  name: 'Priya Nair',      email: 'priya.nair@example.com',   dues: 4200, status: 'paid',    since: 2024 },
      { id: 'm7',  name: 'Wes Calloway',    email: 'wes.calloway@example.com', dues: 4200, status: 'paid',    since: 2018 },
      { id: 'm8',  name: 'Luis Montoya',    email: 'l.montoya@example.com',    dues: 4200, status: 'paid',    since: 2023 },
      { id: 'm9',  name: 'Dana Kessler',    email: 'dana.kessler@example.com', dues: 4200, status: 'due',     since: 2022 },
      { id: 'm10', name: 'Cole Brannigan',  email: 'c.brannigan@example.com',  dues: 4200, status: 'paid',    since: 2021 },
      { id: 'm11', name: 'Jess Navarro',    email: 'jess.navarro@example.com', dues: 4200, status: 'paid',    since: 2025 },
      { id: 'm12', name: 'Ray Tillman',     email: 'ray.tillman@example.com',  dues: 4200, status: 'due',     since: 2020 },
      { id: 'm13', name: 'Hank Doyle',      email: 'hank.doyle@example.com',   dues: 4200, status: 'overdue', since: 2019 },
      { id: 'm14', name: 'Eli Strand',      email: 'eli.strand@example.com',   dues: 4200, status: 'paid',    since: 2025 }
    ],
    apps: [
      { id: 'a1', name: 'Jordan Pike', party: 1, email: 'jordan.pike@example.com', when: '2 days ago', via: 'Marketplace',
        note: 'Hunted South Texas leases for six years. Hunter safety certified. Looking for a long-term lease with a good group.', ref: 'Referred by Wes Calloway', status: 'pending' },
      { id: 'a2', name: 'Casey Whitfield', party: 1, email: 'casey.whitfield@example.com', when: '4 days ago', via: 'Marketplace',
        note: 'Bowhunter looking for a lease that allows archery from October. I can provide two references.', ref: '', status: 'pending' },
      { id: 'a3', name: 'Noah Fischer', party: 1, email: 'noah.fischer@example.com', when: '6 days ago', via: 'Marketplace',
        note: 'First lease membership. Completed hunter education last year and can start in December.', ref: '', status: 'pending' }
    ],
    announcements: [
      { id: 'n1', title: 'Feeder refill weekend, Dec 5 and 6', body: 'We are refilling all feeders on Saturday morning. Meet at the lodge at 7 AM; lunch is on the property. Please log your hours with Rene.', when: 'Nov 20, 2026', isNew: false },
      { id: 'n2', title: 'Property rules reminder for the general season', body: 'Please sign in at the gate every visit, keep to marked roads after dark, and record harvests with the manager within 24 hours.', when: 'Nov 3, 2026', isNew: false }
    ],
    docs: [
      { id: 'd1', name: 'Hunting rules 2026-27', kind: 'PDF', updated: 'Oct 28, 2026' },
      { id: 'd2', name: 'Liability waiver and insurance certificate', kind: 'PDF', updated: 'Oct 28, 2026' },
      { id: 'd3', name: 'Property boundary and road map', kind: 'PDF', updated: 'Sep 12, 2026' },
      { id: 'd4', name: '2027 membership agreement (template)', kind: 'Agreement', updated: 'Nov 10, 2026' }
    ],
    activity: [
      { t: '2 days ago', txt: 'Hank Doyle is 12 days past due on 2026 dues' },
      { t: '3 days ago', txt: 'Feeder refill weekend posted to hunters' },
      { t: 'Last week', txt: 'Priya Nair paid dues by bank transfer' }
    ],
    agreementSigned: false,   // Alex's 2027 agreement
    paidAlex: false,
    pins: [
      { id: 'p1',  type: 'blind',  name: 'North Pasture Blind',      x: 140, y: 85,  note: 'Elevated box blind, seats two. Faces east toward the north food plot.' },
      { id: 'p2',  type: 'blind',  name: 'Creek Bottom Blind',       x: 265, y: 225, note: 'Ground blind in the oaks above the creek crossing.' },
      { id: 'p3',  type: 'blind',  name: 'East Food Plot Blind',     x: 455, y: 110, note: 'Elevated blind overlooking the east food plot. Best on a north wind.' },
      { id: 'p4',  type: 'blind',  name: 'South Tank Blind',         x: 345, y: 325, note: 'Ground blind on the dam of the south stock tank.' },
      { id: 'p5',  type: 'blind',  name: 'Mesquite Flat Blind',      x: 150, y: 290, note: 'Elevated blind on the west fence line.' },
      { id: 'p6',  type: 'feeder', name: 'North Feeder',             x: 185, y: 125, note: 'Timed feeder, 30 yards from the North Pasture Blind.' },
      { id: 'p7',  type: 'feeder', name: 'Creek Feeder',             x: 300, y: 190, note: 'Timed feeder north of the creek crossing.' },
      { id: 'p8',  type: 'feeder', name: 'East Plot Feeder',         x: 420, y: 150, note: 'Protein feeder at the east food plot.' },
      { id: 'p9',  type: 'feeder', name: 'South Tank Feeder',        x: 385, y: 295, note: 'Timed feeder near the south tank.' },
      { id: 'p10', type: 'feeder', name: 'West Flat Feeder',         x: 205, y: 255, note: 'Timed feeder near the mesquite flat.' },
      { id: 'p11', type: 'stand',  name: 'Oak Motte Stand',          x: 225, y: 160, note: 'Ladder stand in the live oak motte.' },
      { id: 'p12', type: 'stand',  name: 'Fence Line Tripod',        x: 495, y: 235, note: 'Tripod stand on the east boundary road.' },
      { id: 'p13', type: 'camera', name: 'Camera 1: North Feeder',   x: 200, y: 108, note: 'Trail camera on the North Feeder.' },
      { id: 'p14', type: 'camera', name: 'Camera 2: Creek Feeder',   x: 315, y: 175, note: 'Trail camera on the Creek Feeder.' },
      { id: 'p15', type: 'camera', name: 'Camera 3: East Plot',      x: 435, y: 135, note: 'Trail camera on the East Plot Feeder.' },
      { id: 'p16', type: 'camera', name: 'Camera 4: South Tank',     x: 400, y: 280, note: 'Trail camera on the South Tank Feeder.' },
      { id: 'p17', type: 'gate',   name: 'Main Gate',                x: 72,  y: 335, note: 'Main entrance off the county road. Sign in at the gate box.' },
      { id: 'p18', type: 'gate',   name: 'Back Gate',                x: 525, y: 62,  note: 'Locked back gate for the east boundary road.' }
    ],
    cams: [
      { id: 'c1', name: 'North Feeder' },
      { id: 'c2', name: 'Creek Feeder' },
      { id: 'c3', name: 'East Plot' },
      { id: 'c4', name: 'South Tank' }
    ],
    photos: [
      { id: 'ph1',  cam: 'c1', when: 'Nov 24 · 5:41 AM', temp: '46°F', subject: 'buck' },
      { id: 'ph2',  cam: 'c2', when: 'Nov 24 · 6:12 AM', temp: '45°F', subject: 'doe' },
      { id: 'ph3',  cam: 'c4', when: 'Nov 23 · 9:58 PM', temp: '52°F', subject: 'hog' },
      { id: 'ph4',  cam: 'c3', when: 'Nov 23 · 6:30 AM', temp: '47°F', subject: 'buck' },
      { id: 'ph5',  cam: 'c1', when: 'Nov 22 · 7:05 PM', temp: '58°F', subject: 'doe' },
      { id: 'ph6',  cam: 'c2', when: 'Nov 22 · 5:50 AM', temp: '49°F', subject: 'buck' },
      { id: 'ph7',  cam: 'c3', when: 'Nov 21 · 6:44 PM', temp: '60°F', subject: 'doe' },
      { id: 'ph8',  cam: 'c4', when: 'Nov 21 · 3:12 AM', temp: '50°F', subject: 'hog' },
      { id: 'ph9',  cam: 'c1', when: 'Nov 20 · 6:20 AM', temp: '44°F', subject: 'doe' },
      { id: 'ph10', cam: 'c2', when: 'Nov 20 · 7:31 PM', temp: '57°F', subject: 'buck' },
      { id: 'ph11', cam: 'c3', when: 'Nov 19 · 5:58 AM', temp: '43°F', subject: 'doe' },
      { id: 'ph12', cam: 'c4', when: 'Nov 19 · 6:41 PM', temp: '59°F', subject: 'buck' }
    ],

    /* ---------- hunter-side state ---------- */
    f: { q: '', counties: [], mapMode: 'tx', mapTool: 'pan', countyOpen: false, cdq: '', moreOpen: false, stateOpen: false, term: 'lease', date: '', style: [], town: 'All', region: 'All', regions: [], regionOpen: '', gameOpen: false, species: [], exotics: [], exoticOpen: false, states: [], amen: [], price: 'any', acres: 0, types: [], sort: 'new' },
    view: 'list',
    selPin: null,
    favs: [],
    alerts: [],
    pinSel: null,
    mapFilter: { blind: true, feeder: true, stand: true, camera: true, gate: true },
    addMode: null,
    camFilter: 'all',
    appTab: 'pending',

    /* ---------- demo walkthrough progress ---------- */
    flags: { published: false, applied: false, approved: false, paid: false, signed: false, announced: false },
    modal: null,
    guideOpen: false
  };
}
