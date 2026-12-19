// Sample data for the guest pages.
// TODO (backend): replace this file with an API call, e.g. GET /api/locations
// Add a real photo by setting `image: '/images/your-photo.jpg'` (put it in /public/images).

export const locations = [
  {
    id: 'bashundhara-city',
    name: 'Bashundhara City Parking',
    area: 'Panthapath, Dhaka',
    address: 'Basement 1–3, Bashundhara City Shopping Complex, Panthapath, Dhaka 1215',
    pricePerHour: 80,
    totalSpaces: 120,
    availableSpaces: 24,
    distanceKm: 1.2,
    tier: 'Standard',
    hours: 'Open 24 hours',
    tone: 'slate',
    lat: 23.751,
    lng: 90.391,
    description:
      'A large, well-lit multi-level basement garage right beside one of the busiest shopping complexes in the city. Wide bays, clear signage and attendants on every floor.',
    amenities: ['CCTV monitored', 'Covered parking', 'Security guards', 'Well lit', 'Accessible bays'],
  },
  {
    id: 'jamuna-future-park',
    name: 'Jamuna Future Park',
    area: 'Bashundhara R/A, Dhaka',
    address: 'Gate 2 Parking Deck, Jamuna Future Park, Bashundhara R/A, Dhaka 1229',
    pricePerHour: 100,
    totalSpaces: 180,
    availableSpaces: 41,
    distanceKm: 3.8,
    tier: 'Premium',
    hours: '8 AM – 11 PM',
    tone: 'sky',
    lat: 23.813,
    lng: 90.424,
    description:
      'Spacious covered bays with EV charging points and smart bay sensors that guide you straight to an empty space. Ideal for long shopping or cinema trips.',
    amenities: ['EV charging', 'Covered parking', 'CCTV monitored', 'Smart bay sensors', 'Accessible bays'],
  },
  {
    id: 'gulshan-avenue',
    name: 'Gulshan Avenue Parking',
    area: 'Gulshan 2, Dhaka',
    address: 'Road 41, Gulshan Avenue, Gulshan 2, Dhaka 1212',
    pricePerHour: 120,
    totalSpaces: 60,
    availableSpaces: 8,
    distanceKm: 4.4,
    tier: 'Premium',
    hours: 'Open 24 hours',
    tone: 'sand',
    lat: 23.7925,
    lng: 90.4163,
    description:
      'Prime covered parking in the heart of Gulshan, a short walk from offices, restaurants and embassies. Limited bays, so it fills up quickly on weekdays.',
    amenities: ['Covered parking', 'Valet assistance', 'CCTV monitored', 'Security guards', 'Well lit'],
  },
  {
    id: 'motijheel-commercial',
    name: 'Motijheel Commercial Parking',
    area: 'Motijheel, Dhaka',
    address: 'Dilkusha C/A, Motijheel Commercial Area, Dhaka 1000',
    pricePerHour: 60,
    totalSpaces: 90,
    availableSpaces: 33,
    distanceKm: 6.1,
    tier: 'Standard',
    hours: '6 AM – 10 PM',
    tone: 'slate',
    lat: 23.733,
    lng: 90.4172,
    description:
      'An affordable, secure lot in the middle of the business district. A smart pick for full working days, with easy access from the main road.',
    amenities: ['Security guards', 'CCTV monitored', 'Well lit', 'Open-air lot'],
  },
  {
    id: 'dhanmondi-lake',
    name: 'Dhanmondi Lake Parking',
    area: 'Dhanmondi, Dhaka',
    address: 'Road 8/A, Dhanmondi R/A, Dhaka 1205',
    pricePerHour: 70,
    totalSpaces: 50,
    availableSpaces: 0,
    distanceKm: 2.9,
    tier: 'Standard',
    hours: '7 AM – 11 PM',
    tone: 'sky',
    lat: 23.7461,
    lng: 90.3742,
    description:
      'A convenient lot near the lake, popular with evening visitors and nearby cafés. Currently full, so check back soon or pick another location.',
    amenities: ['CCTV monitored', 'Security guards', 'Well lit', 'Open-air lot'],
  },
  {
    id: 'uttara-sector-7',
    name: 'Uttara Sector 7 Parking',
    area: 'Uttara, Dhaka',
    address: 'Rajlokkhi Road, Sector 7, Uttara, Dhaka 1230',
    pricePerHour: 60,
    totalSpaces: 70,
    availableSpaces: 29,
    distanceKm: 11.5,
    tier: 'Standard',
    hours: 'Open 24 hours',
    tone: 'sand',
    lat: 23.8759,
    lng: 90.3995,
    description:
      'Handy parking next to Uttara’s main metro access, perfect for park-and-ride commuters who want a secure spot all day.',
    amenities: ['Covered parking', 'CCTV monitored', 'Security guards', 'Metro access'],
  },
]

export function getLocations() {
  let pricing = {}
  let demoLocations = []
  let adminLocations = []
  try {
    pricing = JSON.parse(localStorage.getItem('parkflow_admin_pricing') || '{}')
    demoLocations = JSON.parse(localStorage.getItem('parkflow_demo_locations') || '[]')
    adminLocations = JSON.parse(localStorage.getItem('parkflow_admin_locations') || '[]')
  } catch {
    return locations
  }
  const configured = locations.map((location) => {
    const rate = pricing[location.name]?.base
    const demoLocation = demoLocations.find((item) => item.name === location.name)
    return {
      ...location,
      pricePerHour: Number.isFinite(rate) ? rate : location.pricePerHour,
      availableSpaces: Number.isFinite(demoLocation?.freeSpaces) ? demoLocation.freeSpaces : location.availableSpaces,
    }
  }).filter((location) => !adminLocations.some((item) => item.name === location.name && item.status === 'Maintenance'))
  const existingNames = new Set(locations.map((location) => location.name))
  const addedLocations = demoLocations
    .filter((location) => !existingNames.has(location.name) && !adminLocations.some((item) => item.name === location.name && item.status === 'Maintenance'))
    .map((location) => ({
      id: location.id,
      name: location.name,
      area: location.area,
      address: location.address,
      pricePerHour: location.hourlyRate,
      totalSpaces: location.totalSpaces,
      availableSpaces: location.freeSpaces,
      distanceKm: location.distanceKm,
      tier: 'Standard',
      hours: 'Open 24 hours',
      tone: 'slate',
      lat: location.lat,
      lng: location.lng,
      description: `${location.name} provides convenient parking at ${location.address}.`,
      amenities: location.features,
    }))
  return [...configured, ...addedLocations]
}

export const getLocation = (id) => getLocations().find((location) => location.id === id)

export const getLowestRate = () => Math.min(...getLocations().map((location) => location.pricePerHour))
