import type { CollectionConfig } from 'payload'

export const PhotoSquads: CollectionConfig = {
  slug: 'photo-squads',

  access: {
    read: ({ req: { user } }) => Boolean(user),
  },

  admin: {
    useAsTitle: 'id',
    defaultColumns: ['photo', 'squad'],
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
      name: 'squad',
      type: 'relationship',
      relationTo: 'squads',
      required: true,
      label: 'Сквад',
    },
  ],
  indexes: [{ fields: ['photo', 'squad'], unique: true }],
}
