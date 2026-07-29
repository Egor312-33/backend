import type { CollectionConfig } from 'payload'

export const Streamers: CollectionConfig = {
  slug: 'streamers',
  access: {
    read: ({ req: { user } }) => Boolean(user),
  },
  admin: {
    useAsTitle: 'name',
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
    },
    {
      name: 'realName',
      type: 'text',
    },
    {
      name: 'nicknames',
      type: 'array',
      labels: {
        singular: 'Никнейм',
        plural: 'Доп. никнеймы',
      },
      fields: [
        {
          name: 'nickname',
          type: 'text',
          required: true,
        },
      ],
    },
    {
      name: 'biography',
      type: 'richText',
    },
    {
      name: 'avatar',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'banner',
      type: 'upload',
      relationTo: 'media',
      label: 'Баннер (постер профиля)',
      admin: {
        description:
          'Картинка-постер для шапки. Желательно соотношение ~21:9 или 16:9, минимальный размер 1600×720. Будет обрезана и скруглена.',
      },
    },
    {
      name: 'blocks',
      type: 'blocks',
      blocks: [
        {
          slug: 'hero',
          fields: [
            { name: 'title', type: 'text' },
            { name: 'subtitle', type: 'text' },
          ],
        },
        {
          slug: 'youtubeEmbed',
          fields: [
            { name: 'url', type: 'text' },
            { name: 'caption', type: 'text' },
          ],
        },
        {
          slug: 'quote',
          fields: [
            { name: 'text', type: 'text' },
            { name: 'author', type: 'text' },
          ],
        },
      ],
    },
    {
      name: 'squads',
      type: 'join',
      collection: 'squad-members',
      on: 'streamer',
    },
    {
      name: 'epochs',
      type: 'join',
      collection: 'epoch-participants',
      on: 'streamer',
    },
  ],
}
