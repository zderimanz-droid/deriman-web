import rawCatalog from "@/data/media.json";
import type { MediaCatalog, MediaItem, MediaSlots } from "@/types/media";

export const mediaCatalog = rawCatalog as MediaCatalog;

export type SingleMediaSlotKey = Exclude<keyof MediaSlots, "galeria">;

const mediaById = new Map<string, MediaItem>(
  mediaCatalog.items.map((item) => [item.id, item]),
);

function isRenderableMedia(item: MediaItem | undefined): item is MediaItem {
  return Boolean(
    item &&
      !item.rejected &&
      item.publicPath &&
      item.width > 0 &&
      item.height > 0,
  );
}

export function getMediaById(id?: string): MediaItem | null {
  if (!id) return null;
  const found = mediaById.get(id);
  return isRenderableMedia(found) ? found : null;
}

export function getMediaSlot(slot: SingleMediaSlotKey): MediaItem | null {
  return getMediaById(mediaCatalog.slots[slot]);
}

export function getMediaSlotWithFallback(
  slots: SingleMediaSlotKey[],
): MediaItem | null {
  for (const key of slots) {
    const item = getMediaSlot(key);
    if (item) return item;
  }
  return null;
}

export function getMarkPhotoMap(): Record<string, MediaItem> {
  const map: Record<string, MediaItem> = {};

  const anoeta = getMediaSlot("anoeta3000");
  if (anoeta) map["3000m-pc-anoeta-2026-12-26"] = anoeta;

  const obstaculos = getMediaSlot("obstaculos3000");
  if (obstaculos) map["3000m-obstaculos-pb"] = obstaculos;

  const fondo = getMediaSlot("fondo5000");
  if (fondo) map["5000m-pb"] = fondo;

  return map;
}

export function getResultsGalleryPhotos(): MediaItem[] {
  const orderedIds: string[] = [];
  if (mediaCatalog.slots.nacionalSub23) {
    orderedIds.push(mediaCatalog.slots.nacionalSub23);
  }
  for (const id of mediaCatalog.slots.galeria) {
    if (!orderedIds.includes(id)) {
      orderedIds.push(id);
    }
  }

  const resolved: MediaItem[] = [];
  for (const id of orderedIds) {
    const item = getMediaById(id);
    if (item) resolved.push(item);
  }
  return resolved;
}
