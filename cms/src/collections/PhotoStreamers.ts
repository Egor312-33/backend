import type { CollectionConfig } from 'payload'

export const PhotoStreamers: CollectionConfig = {
  slug: 'photo-streamers',

  access: {
    read: ({ req: { user } }) => Boolean(user),
  },

  admin: {
    useAsTitle: 'id',
    defaultColumns: ['photo', 'streamer'],
    group: 'Контент',
  },

  fields: [
    {
      name: 'photo',
      type: 'relationship',
      relationTo: 'photos',
      required: true,
      label: 'Фотография',
    },

    {
      name: 'streamer',
      type: 'relationship',
      relationTo: 'streamers',
      required: true,
      label: 'Стример',
    },
  ],
  indexes: [{ fields: ['photo', 'streamer'], unique: true }],
}
