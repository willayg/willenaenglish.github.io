// Stable spelling theme IDs. Do not reorder or renumber existing themes.
// A textbook unit and a theme are separate identities; themes may repeat.
export const SPELLING_LEVELS = Object.freeze([
  {
    "id": 1,
    "key": "mountain",
    "title": "Mountain",
    "tint": "#8affee",
    "audioLevel": 1
  },
  {
    "id": 2,
    "key": "jungle",
    "title": "The Endless Canopy",
    "tint": "#9cff85",
    "audioLevel": 2
  },
  {
    "id": 3,
    "key": "fire",
    "title": "Ashen Peaks",
    "tint": "#ff6a29",
    "audioLevel": 3
  },
  {
    "id": 4,
    "key": "water",
    "title": "The Sunken Kingdom",
    "tint": "#39ffe1",
    "audioLevel": 4
  },
  {
    "id": 5,
    "key": "bone",
    "title": "The Hollow",
    "tint": "#c58aff",
    "audioLevel": 5
  },
  {
    "id": 6,
    "key": "clock",
    "title": "The Clockwork City",
    "tint": "#ffc35c",
    "audioLevel": 6
  },
  {
    "id": 7,
    "key": "ice",
    "title": "The Frozen Wastes",
    "tint": "#c6f5ff",
    "audioLevel": 7
  },
  {
    "id": 8,
    "key": "rift",
    "title": "Beyond Gravity",
    "tint": "#d6baff",
    "audioLevel": 8
  },
  {
    "id": 9,
    "key": "spore",
    "title": "Sporewood",
    "tint": "#7affbf",
    "audioLevel": 9
  },
  {
    "id": 10,
    "key": "desert",
    "title": "Endless Sands",
    "tint": "#ffae46",
    "audioLevel": 10
  },
  {
    "id": 11,
    "key": "kingdom",
    "title": "Forgotten Kingdom",
    "tint": "#a3f0c5",
    "audioLevel": 11
  },
  {
    "id": 12,
    "key": "fracture",
    "title": "The Fracture",
    "tint": "#75eaff",
    "audioLevel": 12
  }
].map(Object.freeze));
export function spellingLevel(value) {
  const id = Number(value);
  return SPELLING_LEVELS.find(level => level.id === id) || SPELLING_LEVELS[0];
}
export function spellingThemeForUnitIndex(index) {
  if (!Number.isSafeInteger(index) || index < 0) throw new RangeError('Invalid unit index');
  return SPELLING_LEVELS[index % SPELLING_LEVELS.length];
}
