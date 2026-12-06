export interface UserSearchResponse {
  data: {
    id: number;
    login: string;
    full_name: string;
    description: string | null;
    avatar_url: string;
    html_url: string;
    location: string | null;
    website: string | null;
    followers_count: number;
    following_count: number;
    starred_repos_count: number;
  }[];
}

export interface UserProfileResponse {
  id: number;
  login: string;
  full_name: string;
  email: string;
  avatar_url: string;
  html_url: string;
  created: string;
  followers_count: number;
  following_count: number;
}
