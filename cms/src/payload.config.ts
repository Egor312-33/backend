import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { EpochParticipants } from './collections/EpochParticipants'
import { Epochs } from './collections/Epochs'
import { Events } from './collections/Events'
import { Media } from './collections/Media'
import { PhotoAlbums } from './collections/PhotoAlbums'
import { Photos } from './collections/Photos'
import { Reviews } from './collections/Reviews'
import { SquadMembers } from './collections/SquadMembers'
import { Squads } from './collections/Squads'
import { StreamGrids } from './collections/StreamGrids'
import { Streamers } from './collections/Streamers'
import { Users } from './collections/Users'
import { gridCountsResolver } from './resolvers/gridCounts.resolver'
import { squadEventStatsResolver } from './resolvers/squadEventStats.resolver'
import { StreamerNicknames } from './collections/StreamerNicknames'
import { StreamGridStreamers } from './collections/StreamGridStreamers'
import { EventStreamers } from './collections/EventStreamers'
import { PhotoStreamers } from './collections/PhotoStreamers'
import { PhotoSquads } from './collections/PhotoSquads'
import { PhotoEpochs } from './collections/PhotoEpochs'
import { PhotoAlbumPhotos } from './collections/PhotoAlbumPhotos'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    components: {
      providers: ['/providers/QueryProvider#QueryProvider'],
    },
  },
  collections: [
    Users,
    Media,
    Streamers,
    StreamerNicknames,
    Events,
    Squads,
    Epochs,
    Reviews,
    StreamGrids,
    SquadMembers,
    EpochParticipants,
    PhotoAlbums,
    Photos,
    StreamGridStreamers,
    EventStreamers,
    PhotoStreamers,
    PhotoSquads,
    PhotoEpochs,
    PhotoAlbumPhotos,
  ],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || '',
      options: '-c TimeZone=UTC',
      max: process.env.NODE_ENV === 'production' ? 10 : 2,
      idleTimeoutMillis: 0,
      keepAlive: true,
      connectionTimeoutMillis: 15000,
    },
    generateSchemaOutputFile: path.resolve(dirname, 'generated-schema.ts'),
  }),
  sharp,
  plugins: [],
  serverURL: process.env.CMS_URL,
  graphQL: {
    queries: (GraphQL) => {
      return {
        GridCounts: {
          type: new GraphQL.GraphQLNonNull(
            new GraphQL.GraphQLObjectType({
              name: 'GridCounts',
              fields: {
                marathon: { type: new GraphQL.GraphQLNonNull(GraphQL.GraphQLInt) },
                tournament: { type: new GraphQL.GraphQLNonNull(GraphQL.GraphQLInt) },
                series: { type: new GraphQL.GraphQLNonNull(GraphQL.GraphQLInt) },
                collab: { type: new GraphQL.GraphQLNonNull(GraphQL.GraphQLInt) },
                festival: { type: new GraphQL.GraphQLNonNull(GraphQL.GraphQLInt) },
              },
            }),
          ),
          args: {
            streamerId: {
              type: new GraphQL.GraphQLNonNull(GraphQL.GraphQLInt),
            },
          },
          resolve: gridCountsResolver,
        },
        getSquadEventStats: {
          type: new GraphQL.GraphQLNonNull(
            new GraphQL.GraphQLObjectType({
              name: 'SquadEventStats',
              fields: {
                totalEvents: { type: new GraphQL.GraphQLNonNull(GraphQL.GraphQLInt) },
                eventsByMonth: {
                  type: new GraphQL.GraphQLNonNull(
                    new GraphQL.GraphQLList(
                      new GraphQL.GraphQLNonNull(
                        new GraphQL.GraphQLObjectType({
                          name: 'MonthCount',
                          fields: {
                            month: { type: new GraphQL.GraphQLNonNull(GraphQL.GraphQLString) },
                            count: { type: new GraphQL.GraphQLNonNull(GraphQL.GraphQLInt) },
                          },
                        }),
                      ),
                    ),
                  ),
                },
                eventsByType: {
                  type: new GraphQL.GraphQLNonNull(
                    new GraphQL.GraphQLList(
                      new GraphQL.GraphQLNonNull(
                        new GraphQL.GraphQLObjectType({
                          name: 'TypeCount',
                          fields: {
                            type: { type: new GraphQL.GraphQLNonNull(GraphQL.GraphQLString) },
                            count: { type: new GraphQL.GraphQLNonNull(GraphQL.GraphQLInt) },
                          },
                        }),
                      ),
                    ),
                  ),
                },
              },
            }),
          ),
          args: {
            epochIds: {
              type: new GraphQL.GraphQLNonNull(
                new GraphQL.GraphQLList(new GraphQL.GraphQLNonNull(GraphQL.GraphQLInt)),
              ),
            },
          },
          resolve: squadEventStatsResolver,
        },
      }
    },
  },
})
