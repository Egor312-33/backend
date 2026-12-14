import type { CollectionConfig } from 'payload'

export const EventStreamers: CollectionConfig = {
  slug: 'event-streamers',

  access: {
    read: ({ req: { user } }) => Boolean(user),
  },

  admin: {
    useAsTitle: 'id',
    defaultColumns: ['event', 'streamer'],
    group: 'Контент',
  },

  fields: [
    {
      name: 'event',
      type: 'relationship',
      relationTo: 'events',
      required: true,
      label: 'Событие',
    },

    {
      name: 'streamer',
      type: 'relationship',
      relationTo: 'streamers',
      required: true,
      label: 'Стример',
    },
  ],
}
