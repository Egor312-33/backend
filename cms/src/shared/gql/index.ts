/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
import { GraphQLClient, type RequestOptions } from 'graphql-request';
import gql from 'graphql-tag';
type GraphQLClientRequestHeaders = RequestOptions['requestHeaders'];
/** Cleaned Access from Proto */
export type Access =
  | 'BYLINK'
  | 'PRIVATE'
  | 'PUBLIC';

export type FindAllFilterVideosInput = {
  searchTerm?: string | null | undefined;
  skip?: number | null | undefined;
  take?: number | null | undefined;
};

/** Cleaned Status from Proto */
export type Status =
  | 'FAILED'
  | 'PENDING'
  | 'PROCESSING'
  | 'READY';

export type FindAllFilterVideosQueryVariables = Exact<{
  input: FindAllFilterVideosInput;
}>;


export type FindAllFilterVideosQuery = { findAllFilterVideos: Array<{ id: string, slug: string, title: string, description: string | null, thumbnailUrl: string | null, durationSeconds: number | null, access: Access, status: Status, ownerId: string, createdAt: unknown, updatedAt: unknown }> };


export const FindAllFilterVideosDocument = gql`
    query FindAllFilterVideos($input: FindAllFilterVideosInput!) {
  findAllFilterVideos(input: $input) {
    id
    slug
    title
    description
    thumbnailUrl
    durationSeconds
    access
    status
    ownerId
    createdAt
    updatedAt
  }
}
    `;

export type SdkFunctionWrapper = <T>(action: (requestHeaders?:Record<string, string>) => Promise<T>, operationName: string, operationType?: string, variables?: any) => Promise<T>;


const defaultWrapper: SdkFunctionWrapper = (action, _operationName, _operationType, _variables) => action();

export function getSdk(client: GraphQLClient, withWrapper: SdkFunctionWrapper = defaultWrapper) {
  return {
    FindAllFilterVideos(variables: FindAllFilterVideosQueryVariables, requestHeaders?: GraphQLClientRequestHeaders, signal?: RequestInit['signal']): Promise<FindAllFilterVideosQuery> {
      return withWrapper((wrappedRequestHeaders) => client.request<FindAllFilterVideosQuery>({ document: FindAllFilterVideosDocument, variables, requestHeaders: { ...requestHeaders, ...wrappedRequestHeaders }, signal }), 'FindAllFilterVideos', 'query', variables);
    }
  };
}
export type Sdk = ReturnType<typeof getSdk>;