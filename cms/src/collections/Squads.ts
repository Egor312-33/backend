import type { CollectionConfig } from 'payload'

export const Squads: CollectionConfig = {
  slug: 'squads',

  access: {
    read: ({ req: { user } }) => Boolean(user),
  },

  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'slug'],
    group: 'Контент',
  },

  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      label: 'Название',
    },

    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      label: 'Slug',
    },

    {
      name: 'logo',
      type: 'upload',
      relationTo: 'media',
      label: 'Логотип',
    },

    {
      name: 'banner',
      type: 'upload',
      relationTo: 'media',
      label: 'Баннер',
      admin: {
        description: 'Баннер сквада. Рекомендуется соотношение 21:9 или 16:9.',
      },
    },

    {
      name: 'history',
      type: 'richText',
      label: 'История',
    },

    {
      name: 'members',
      type: 'join',
      collection: 'squad-members',
      on: 'squad',
      label: 'Участники',
    },

    {
      name: 'epochs',
      type: 'join',
      collection: 'epochs',
      on: 'squad',
      label: 'Эпохи',
    },
  ],
}
