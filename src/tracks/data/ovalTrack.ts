import type { TrackData } from '../../core/types';

export const ovalTrack: TrackData = {
  name: 'Oval Circuit',
  difficulty: 'easy',
  laps: 3,
  width: 14,
  spline: [
    { position: [0, 0, 100], banking: 0, widthScale: 1 },
    { position: [80, 0, 80], banking: 0, widthScale: 1 },
    { position: [100, 0, 0], banking: 0, widthScale: 1 },
    { position: [80, 0, -80], banking: 0, widthScale: 1 },
    { position: [0, 0, -100], banking: 0, widthScale: 1 },
    { position: [-80, 0, -80], banking: 0, widthScale: 1 },
    { position: [-100, 0, 0], banking: 0, widthScale: 1 },
    { position: [-80, 0, 80], banking: 0, widthScale: 1 },
  ],
  checkpoints: [
    {
      position: [0, 0, 100],
      forward: [1, 0, 0],
      width: 14,
    },
    {
      position: [100, 0, 0],
      forward: [0, 0, -1],
      width: 14,
    },
    {
      position: [0, 0, -100],
      forward: [-1, 0, 0],
      width: 14,
    },
    {
      position: [-100, 0, 0],
      forward: [0, 0, 1],
      width: 14,
    },
  ],
  startPositions: [
    [0, 0.5, 95],
    [4, 0.5, 95],
    [0, 0.5, 90],
    [4, 0.5, 90],
  ],
  startRotation: Math.PI / 2,
};
