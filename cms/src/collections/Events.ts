import type { CollectionConfig } from 'payload'

export const Events: CollectionConfig = {
  slug: 'events',
  access: {
    read: ({ req: { user } }) => Boolean(user),
  },
  admin: {
    useAsTitle: 'title',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'date',
      type: 'date',
      required: true,
    },
    {
      name: 'coverImage',
      type: 'upload',
      relationTo: 'media',
      label: 'Обложка события',
      admin: {
        description:
          'Картинка сверху карточки события. Без неё — цветной плейсхолдер с иконкой типа.',
      },
    },
    {
      name: 'description',
      type: 'textarea',
      label: 'Краткое описание',
      admin: {
        description:
          '1-2 предложения: что случилось, почему это важно. Показывается в карточке таймлайна как превью.',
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
    },
    {
      name: 'grid',
      type: 'relationship',
      relationTo: 'stream-grids',
      label: 'Сетка (марафон, турнир и т.д.)',
      admin: {
        description: 'Оставь пустым если это одиночный стрим',
      },
    },
    {
      name: 'streamersPresent',
      type: 'relationship',
      relationTo: 'streamers',
      hasMany: true,
      admin: {
        description: 'Кто присутствовал на этом событии',
      },
    },
    {
      name: 'videoSlug',
      type: 'text',
      label: 'Видео события',
      admin: {
        description: 'Slug видео из video-service. Выбирается через поиск по findAllFilterVideos.',
        components: {
          Field: 'components/payload/events/VideoSelectorField#VideoSelectorField',
        },
      },
    },
    {
      name: 'contentBlocks',
      type: 'blocks',
      label: 'Контент внутри события (Медиа-кубики)',
      blocks: [
        {
          slug: 'eventYoutube',
          fields: [
            { name: 'url', type: 'text', required: true },
            { name: 'caption', type: 'text' },
          ],
        },
        {
          slug: 'eventQuote',
          fields: [
            { name: 'text', type: 'text', required: true },
            { name: 'author', type: 'text' },
          ],
        },
        {
          slug: 'eventReport',
          fields: [
            { name: 'title', type: 'text' },
            { name: 'htmlReport', type: 'richText' },
          ],
        },
        {
          slug: 'eventSMC',
          labels: {
            singular: 'SMC Видео',
            plural: 'SMC Видео',
          },
          fields: [
            {
              name: 'videoSlug',
              type: 'text',
              required: true,
              label: 'Slug видео',
              admin: {
                description:
                  'Вставь slug вручную или выбери видео ниже — slug подставится автоматически',
              },
            },
            {
              name: 'videoId',
              type: 'text',
              label: 'ID видео (справочно)',
              admin: {
                readOnly: true,
                description: 'Заполняется автоматически при выборе видео',
              },
            },
            {
              name: 'videoTitle',
              type: 'text',
              label: 'Название видео (справочно)',
              admin: {
                readOnly: true,
                description: 'Заполняется автоматически при выборе видео',
              },
            },
            {
              name: 'videoPicker',
              type: 'ui',
              label: 'Выбрать видео',
              admin: {
                components: {
                  Field: '/components/admin/VideoPickerField',
                },
              },
            },
            {
              name: 'caption',
              type: 'text',
              label: 'Подпись (опционально)',
            },
          ],
        },
      ],
    },
  ],
}
