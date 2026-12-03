import type { AssetImage } from '../contracts/asset-manifest.js';
import type { HeroAnchorCoordinateSpace, HeroAnchorFrame } from '../contracts/hero-anchors.js';
import type { Foothold, Ladder, NpcPlacement, Portal } from '../contracts/definitions.js';
import type { HudBounds } from '../contracts/ports.js';

export type TerrainPoint = { x: number; y: number };

/** Move a label clear of the HUD when its natural position is covered. */
export function labelYOutsideHud(
  label: HudBounds, viewport: HudBounds, hud: HudBounds, placement: 'above' | 'below' = 'below',
): number {
  const left = viewport.x + hud.x * viewport.width;
  const right = left + hud.width * viewport.width;
  const top = viewport.y + hud.y * viewport.height;
  const bottom = top + hud.height * viewport.height;
  if (label.x >= right || label.x + label.width <= left || label.y >= bottom || label.y + label.height <= top) return label.y;
  return placement === 'above' ? top - label.height - 4 : bottom + 4;
}

export function portalCaptionOffset(
  label: HudBounds, markerY: number, viewport: HudBounds, hud?: HudBounds, preferred: 'above' | 'below' = 'above',
): number {
  if (!hud) return 0;
  const top = Math.min(label.y, markerY - 12);
  const caption = { ...label, y: top, height: label.y + label.height - top };
  const fits = (y: number): boolean => y >= viewport.y + 4
    && y + caption.height <= viewport.y + viewport.height - 4;
  const firstY = labelYOutsideHud(caption, viewport, hud, preferred);
  if (fits(firstY)) return firstY - top;
  const otherY = labelYOutsideHud(caption, viewport, hud, preferred === 'above' ? 'below' : 'above');
  return fits(otherY) ? otherY - top : 0;
}

export type SegmentTileGeometry = {
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  originX: 0.5;
  originY: 0;
};

export type FootAnchor = {
  x: number;
  y: number;
  originX: 0.5;
  originY: 1;
};

export type LadderSpriteGeometry = FootAnchor & {
  width: number;
  height: number;
};

export type QuestMarkerGeometry = {
  x: number;
  y: number;
  originX: 0.5;
  originY: 0.5;
};

export const PLATFORM_TILE_DISPLAY_WIDTH = 128;
export const PLATFORM_TILE_DISPLAY_HEIGHT = 32;
export const PLATFORM_TILE_SIDE_GUTTER = 8;
export const PLATFORM_TILE_ACTIVE_PITCH =
  PLATFORM_TILE_DISPLAY_WIDTH - PLATFORM_TILE_SIDE_GUTTER * 2;
export const GROUND_TILE_OVERLAP = 16;

/** Stable draw order for the world renderer and its depth-order tests. */
export const WORLD_DEPTH = {
  sky: 0,
  far: 1,
  mid: 2,
  terrain: 10,
  actors: 30,
  health: 31,
  foreground: 35,
  attack: 39,
  telegraph: 40,
  effect: 41,
  text: 42,
} as const;

export type RendererViewportGeometry = {
  zoom: number;
  worldWidth: number;
  worldHeight: number;
};

/** Fits the 960x540 baseline without distorting world units or losing visible area. */
export function rendererViewportGeometry(
  width: number,
  height: number,
  baseWidth = 960,
  baseHeight = 540,
): RendererViewportGeometry | null {
  if (![width, height, baseWidth, baseHeight].every(Number.isFinite)
    || width <= 0 || height <= 0 || baseWidth <= 0 || baseHeight <= 0) {
    return null;
  }

  const zoom = Math.min(width / baseWidth, height / baseHeight);
  return { zoom, worldWidth: width / zoom, worldHeight: height / zoom };
}

/** Offsets an actor frame so its lowest opaque pixel rests on its world footpoint. */
export function actorFootOffset(
  displayHeight: number,
  pivotY: number,
  sourceFrameHeight: number,
  lastOpaqueRow: number,
): number {
  if (![displayHeight, pivotY, sourceFrameHeight, lastOpaqueRow].every(Number.isFinite)
    || displayHeight <= 0 || pivotY < 0 || pivotY > 1 || sourceFrameHeight <= 0
    || lastOpaqueRow < 0 || lastOpaqueRow >= sourceFrameHeight) {
    return 0;
  }
  return displayHeight * pivotY - (lastOpaqueRow + 1) * displayHeight / sourceFrameHeight;
}

/** Maps a measured 96x96 hero anchor through the actor frame's pivot and foot trim. */
export function heroAnchorPosition(
  footPosition: TerrainPoint,
  image: Pick<AssetImage, 'displayWidth' | 'displayHeight' | 'pivotX' | 'pivotY'>,
  anchor: HeroAnchorFrame['head'] | HeroAnchorFrame['hand'],
  coordinateSpace: HeroAnchorCoordinateSpace,
  facing: -1 | 1,
  footOffsetY: number,
): TerrainPoint {
  const anchorOffsetX = anchor.x * image.displayWidth / coordinateSpace.width;
  const localOffsetX = facing > 0
    ? anchorOffsetX
    : image.pivotX * image.displayWidth * 2 - anchorOffsetX;
  return {
    x: footPosition.x - image.displayWidth * image.pivotX + localOffsetX,
    y: footPosition.y + footOffsetY - image.displayHeight * image.pivotY
      + anchor.y * image.displayHeight / coordinateSpace.height,
  };
}

/** Mirrors an anchor-driven weapon angle together with the sprite's horizontal flip. */
export function heroAnchorRotation(rotationDeg: number, facing: -1 | 1): number {
  return facing > 0 ? rotationDeg : -rotationDeg;
}

/** Places a quest marker above both the actor and its name label. */
export function questMarkerGeometry(
  placement: NpcPlacement,
  actorHeight: number,
  markerHeight: number,
  labelClearance = 24,
): QuestMarkerGeometry {
  return {
    x: placement.x,
    y: placement.y - actorHeight - markerHeight / 2 - labelClearance,
    originX: 0.5,
    originY: 0.5,
  };
}

/** Places overlapping ground tiles from the foothold's left endpoint. */
export function groundTilePositions(
  foothold: Foothold,
  displayWidth: number,
  overlap: number,
): TerrainPoint[] {
  const pitch = displayWidth - overlap;
  if (pitch <= 0) return [];
  const length = foothold.x2 - foothold.x1;
  const count = Math.max(1, Math.ceil(Math.max(0, length - displayWidth) / pitch) + 1);
  return Array.from({ length: count }, (_, index) => ({
    x: foothold.x1 + index * pitch,
    y: foothold.y1,
  }));
}

/** Places full platform cells so their 112px active bands begin at the foothold. */
export function platformTilePositions(foothold: Foothold): TerrainPoint[] {
  const length = Math.max(0, foothold.x2 - foothold.x1);
  const count = Math.max(1, Math.ceil(length / PLATFORM_TILE_ACTIVE_PITCH));
  return Array.from({ length: count }, (_, index) => ({
    x: foothold.x1 - PLATFORM_TILE_SIDE_GUTTER + index * PLATFORM_TILE_ACTIVE_PITCH,
    y: foothold.y1,
  }));
}

/** Anchors the tile's top edge to the foothold, including the true slope angle. */
export function segmentTileGeometry(foothold: Foothold, displayHeight: number): SegmentTileGeometry {
  const dx = foothold.x2 - foothold.x1;
  const dy = foothold.y2 - foothold.y1;
  return {
    x: (foothold.x1 + foothold.x2) / 2,
    y: (foothold.y1 + foothold.y2) / 2,
    width: Math.hypot(dx, dy),
    height: displayHeight,
    rotation: Math.atan2(dy, dx),
    originX: 0.5,
    originY: 0,
  };
}

/** Treats ladder.bottomY as its footpoint and sizes it up to topY. */
export function ladderSpriteGeometry(ladder: Ladder, displayWidth: number): LadderSpriteGeometry {
  return {
    x: ladder.x,
    y: ladder.bottomY,
    width: displayWidth,
    height: ladder.bottomY - ladder.topY,
    originX: 0.5,
    originY: 1,
  };
}

/** Positions a portal's visual anchor at its map-defined foot coordinate. */
export function portalFootAnchor(portal: Pick<Portal, 'x' | 'y'>): FootAnchor {
  return { x: portal.x, y: portal.y, originX: 0.5, originY: 1 };
}

/** Keeps the NPC label attached above the actor whose position is its footpoint. */
export function npcNameGeometry(
  placement: NpcPlacement,
  actorHeight: number,
  gap = 4,
): FootAnchor {
  return {
    x: placement.x,
    y: placement.y - actorHeight - gap,
    originX: 0.5,
    originY: 1,
  };
}
