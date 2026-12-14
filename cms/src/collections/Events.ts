import type { CollectionConfig } from 'payload'

export const Events: CollectionConfig = {
  slug: 'events',

  access: {
    read: ({ req: { user } }) => Boolean(user),
  },

  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'type', 'date', 'epoch', 'grid'],
    group: 'Контент',
  },

  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      label: 'Название',
    },

    {
      name: 'date',
      type: 'date',
      required: true,
      label: 'Дата события',
    },

    {
      name: 'cover',
      type: 'upload',
      relationTo: 'media',
      label: 'Обложка события',
      admin: {
        description: 'Картинка сверху карточки события. Без неё используется плейсхолдер.',
      },
    },

    {
      name: 'description',
      type: 'textarea',
      label: 'Краткое описание',
      admin: {
        description: '1–2 предложения для превью события на таймлайне.',
      },
    },

    {
      name: 'type',
      type: 'select',
      required: true,
      defaultValue: 'stream',
      label: 'Тип события',
      options: [
        { label: 'Стрим', value: 'stream' },
        { label: 'Поход', value: 'trip' },
        { label: 'Турнир', value: 'tournament' },
        { label: 'Коллаборация', value: 'collab' },
        { label: 'Анонс', value: 'announcement' },
      ],
    },

    {
      name: 'epoch',
      type: 'relationship',
      relationTo: 'epochs',
      required: true,
      label: 'Эпоха',
    },

    {
      name: 'grid',
      type: 'relationship',
      relationTo: 'stream-grids',
      label: 'Сетка',
      admin: {
        description: 'Сетка, к которой относится событие. Оставь пустым для одиночного события.',
      },
    },

    {
      name: 'streamers',
      type: 'join',
      collection: 'event-streamers',
      on: 'event',
      label: 'Участники',
    },

    {
      name: 'videoSlug',
      type: 'text',
      label: 'Видео события',
      admin: {
        description: 'Slug видео из video-service.',
        components: {
          Field: 'components/payload/events/VideoSelectorField#VideoSelectorField',
        },
      },
    },
  ],
}
