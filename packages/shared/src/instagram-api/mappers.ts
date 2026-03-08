import type { Post, Comment, Reply, Author } from '../types/post';

/* eslint-disable @typescript-eslint/no-explicit-any */
export function mapApiAuthor(node: any): Author {
  return {
    username: node.username ?? '',
    fullName: node.full_name ?? undefined,
    profilePicUrl: node.profile_pic_url ?? undefined,
  };
}

export function mapApiReply(node: any): Reply {
  return {
    id: node.id ?? node.pk ?? '',
    text: node.text ?? '',
    author: mapApiAuthor(node.user ?? {}),
    timestamp: node.created_at_utc
      ? new Date(node.created_at_utc * 1000).toISOString()
      : '',
    likeCount: node.comment_like_count ?? 0,
  };
}

export function mapApiComment(node: any): Comment {
  return {
    id: node.id ?? node.pk ?? '',
    text: node.text ?? '',
    author: mapApiAuthor(node.user ?? {}),
    timestamp: node.created_at_utc
      ? new Date(node.created_at_utc * 1000).toISOString()
      : '',
    likeCount: node.comment_like_count ?? 0,
    replies: [],
  };
}

export function mapApiPost(node: any): Post {
  return {
    id: node.id ?? node.pk ?? '',
    shortcode: node.code ?? node.shortcode ?? '',
    caption: node.caption?.text ?? '',
    timestamp: node.taken_at
      ? new Date(node.taken_at * 1000).toISOString()
      : '',
    likeCount: node.like_count ?? 0,
    commentCount: node.comment_count ?? 0,
    mediaUrl: node.image_versions2?.candidates?.[0]?.url ?? node.display_url ?? '',
    mediaType: node.media_type === 2 ? 'video' : node.media_type === 8 ? 'carousel' : 'image',
    comments: [],
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */
