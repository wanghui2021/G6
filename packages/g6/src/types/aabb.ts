export type AABBVector3 = [number, number, number];

export interface AABB {
  center: AABBVector3;
  halfExtents: AABBVector3;
  min: AABBVector3;
  max: AABBVector3;
  setMinMax(min: AABBVector3, max: AABBVector3): void;
}
