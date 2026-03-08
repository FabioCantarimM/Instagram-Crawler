import type { InstagramSession } from '../types/session';
import type { Post } from '../types/post';
import { GRAPHQL_URL, IG_APP_ID } from './constants';
import { mapApiPost } from './mappers';

/* eslint-disable @typescript-eslint/no-explicit-any */
function buildHeaders(session: InstagramSession): Record<string, string> {
  return {
    'Content-Type': 'application/x-www-form-urlencoded',
    'X-CSRFToken': session.csrfToken,
    'X-IG-App-ID': IG_APP_ID,
    'X-IG-WWW-Claim': session.wwwClaim,
    Cookie: session.cookies,
  };
}

export async function fetchProfilePosts(
  session: InstagramSession,
  userId: string,
  count = 12,
  endCursor?: string,
): Promise<{ posts: Post[]; hasNextPage: boolean; endCursor?: string }> {
  const variables = JSON.stringify({
    id: userId,
    first: count,
    after: endCursor ?? null,
  });

  const response = await fetch(`${GRAPHQL_URL}?query_hash=&variables=${variables}`, {
    headers: buildHeaders(session),
  });

  const json = (await response.json()) as any;
  const edges = json?.data?.user?.edge_owner_to_timeline_media?.edges ?? [];
  const pageInfo = json?.data?.user?.edge_owner_to_timeline_media?.page_info ?? {};

  return {
    posts: edges.map((edge: any) => mapApiPost(edge.node)),
    hasNextPage: pageInfo.has_next_page ?? false,
    endCursor: pageInfo.end_cursor ?? undefined,
  };
}

export async function fetchMediaInfo(
  session: InstagramSession,
  mediaId: string,
): Promise<any> {
  const response = await fetch(
    `https://www.instagram.com/api/v1/media/${mediaId}/info/`,
    { headers: buildHeaders(session) },
  );
  return response.json();
}
/* eslint-enable @typescript-eslint/no-explicit-any */
