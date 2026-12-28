import type { CollectionConfig } from 'payload'

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
  },
  auth: {
    useAPIKey: true,
  },
  fields: [
    {
      name: 'resetPasswordRequestedAt',
      type: 'date',
      admin: {
        hidden: true,
      },
    },
  ],
}
