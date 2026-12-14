import type { CollectionConfig } from 'payload'

export const StreamerNicknames: CollectionConfig = {
  slug: 'streamer-nicknames',

  access: {
    read: ({ req: { user } }) => Boolean(user),
  },

  admin: {
    useAsTitle: 'nickname',
    defaultColumns: ['nickname', 'streamer'],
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
      name: 'nickname',
      type: 'text',
      required: true,
      label: 'Никнейм',
    },
  ],
}
