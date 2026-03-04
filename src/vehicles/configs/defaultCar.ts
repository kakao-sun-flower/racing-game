import type { VehicleConfig } from '../../core/types';

export const defaultCarConfig: VehicleConfig = {
  name: 'Default Sedan',
  type: 'sedan',
  mass: 1500,
  maxEngineForce: 3000,
  maxBrakeForce: 150,
  maxSteerAngle: 0.5,
  topSpeed: 200,
  wheelRadius: 0.3,
  wheelPositions: {
    frontLeft: [-0.8, 0, 1.2],
    frontRight: [0.8, 0, 1.2],
    rearLeft: [-0.8, 0, -1.2],
    rearRight: [0.8, 0, -1.2],
  },
  suspensionStiffness: 40,
  suspensionDamping: 3.0,
  suspensionRestLength: 0.3,
  frictionSlip: 2.0,
  rollInfluence: 0.05,
  cameraFollow: {
    distance: 8,
    height: 4,
    lookAhead: 4,
  },
};
