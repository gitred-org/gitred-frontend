/**
 * Campos usados pela interface para representar um repositório em uma lista.
 * Os nomes seguem o formato JSON retornado pela API do Forgejo.
 */
export interface RepositorySummary {
  /** Identificador numérico do repositório. */
  id: number;
  /** Nome curto do repositório. */
  name: string;
  /** Nome qualificado no formato `proprietário/repositório`. */
  full_name: string;
  /** Descrição do repositório; null quando não há descrição. */
  description: string | null;
  /** URL da página do repositório no Forgejo. */
  html_url: string;
  /** URL do avatar associado ao repositório ou ao proprietário. */
  avatar_url: string;
  /** Indica se o repositório é privado. */
  private: boolean;
  /** Linguagem predominante, ou null quando não informada. */
  language: string | null;
  /** Quantidade de estrelas recebidas. */
  stars_count: number;
  /** Quantidade de forks. */
  forks_count: number;
  /** Data/hora da última atualização informada pela API. */
  updated_at: string;
  /** Tópicos associados ao repositório. */
  topics: string[];
  /** Dados básicos do proprietário exibidos junto ao repositório. */
  owner: {
    /** Login do proprietário. */
    login: string;
    /** URL do avatar do proprietário. */
    avatar_url: string;
    /** URL do perfil do proprietário no Forgejo. */
    html_url: string;
  };
}

/** Formato da resposta de busca, que agrupa os itens na propriedade `data`. */
export interface RepositorySearchResponse {
  /** Repositórios encontrados pela busca. */
  data: RepositorySummary[];
}

/** Campos aceitos pelo frontend ao solicitar a criação de um repositório. */
export interface RepositoryCreateRequest {
  /** Nome obrigatório informado para o novo repositório. */
  name: string;
  /** Descrição opcional do repositório. */
  description?: string;
  /** Visibilidade privada; omitido ou false mantém o repositório público. */
  private?: boolean;
}

/** Campos do repositório devolvidos após uma criação bem-sucedida. */
export interface RepositoryCreateResponse {
  /** Identificador numérico atribuído pelo Forgejo. */
  id: number;
  /** Nome curto do repositório criado. */
  name: string;
  /** Nome qualificado no formato `proprietário/repositório`. */
  full_name: string;
  /** Descrição salva, ou null quando não foi informada. */
  description: string | null;
  /** URL da página do repositório no Forgejo. */
  html_url: string;
  /** Indica se o repositório foi criado como privado. */
  private: boolean;
}

/** Dados usados pela página de detalhes de um repositório. */
export interface RepositoryDetails {
  /** Identificador numérico do repositório. */
  id: number;
  /** Nome curto do repositório. */
  name: string;
  /** Nome qualificado no formato `proprietário/repositório`. */
  full_name: string;
  /** Descrição do repositório; null quando não há descrição. */
  description: string | null;
  /** URL HTML da página do repositório no Forgejo. */
  html_url: string;
  /** URL usada pelo Git para clonar o repositório. */
  clone_url: string;
  /** Nome da branch inicial/padrão do repositório. */
  default_branch: string;
  /** Indica se o repositório é privado. */
  private: boolean;
  /** Indica se o repositório ainda não contém arquivos/commits. */
  empty: boolean;
  /** Dados básicos de quem possui o repositório. */
  owner: {
    /** Login do proprietário. */
    login: string;
    /** URL do avatar do proprietário. */
    avatar_url: string;
  };
}

/** Item retornado ao listar uma pasta ou consultar um arquivo no repositório. */
export interface RepositoryContentEntry {
  /** Nome do arquivo ou diretório. */
  name: string;
  /** Caminho do item dentro do repositório. */
  path: string;
  /** Tipo informado pela API, por exemplo `dir` para diretório. */
  type: string;
  /** Tamanho do item em bytes, quando aplicável. */
  size: number;
  /** Hash Git do conteúdo retornado pela API. */
  sha: string;
  /** URL da página do item no Forgejo. */
  html_url: string;
  /** URL de download, ou null quando não fornecida. */
  download_url: string | null;
}

/** Informações de branch usadas para seleção e exibição na página do repositório. */
export interface RepositoryBranches{
  /** Metadados do commit associado à branch; o formato detalhado não é tipado aqui. */
  commit: any;
  /** Nome da configuração de proteção efetiva da branch. */
  effective_branch_protection_name: string;
  /** Indica se a branch exige verificações de status. */
  enable_status_check: boolean;
  /** Nome da branch. */
  name: string;
  /** Indica se a branch está protegida. */
  protected: boolean;
  /** Quantidade de aprovações exigidas para integrar alterações. */
  required_approvals: number;
  /** Contextos de verificação de status exigidos; formato não detalhado aqui. */
  status_check_contexts: any[]
  /** Indica se a pessoa atual pode integrar alterações nesta branch. */
  user_can_merge: boolean;
  /** Indica se a pessoa atual pode enviar alterações para esta branch. */
  user_can_push: boolean;
}