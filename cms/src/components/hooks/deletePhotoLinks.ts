import type { CollectionBeforeDeleteHook, CollectionSlug } from 'payload'

export const PHOTO_LINK_COLLECTIONS = [
  'photo-streamers',
  'photo-squads',
  'photo-epochs',
  'photo-album-photos',
] as const satisfies readonly CollectionSlug[]

export const deletePhotoLinks: CollectionBeforeDeleteHook = async ({ id, req }) => {
  for (const collection of PHOTO_LINK_COLLECTIONS) {
    await req.payload.delete({
      collection,
      where: { photo: { equals: id } },
      depth: 0,
      req,
    })
  }
}
