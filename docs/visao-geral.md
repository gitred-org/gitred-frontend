# GitRed: visão geral

## O que é o GitRed?

O GitRed é uma aplicação web para acessar e explorar recursos de uma plataforma
de hospedagem de código baseada no Forgejo. Por meio da interface, uma pessoa
pode entrar na própria conta, encontrar repositórios e usuários, consultar
informações de repositórios e criar um repositório.

O projeto é dividido em duas partes principais:

- **Frontend**: este repositório. É a aplicação que roda no navegador e apresenta
  páginas, formulários, navegação e resultados.
- **Backend**: um serviço separado que cuida do fluxo de autenticação e recebe as
  chamadas à API antes de encaminhá-las ao Forgejo.

O GitRed não é, por si só, onde o código dos repositórios fica armazenado. Os
dados e as operações de hospedagem vêm do Forgejo; o GitRed oferece uma forma
própria de acessá-los.

## Como as partes se comunicam

Uma forma simples de imaginar o sistema é como uma recepção: a pessoa usa o
frontend, o backend confere a sessão e encaminha os pedidos, e o Forgejo fornece
os dados ou realiza a operação solicitada.

```text
Pessoa
  ↓ usa
Frontend GitRed (navegador)
  ↓ solicita páginas e dados
Backend GitRed (autenticação e encaminhamento)
  ↓ consulta ou altera dados
Forgejo (serviço de hospedagem de código)
```

Em geral, o fluxo é:

1. A pessoa abre uma página ou realiza uma ação no frontend.
2. O frontend verifica se a página exige uma sessão autenticada.
3. Para buscar ou alterar dados, o frontend envia uma requisição ao backend.
4. O backend valida a sessão e, quando necessário, encaminha a requisição à API
   do Forgejo usando as credenciais da pessoa.
5. A resposta volta ao frontend, que atualiza a tela.

Essa separação permite que o navegador não precise lidar diretamente com todo o
processo OAuth do Forgejo. O funcionamento detalhado da autenticação está em
[Autenticação da aplicação](./AUTH.md).

## O que a pessoa encontra no frontend

As páginas e funcionalidades implementadas estão organizadas por áreas:

- **Início e painel**: ponto de entrada após a autenticação, com atalhos para
  explorar ou criar repositórios e acessar o perfil.
- **Repositórios**: listagem de repositórios públicos e da pessoa autenticada,
  busca, criação e visualização de detalhes.
- **Usuários**: busca de usuários e visualização de perfil.
- **Teste de API**: página auxiliar para verificar uma chamada autenticada ao
  Forgejo.
- **Navegação e aparência**: cabeçalho, navegação da aplicação e suporte ao tema
  do sistema.

As páginas são acessadas por rotas. As rotas privadas usam uma proteção de
autenticação; se não houver uma sessão válida, a pessoa é encaminhada à tela de
entrada. As páginas são carregadas conforme necessário, em vez de carregar
antecipadamente todo o código de cada tela.

## Como o frontend está organizado

O código principal fica em `src/app`:

- **`core`** contém recursos compartilhados pela aplicação inteira, como
  autenticação e sessão, layout, serviços de acesso a dados e tema.
- **`features`** agrupa as áreas funcionais da aplicação, como início,
  repositórios e usuários.
- **`testing`** contém ferramentas de apoio para testar a comunicação com a API.
- **`app.routes.ts`** relaciona os endereços da aplicação às páginas.
- **`app.config.ts`** configura recursos globais do Angular, incluindo rotas e
  comunicação HTTP.

As páginas usam serviços para buscar ou enviar dados. Por exemplo, a área de
repositórios usa um serviço que reúne as chamadas relacionadas a listas, busca,
detalhes e criação. Isso mantém a apresentação da tela separada das requisições.

## Tecnologias, em poucas palavras

- **Angular** estrutura a aplicação do navegador em páginas e componentes.
- **TypeScript** é a linguagem usada para implementar o frontend.
- **Spartan UI e Tailwind CSS** apoiam a construção e a aparência dos elementos
  da interface.
- **HTTP** é usado para conversar com o backend; o backend, por sua vez, integra
  o GitRed ao Forgejo.

## Para explicar em uma frase

> O GitRed é uma interface web que facilita acessar recursos do Forgejo; o
> frontend mostra e organiza as telas, enquanto o backend cuida da autenticação
> e encaminha as operações para o serviço que hospeda os repositórios.

## Próximos detalhes

Esta página é uma introdução, não uma especificação completa. Para aprofundar,
os próximos tópicos podem explicar separadamente:

1. [Features, layout e serviços](./features-layout-services.md): páginas,
   navegação compartilhada e chamadas de dados;
2. login, sessão e controle de acesso;
3. comunicação entre frontend, backend e Forgejo.
