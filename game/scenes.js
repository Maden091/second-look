// Scene registry for Second Look v3

import { SCENE_TEA_PARTY, SCENE_EXPRESS_PLATFORM } from './scenes-part1.js';
import { SCENE_CHAOTIC_KITCHEN, SCENE_GRAND_GALLERY } from './scenes-part2.js';

export const SCENES = [
  SCENE_TEA_PARTY,
  SCENE_EXPRESS_PLATFORM,
  SCENE_CHAOTIC_KITCHEN,
  SCENE_GRAND_GALLERY,
];

export function getSceneByIndex(index) {
  const safe = ((index % SCENES.length) + SCENES.length) % SCENES.length;
  return SCENES[safe];
}
