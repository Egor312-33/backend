import type { CollectionConfig } from 'payload'

export const StreamGridStreamers: CollectionConfig = {
  slug: 'stream-grid-streamers',

  access: {
    read: ({ req: { user } }) => Boolean(user),
  },

  admin: {
    useAsTitle: 'id',
    defaultColumns: ['streamGrid', 'streamer', 'role'],
    group: 'Контент',
  },

  fields: [
    {
      name: 'streamGrid',
      type: 'relationship',
      relationTo: 'stream-grids',
      required: true,
      label: 'Сетка',
    },

    {
      name: 'streamer',
      type: 'relationship',
      relationTo: 'streamers',
      required: true,
      label: 'Стример',
    },

    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'participant',
      label: 'Роль',
      options: [
        { label: 'Организатор', value: 'organizer' },
        { label: 'Главный стример', value: 'headliner' },
        { label: 'Участник', value: 'participant' },
        { label: 'Гость', value: 'guest' },
      ],
    },

    {
      name: 'note',
      type: 'textarea',
      label: 'Примечание',
    },
  ],
}
