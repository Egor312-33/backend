import type { CollectionConfig } from 'payload'

export const PhotoEpochs: CollectionConfig = {
  slug: 'photo-epochs',

  access: {
    read: ({ req: { user } }) => Boolean(user),
  },

  admin: {
    useAsTitle: 'id',
    defaultColumns: ['photo', 'epoch'],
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
      name: 'epoch',
      type: 'relationship',
      relationTo: 'epochs',
      required: true,
      label: 'Эпоха',
    },
  ],
  indexes: [{ fields: ['photo', 'epoch'], unique: true }],
}
