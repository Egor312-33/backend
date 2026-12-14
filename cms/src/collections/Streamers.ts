import type { CollectionConfig } from 'payload'

export const Streamers: CollectionConfig = {
  slug: 'streamers',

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
      label: 'Имя',
    },

    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      label: 'Slug',
    },

    {
      name: 'realName',
      type: 'text',
      label: 'Настоящее имя',
    },

    {
      name: 'biography',
      type: 'richText',
      label: 'Биография',
    },

    {
      name: 'avatar',
      type: 'upload',
      relationTo: 'media',
      label: 'Аватар',
    },

    {
      name: 'banner',
      type: 'upload',
      relationTo: 'media',
      label: 'Баннер',
      admin: {
        description:
          'Картинка-постер для шапки. Желательно ~21:9 или 16:9, минимальный размер 1600×720. Будет обрезана и скруглена.',
      },
    },

    {
      name: 'nicknames',
      type: 'join',
      collection: 'streamer-nicknames',
      on: 'streamer',
      label: 'Дополнительные никнеймы',
    },

    {
      name: 'squads',
      type: 'join',
      collection: 'squad-members',
      on: 'streamer',
      label: 'Составы / команды',
    },

    {
      name: 'epochs',
      type: 'join',
      collection: 'epoch-participants',
      on: 'streamer',
      label: 'Эпохи',
    },

    {
      name: 'photos',
      type: 'join',
      collection: 'photo-streamers',
      on: 'streamer',
      label: 'Фотографии',
    },

    {
      name: 'events',
      type: 'join',
      collection: 'event-streamers',
      on: 'streamer',
      label: 'События',
    },
  ],
}
