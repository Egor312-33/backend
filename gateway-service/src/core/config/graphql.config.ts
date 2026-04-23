import { ApolloServerPluginLandingPageLocalDefault } from '@apollo/server/plugin/landingPage/default';
import type { ApolloDriverConfig } from '@nestjs/apollo';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Context } from 'graphql-ws';
import { join } from 'path';

export function getGraphQLConfig(
    configService: ConfigService,
    jwtService: JwtService
): ApolloDriverConfig {
    return {
        playground: false,
        plugins: [
            ApolloServerPluginLandingPageLocalDefault({
                includeCookies: true,
                footer: false,
                embed: true
            }),
        ],
        path: configService.getOrThrow<string>('GRAPHQL_PREFIX'),
        autoSchemaFile: join(process.cwd(), 'src/core/graphql/schema.gql'),
        sortSchema: true,
        introspection: true,
        installSubscriptionHandlers: true,
        subscriptions: {
            'graphql-ws': {
                onConnect: async (context: Context) => {
                    const { connectionParams, extra } = context;

                    const authHeader = connectionParams?.authorization as string;
                    if (!authHeader) {
                        return false;
                    }

                    const token = authHeader.split(' ')[1];
                    if (!token) {
                        return false;
                    }

                    try {
                        const secret = configService.getOrThrow<string>('COOKIES_SECRET');
                        const payload = await jwtService.verifyAsync(token, {
                            secret,
                            algorithms: ['HS256']
                        });


                        (extra as any).user = payload;
                        return true;
                    } catch {
                        return false;
                    }
                },
            },
        },
        context: (ctx) => {
            if (ctx.extra) {
                return {
                    req: ctx.req,
                    res: ctx.res,
                    user: ctx.extra.user
                };
            }
            return {
                req: ctx.req,
                res: ctx.res,
                user: ctx.req?.user || null
            };
        }
    }
}