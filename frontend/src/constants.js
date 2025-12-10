export const API_BASE = 'http://localhost:8080'

export const NYC_BOUNDS = {
  minLat: 40.4774,
  maxLat: 40.9176,
  minLng: -74.2591,
  maxLng: -73.7004,
}

export const BOROUGH_BOUNDS = {
  Manhattan: { minLat: 40.6994, maxLat: 40.8820, minLng: -74.0206, maxLng: -73.9071 },
  Brooklyn: { minLat: 40.5707, maxLat: 40.7395, minLng: -74.0420, maxLng: -73.8334 },
  Queens: { minLat: 40.5423, maxLat: 40.8010, minLng: -73.9625, maxLng: -73.7004 },
  Bronx: { minLat: 40.7855, maxLat: 40.9176, minLng: -73.9339, maxLng: -73.7654 },
  'Staten Island': { minLat: 40.4960, maxLat: 40.6489, minLng: -74.2591, maxLng: -74.0522 },
}

export const BOROUGH_OPTIONS = [
  { label: 'Manhattan', value: 'Manhattan', boroughId: 1 },
  { label: 'Brooklyn', value: 'Brooklyn', boroughId: 2 },
  { label: 'Queens', value: 'Queens', boroughId: 3 },
  { label: 'Bronx', value: 'Bronx', boroughId: 4 },
  { label: 'Staten Island', value: 'Staten Island', boroughId: 5 },
]

export const ROOM_TYPES = ['ENTIRE', 'PRIVATE', 'SHARED']

export const CRIME_TYPES = ['FELONY', 'MISDEMEANOR', 'VIOLATION']
