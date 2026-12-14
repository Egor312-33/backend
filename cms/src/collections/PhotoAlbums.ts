import type { CollectionConfig } from 'payload'

export const PhotoAlbums: CollectionConfig = {
  slug: 'photo-albums',

  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'cover', 'createdAt'],
    group: 'Контент',
  },

  access: {
    read: ({ req: { user } }) => Boolean(user),
  },

  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      label: 'Название',
    },

    {
      name: 'description',
      type: 'textarea',
      label: 'Описание',
    },

    {
      name: 'cover',
      type: 'upload',
      relationTo: 'media',
      label: 'Обложка',
    },

    {
      name: 'photos',
      type: 'join',
      collection: 'photo-album-photos',
      on: 'album',
      label: 'Фотографии',
    },
  ],
}
