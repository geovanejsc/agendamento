# route-and-menu-register

## Quando usar
- Quando o escopo da tarefa incluir explicitamente colocar uma nova feature na navegacao do sistema.
- Quando for necessario registrar a rota principal de uma feature no app.
- Quando for necessario adicionar um item no menu lateral.
- Quando a feature precisar deixar de ser apenas estrutura interna e passar a existir no fluxo real de uso do sistema.
- Quando o `brief.md` indicar:
  - entrada no menu lateral
  - rota principal
  - rotas internas
  - regra de acesso associada

## Quando nao usar
- Quando a tarefa for apenas criar a feature internamente sem entrada na navegacao.
- Quando o usuario nao pediu alteracao em menu ou rotas globais.
- Quando a feature tiver apenas rotas locais e nao precisar ser conectada ao app ainda.
- Quando nao estiver claro onde ficam o menu e as rotas globais do projeto; nesse caso, use `project-context-reader` ou `missing-context-check`.

## Objetivo
- Registrar uma feature na navegacao do sistema sem quebrar o padrao atual do mini-core.
- Adicionar rotas e menu de forma minima, localizada e previsivel.
- Reaproveitar o padrao real do projeto para `routerLink`, guards e `data.access`.
- Evitar reestruturacoes globais desnecessarias.

## O que esta skill deve entregar
Esta skill deve entregar, dentro do escopo pedido:
- conexao da feature ao ponto correto das rotas globais
- rotas locais da feature organizadas corretamente
- item de menu lateral registrado, quando pedido
- uso coerente de `routerLink`
- aplicacao coerente de guard ou `data.access`, quando o projeto usar isso
- navegacao interna principal funcionando

## Fontes obrigatorias de leitura
Antes de implementar, leia:
1. `AGENTS.md`
2. `docs/navigation-conventions.md`
3. `docs/feature-conventions.md`
4. `docs/definition-of-done.md`
5. `feature-input/.../brief.md`, quando existir
6. a estrutura real de rotas do projeto
7. a estrutura real do menu lateral
8. ao menos uma feature semelhante que ja esteja registrada no app

## Passos
1. Leia `AGENTS.md` e os docs relevantes.
2. Leia o `brief.md` da feature, quando existir.
3. Inspecione onde as rotas globais sao definidas.
4. Inspecione onde o menu lateral e montado.
5. Identifique:
   - padrao de rotas globais
   - padrao de rotas locais
   - padrao de `routerLink`
   - padrao de guard
   - padrao de `data.access`
   - padrao de label e icon do menu
6. Inspecione a feature administrativa mais proxima como referencia.
7. Registre a rota principal da feature no ponto correto.
8. Garanta que as rotas locais da feature estejam coerentes com o fluxo interno.
9. Adicione o item de menu lateral, quando isso fizer parte do escopo.
10. Conecte corretamente os CTAs internos da feature.
11. Valide se a feature abre no layout correto.
12. Ao final, valide a implementacao contra `definition-of-done.md`.
13. Explique o que foi criado, o que foi inferido e o que ficou pendente.

## O que observar no projeto antes de registrar
Antes de alterar navegacao, observe no codigo real:

### Rotas
- onde a feature deve ser conectada
- se o projeto usa children dentro do layout principal
- se o projeto usa lazy loading
- se a feature recebe `canActivate`
- se ha uso de `data.access`

### Menu
- onde os itens do menu sao declarados
- como grupos e subitens sao organizados
- qual e o formato esperado de cada item
- como `routerLink`, `icon` e `label` aparecem
- se ha controle de acesso por item

## Convencao de Registro de Rotas
Ao registrar a feature:
- siga o mesmo padrao ja usado pelas outras features
- faça a menor alteracao global possivel
- conecte a feature apenas no ponto necessario
- nao reorganize outras rotas sem pedido explicito

### Priorize
- legibilidade
- consistencia com o projeto
- simplicidade
- localizacao clara da mudanca

### Evite
- criar nova estrategia global de roteamento
- mudar o padrao de lazy loading
- criar rotas futuras sem necessidade
- registrar caminhos que o escopo ainda nao pediu

## Convencao para Rotas Locais da Feature
As rotas locais devem refletir o fluxo real da feature.

Exemplos comuns:
- `''` para a tela principal
- `'new'` para criacao
- `':id/edit'` para edicao futura
- `':id'` para detalhe, quando fizer sentido

### Regra
Implemente apenas as rotas necessarias para o escopo atual.  
Nao antecipe toda a arvore futura da feature sem necessidade.

## Convencao para Menu Lateral
Quando a feature entrar no menu:
- siga o mesmo formato estrutural ja usado no projeto
- respeite a organizacao atual dos grupos
- adicione apenas o item necessario
- mantenha consistencia de nomenclatura, icone e ordem

### O item de menu deve refletir
- o nome funcional da feature
- a rota principal da feature
- a regra de acesso correspondente, quando houver
- o mesmo estilo visual dos demais itens

## Convencao para Label
A label do menu deve ser:
- curta
- clara
- orientada ao dominio
- coerente com o nome da feature e da rota

Exemplos:
- `Contatos`
- `Usuarios`
- `Agendamentos`
- `Templates de Email`

Evite:
- labels tecnicas
- labels longas demais
- labels que nao combinem com a rota registrada

## Convencao para Icones
Ao escolher um icone:
- siga o padrao visual ja existente
- use icone facilmente reconhecivel
- prefira consistencia a criatividade

Evite:
- misturar estilos de icones
- usar icones muito abstratos
- introduzir nova linguagem visual no menu

## Guards e `data.access`
Quando o projeto usar controle de acesso:
- siga exatamente o padrao atual
- reaproveite o guard da feature administrativa mais proxima
- reaproveite `data.access`, quando existir
- nao invente nova estrategia de permissao

### Se a permissao nao estiver clara
- siga o padrao da feature equivalente mais proxima, quando isso for seguro
- ou encaminhe para `missing-context-check`, se isso bloquear a implementacao correta

## Convencao para Navegacao Interna
Ao registrar a feature, confirme tambem a navegacao interna principal.

Exemplos:
- listagem -> `new`
- formulario -> cancelar -> listagem
- formulario -> salvar -> listagem
- listagem -> detalhe, quando aplicavel

A navegacao interna deve ser:
- previsivel
- coerente com o fluxo descrito no brief
- consistente com as rotas locais criadas

## Relacao com o Layout Global
A feature deve abrir dentro do layout correto do sistema.

Nao faca a feature:
- criar propria sidebar
- criar propria topbar
- sair do shell principal sem necessidade
- alterar a estrutura global do layout
- modificar footer, container global ou estrutura base do app

## Estrategia de Registro
Ao registrar menu e rota, siga esta ordem:
1. confirmar o padrao real do projeto
2. registrar a rota principal
3. registrar as rotas locais da feature
4. adicionar item de menu, se pedido
5. validar `routerLink`
6. validar permissao e acesso
7. validar navegacao interna

## Heuristicas Seguras
- Se houver duvida entre fazer mais mudancas globais ou menos, prefira menos.
- Se a feature ja puder funcionar com rotas locais e um unico ponto de entrada global, mantenha assim.
- Se o projeto tiver um padrao claro de feature semelhante, copie esse padrao.
- Se a feature nao precisar entrar no menu ainda, nao registre menu.
- Se a regra de acesso for incerta, nao invente uma nova estrategia.

## O que esta skill nao deve fazer
- Nao deve criar uma nova arquitetura de navegacao.
- Nao deve reorganizar o menu inteiro.
- Nao deve alterar layout global sem necessidade.
- Nao deve criar rotas futuras sem pedido claro.
- Nao deve registrar menu ou acesso de forma arbitraria.
- Nao deve ignorar o padrao real do repositorio.
- Nao deve considerar a navegacao pronta sem validar contra `definition-of-done.md`.

## Exemplo de Fluxo Esperado

### Entrada
Brief descrevendo:
- feature `Contatos`
- rota principal `/contacts`
- rota interna `/contacts/new`
- item de menu lateral `Contatos`
- seguir o mesmo padrao de acesso das features administrativas

### Saida esperada
- rota principal registrada no app
- rotas locais da feature conectadas corretamente
- item `Contatos` adicionado no menu lateral
- `routerLink` funcionando
- regra de acesso seguindo o padrao atual
- navegacao interna funcionando entre listagem e formulario
- resumo final com inferencias e pendencias

## Resultado Esperado
- Feature conectada ao app sem quebrar o padrao global.
- Menu lateral coerente com o restante do sistema.
- Rotas simples, previsiveis e aderentes ao mini-core.
- Base pronta para evoluir sem retrabalho estrutural desnecessario.