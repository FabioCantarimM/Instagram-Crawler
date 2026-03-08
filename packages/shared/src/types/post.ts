export interface Author {
  username: string;
  fullName?: string;
  profilePicUrl?: string;
}

export interface Reply {
  id: string;
  text: string;
  author: Author;
  timestamp: string;
  likeCount: number;
}

export interface Comment {
  id: string;
  text: string;
  author: Author;
  timestamp: string;
  likeCount: number;
  replies: Reply[];
}

export interface Post {
  id: string;
  shortcode: string;
  caption: string;
  timestamp: string;
  likeCount: number;
  commentCount: number;
  mediaUrl: string;
  mediaType: 'image' | 'video' | 'carousel';
  comments: Comment[];
}
