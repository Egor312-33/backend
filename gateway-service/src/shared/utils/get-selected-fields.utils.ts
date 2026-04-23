import {
  parseResolveInfo,
  simplifyParsedResolveInfoFragmentWithType,
  ResolveTree,
} from "graphql-parse-resolve-info";
import { GraphQLResolveInfo } from "graphql";

export function getSelectedFields(info: GraphQLResolveInfo) {
  const parsedInfo = parseResolveInfo(info) as ResolveTree;

  if (!parsedInfo) {
    return [];
  }

  const { fields } = simplifyParsedResolveInfoFragmentWithType(
    parsedInfo,
    info.returnType,
  );

  return fields;
}

export function getTopLevelFields(info: GraphQLResolveInfo): string[] {
  const fields = getSelectedFields(info);
  return Object.keys(fields);
}
