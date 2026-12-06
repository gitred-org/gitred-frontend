export interface RepositorySummary {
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
}

export interface RepositorySearchResponse {
  data: RepositorySummary[];
}

export interface RepositoryCreateRequest {
  name: string;
  description?: string;
  private?: boolean;
}

export interface RepositoryCreateResponse {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  private: boolean;
}

export interface RepositoryDetails {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  clone_url: string;
  default_branch: string;
  private: boolean;
  empty: boolean;
  owner: {
    login: string;
    avatar_url: string;
  };
}

export interface RepositoryContentEntry {
  name: string;
  path: string;
  type: string;
  size: number;
  sha: string;
  html_url: string;
  download_url: string | null;
}

export interface RepositoryBranches{
  commit: any;
  effective_branch_protection_name: string;
  enable_status_check: boolean;
  name: string;
  protected: boolean;
  required_approvals: number;
  status_check_contexts: any[]
  user_can_merge: boolean;
  user_can_push: boolean;
}