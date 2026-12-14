import type { CollectionConfig } from 'payload'

export const PhotoAlbumPhotos: CollectionConfig = {
  slug: 'photo-album-photos',

  admin: {
    useAsTitle: 'id',
    defaultColumns: ['album', 'photo', 'position'],
    group: 'Контент',
  },

  access: {
    read: ({ req: { user } }) => Boolean(user),
  },

  fields: [
    {
      name: 'album',
      type: 'relationship',
      relationTo: 'photo-albums',
      required: true,
      label: 'Альбом',
    },
    {
      name: 'photo',
      type: 'relationship',
      relationTo: 'photos',
      required: true,
      label: 'Фотография',
    },
    {
      name: 'position',
      type: 'number',
      required: true,
      defaultValue: 0,
      min: 0,
      label: 'Позиция',
    },
  ],
  indexes: [{ fields: ['album', 'photo'], unique: true }],
}
