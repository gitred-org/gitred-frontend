export interface RepositorySearchResponse {
  data: {
    id: number;
    name: string;
    full_name: string;
    description: string | null;
    html_url: string;
    avatar_url: string;
    private: boolean;
    language: string | null;
    stars_count: number;
    forks_count: number;
    updated_at: string;
    topics: string[];
    owner: {
      login: string;
      avatar_url: string;
      html_url: string;
    };
  }[];
}
