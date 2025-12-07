export const API_BASE = 'http://localhost:8080'

export const NYC_BOUNDS = {
  minLat: 40.4774,
  maxLat: 40.9176,
  minLng: -74.2591,
  maxLng: -73.7004,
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
