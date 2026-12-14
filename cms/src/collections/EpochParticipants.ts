import type { CollectionConfig } from 'payload'

export const EpochParticipants: CollectionConfig = {
  slug: 'epoch-participants',

  access: {
    read: ({ req: { user } }) => Boolean(user),
  },

  admin: {
    useAsTitle: 'id',
    defaultColumns: ['epoch', 'streamer', 'role', 'joinedAt', 'leftAt'],
    group: 'Контент',
  },

  fields: [
    {
      name: 'epoch',
      type: 'relationship',
      relationTo: 'epochs',
      required: true,
      label: 'Эпоха',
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
      label: 'Роль',
      options: [
        { label: 'Легенда эпохи', value: 'legend' },
        { label: 'Основной состав', value: 'core-member' },
        { label: 'Второстепенный / Приходящий', value: 'secondary' },
        { label: 'Гость стримов', value: 'guest' },
        { label: 'Покинул объединение', value: 'ex-member' },
      ],
    },

    {
      name: 'styleStrategy',
      type: 'select',
      defaultValue: 'inherit-epoch',
      label: 'Стратегия стиля',
      options: [
        {
          label: 'Наследовать стиль эпохи',
          value: 'inherit-epoch',
        },
        {
          label: 'Принудительно личный стиль',
          value: 'force-personal-style',
        },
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
