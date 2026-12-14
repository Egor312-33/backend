import type { CollectionConfig } from 'payload'
import { nanoid } from 'nanoid'
import { deletePhotoLinks } from '@/components/hooks/deletePhotoLinks'

export const Photos: CollectionConfig = {
  slug: 'photos',

  admin: {
    useAsTitle: 'caption',
    defaultColumns: ['image', 'caption'],
    listSearchableFields: ['caption'],
    group: 'Контент',
  },

  access: {
    read: ({ req: { user } }) => Boolean(user),
  },

  fields: [
    {
      name: 'id',
      type: 'text',
      required: true,
      unique: true,
      defaultValue: () => nanoid(),
      admin: {
        hidden: true,
      },
    },

    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      required: true,
      label: 'Фотография',
    },

    {
      name: 'caption',
      type: 'text',
      label: 'Подпись',
    },
  ],
  hooks: {
    beforeDelete: [deletePhotoLinks],
  },
}
