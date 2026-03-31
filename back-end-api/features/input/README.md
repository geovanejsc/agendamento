# Features Input

Esta pasta guarda um documento único por caso de uso.

Esse documento serve ao mesmo tempo como:

- orientação para implementação
- registro do pedido
- documentação curta da regra

Objetivo prático:

- você descreve o caso de uso
- depois pode pedir apenas: `execute o caso de uso X`
- a implementação deve respeitar a arquitetura do projeto com módulos, contratos e adapters

Estrutura recomendada:

```txt
features/
  input/
    _template/
      request.md
    auth/
      nome-do-caso/
        request.md
    users/
      nome-do-caso/
        request.md
```

Exemplos:

```txt
features/input/auth/enviar-email-definir-senha/request.md
features/input/users/atualizar-perfil-basico/request.md
features/input/tasks/excluir-tarefa/request.md
```

Regras simples:

- Um diretório por caso de uso.
- O nome da pasta deve ser um slug curto e descritivo.
- Sempre preencher `request.md` antes de implementar.
- O documento deve dizer o que mudar, o resultado esperado e os limites arquiteturais.
- Não precisa criar `plan.md` separado por padrão.
- Se eu precisar de mais detalhes técnicos, eu mesmo devo derivar isso do `request.md` e da arquitetura do projeto.
- Se a mudança tocar banco, o `request.md` deve deixar explícito se isso faz parte do bootstrap inicial ou se exige migration incremental.

Checklist mental antes de implementar:

- Isso é criação, alteração ou exclusão?
- Qual módulo é dono da regra?
- Isso muda um caso de uso existente ou cria um novo?
- Precisa de contrato novo entre módulos?
- Precisa de port nova para infraestrutura?
- Precisa mudar DTO, controller, application service ou adapter?
- Isso toca schema Prisma?
- Se tocar banco em projeto já existente, a migration deve ser incremental?
