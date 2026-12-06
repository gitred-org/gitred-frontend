import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import {
  RepositoryContentEntry,
  RepositoryCreateRequest,
  RepositoryCreateResponse,
  RepositoryDetails,
  RepositoryBranches,
  RepositorySearchResponse,
  RepositorySummary,
} from './repositories.interface';

/**
 * Centraliza as chamadas HTTP que leem ou alteram repositórios no Forgejo
 * por meio do backend GitRed.
 *
 * Os tipos passados a HttpClient descrevem a resposta esperada em TypeScript;
 * eles não fazem validação do JSON em tempo de execução.
 */
@Service()
export class RepositoriesService {
  /** Quantidade padrão de itens solicitada em cada página da listagem. */
  private readonly repositoryPageSize = 50;

  /** Cliente Angular usado para enviar requisições HTTP. */
  private readonly http = inject(HttpClient);

  /**
   * Pesquisa repositórios pelo texto informado.
   *
   * @param query Termo enviado como parâmetro `q` da busca.
   * @returns Observable com a resposta de busca e seus repositórios.
   */
  repositorieSearch(query: string) {
    return this.http.get<RepositorySearchResponse>(
      `/api/repositories/search?q=${encodeURIComponent(query)}`,
    );
  }

  /**
   * Lista repositórios públicos ordenados pela data de atualização, do mais
   * recente para o mais antigo.
   *
   * @param page Número da página solicitado à API.
   * @returns Observable com a resposta paginada da busca de repositórios.
   */
  repositorieListPublic(page: number) {
    return this.http.get<RepositorySearchResponse>('/api/repositories/search', {
      params: {
        is_private: false,
        page,
        limit: this.repositoryPageSize,
        sort: 'updated',
        order: 'desc',
      },
    });
  }

  /**
   * Lista os repositórios pertencentes à pessoa autenticada.
   *
   * @param page Número da página solicitado à API.
   * @returns Observable com os repositórios da conta atual.
   */
  repositorieListUser(page: number) {
    return this.http.get<RepositorySummary[]>('/api/repos', {
      params: { page, limit: this.repositoryPageSize },
    });
  }

  /**
   * Lista repositórios associados a um usuário específico.
   *
   * @param username Login do usuário proprietário dos repositórios.
   * @param page Número da página solicitado à API.
   * @param limit Quantidade máxima de itens; usa o tamanho padrão se omitido.
   * @returns Observable com os repositórios encontrados para esse usuário.
   */
  repositorieListByUser(username: string, page: number, limit = this.repositoryPageSize) {
    return this.http.get<RepositorySummary[]>(
      `/api/users/${encodeURIComponent(username)}/repos`,
      { params: { page, limit } },
    );
  }

  /**
   * Solicita a criação de um repositório para a pessoa autenticada.
   *
   * @param repository Campos enviados no corpo da requisição.
   * @returns Observable com os dados do repositório criado.
   */
  repositorieCreate(repository: RepositoryCreateRequest) {
    return this.http.post<RepositoryCreateResponse>('/api/repos', repository);
  }

  /**
   * Obtém os dados principais de um repositório.
   *
   * @param owner Login do proprietário do repositório.
   * @param repository Nome do repositório.
   * @returns Observable com os detalhes do repositório.
   */
  repositorieGet(owner: string, repository: string) {
    return this.http.get<RepositoryDetails>(
      `/api/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repository)}`,
    );
  }

  /**
   * Lista os itens de uma pasta do repositório em uma branch ou referência.
   *
   * Cada segmento do caminho é codificado separadamente para preservar
   * caracteres especiais sem transformar as barras que separam as pastas.
   *
   * @param owner Login do proprietário do repositório.
   * @param repository Nome do repositório.
   * @param path Caminho da pasta; string vazia representa a raiz.
   * @param ref Branch ou referência usada para consultar o conteúdo.
   * @returns Observable com uma lista de itens ou um único item, conforme a API.
   */
  repositorieContents(owner: string, repository: string, path: string, ref: string) {
    const repositoryPath = `${encodeURIComponent(owner)}/${encodeURIComponent(repository)}`;
    const filePath = path
      ? `/${path.split('/').map((segment) => encodeURIComponent(segment)).join('/')}`
      : '';

    return this.http.get<RepositoryContentEntry[] | RepositoryContentEntry>(
      `/api/repos/${repositoryPath}/contents${filePath}`,
      { params: { ref } },
    );
  }

  /**
   * Lista as branches disponíveis em um repositório.
   *
   * @param owner Login do proprietário do repositório.
   * @param repository Nome do repositório.
   * @returns Observable com as branches retornadas pela API.
   */
  repositoriesBranches(owner: string, repository: string) {
    return this.http.get<RepositoryBranches[]>(
      `/api/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repository)}/branches`,
    );
  }

  /**
   * Busca o conteúdo bruto de um arquivo como texto.
   *
   * @param owner Login do proprietário do repositório.
   * @param repository Nome do repositório.
   * @param path Caminho completo do arquivo dentro do repositório.
   * @param ref Branch ou referência em que o arquivo será buscado.
   * @returns Observable que emite o conteúdo do arquivo como string.
   */
  repositorieRawFile(owner: string, repository: string, path: string, ref: string) {
    const repositoryPath = `${encodeURIComponent(owner)}/${encodeURIComponent(repository)}`;
    const filePath = path.split('/').map((segment) => encodeURIComponent(segment)).join('/');

    return this.http.get(`/api/repos/${repositoryPath}/raw/${filePath}`, {
      params: { ref },
      responseType: 'text',
    });
  }
}
