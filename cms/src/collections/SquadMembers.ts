import type { CollectionConfig } from 'payload'

export const SquadMembers: CollectionConfig = {
  slug: 'squad-members',

  access: {
    read: ({ req: { user } }) => Boolean(user),
  },

  admin: {
    useAsTitle: 'id',
    defaultColumns: ['squad', 'streamer', 'role', 'joinedAt', 'leftAt'],
    group: 'Контент',
  },

  fields: [
    {
      name: 'streamer',
      type: 'relationship',
      relationTo: 'streamers',
      required: true,
      label: 'Стример',
    },

    {
      name: 'squad',
      type: 'relationship',
      relationTo: 'squads',
      required: true,
      label: 'Сквад',
    },

    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'core',
      label: 'Роль',
      options: [
        { label: 'Лидер', value: 'leader' },
        { label: 'Основной состав', value: 'core' },
        { label: 'Второстепенный', value: 'secondary' },
        { label: 'Бывший участник', value: 'ex-member' },
      ],
    },

    {
      name: 'joinedAt',
      type: 'date',
      label: 'Дата вступления',
    },

    {
      name: 'leftAt',
      type: 'date',
      label: 'Дата ухода',
    },
  ],
}
