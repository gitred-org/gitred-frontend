/**
 * Formato da resposta de busca de usuários.
 * Os nomes das propriedades seguem o JSON retornado pela API do Forgejo.
 */
export interface UserSearchResponse {
  /** Usuários encontrados pela busca. */
  data: {
    /** Identificador numérico da conta. */
    id: number;
    /** Login usado pelo usuário no Forgejo. */
    login: string;
    /** Nome completo, quando informado. */
    full_name: string;
    /** Descrição do perfil; null quando não informada. */
    description: string | null;
    /** URL do avatar do usuário. */
    avatar_url: string;
    /** URL da página do perfil no Forgejo. */
    html_url: string;
    /** Localização informada no perfil, ou null. */
    location: string | null;
    /** Site pessoal informado no perfil, ou null. */
    website: string | null;
    /** Quantidade de seguidores. */
    followers_count: number;
    /** Quantidade de contas seguidas. */
    following_count: number;
    /** Quantidade de repositórios marcados com estrela. */
    starred_repos_count: number;
  }[];
}

/** Campos de perfil consumidos pelas páginas do GitRed. */
export interface UserProfileResponse {
  /** Identificador numérico da conta. */
  id: number;
  /** Login usado pelo usuário no Forgejo. */
  login: string;
  /** Nome completo, quando informado. */
  full_name: string;
  /** E-mail devolvido pela API do Forgejo. */
  email: string;
  /** URL do avatar do usuário. */
  avatar_url: string;
  /** URL da página do perfil no Forgejo. */
  html_url: string;
  /** Data/hora em que a conta foi criada. */
  created: string;
  /** Quantidade de seguidores. */
  followers_count: number;
  /** Quantidade de contas seguidas. */
  following_count: number;
}
