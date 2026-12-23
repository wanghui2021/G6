import type { AABB, AABBVector3 } from '../types/aabb';

export class Bounds implements AABB {
  public center: AABBVector3 = [0, 0, 0];

  public halfExtents: AABBVector3 = [0, 0, 0];

  public min: AABBVector3 = [0, 0, 0];

  public max: AABBVector3 = [0, 0, 0];

  public setMinMax(min: AABBVector3, max: AABBVector3) {
    for (let i = 0; i < 3; i++) {
      this.min[i] = min[i];
      this.max[i] = max[i];
      this.center[i] = (min[i] + max[i]) / 2;
      this.halfExtents[i] = (max[i] - min[i]) / 2;
    }
  }
}
