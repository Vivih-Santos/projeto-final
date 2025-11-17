# Plataforma Solidária - Projeto 2

Este repositório contém o projeto de uma plataforma de ONG desenvolvida como trabalho de faculdade. O objetivo desta entrega é aplicar CSS3, JavaScript avançado sem frameworks, manipulação do DOM, SPA básico, templates JS, validação de formulário, armazenamento local e práticas de acessibilidade (WCAG 2.1 AA).

## Estrutura

- `index.html` - Página inicial (conteúdo renderizado estaticamente e via SPA)
- `projetos.html` - Lista de projetos (renderizada por template JS)
- `cadastro.html` - Formulário de cadastro com validação e rascunho em `localStorage`
- `css/styles.css` - Sistema de design com variáveis CSS (paleta, tipografia)
- `js/script.js` - SPA router, templates, máscaras/validações e melhorias de acessibilidade

## Funcionalidades implementadas

- Design system com variáveis CSS customizadas (paleta com 8+ cores e 5 tamanhos de fonte).
- SPA básico: cliques em links com `data-link` carregam conteúdo de outras páginas sem recarregar a aplicação.
- Sistema de templates JavaScript para renderização de projetos na página `projetos`.
- Validação de formulário com máscaras para CPF, telefone, CEP.
- Sistema de rascunho: salvamento automático do formulário em `localStorage` enquanto o usuário digita.
- Verificação de consistência de dados (ex.: CPF válido, e-mail, telefone).
- Acessibilidade (WCAG AA): skip-link, foco acessível, `aria-*` herdado, navegação por teclado, `aria-live` para feedbacks.

## Executar localmente

Basta abrir `index.html` no navegador ou utilizar um servidor local (recomendado para SPA):

No PowerShell do Windows:

```powershell
# Serve via Python (recomendado caso esteja disponível)
python -m http.server 8000
# Em seguida, abra http://localhost:8000
```

## Git & GitHub - Boas práticas (GitFlow e commits semânticos)

Dicas rápidas para colaborar e versionar o projeto:

- Branches principais:
  - `main` (ou `master`) - branch estável para deploy
  - `develop` - branch de integração diária
  - `feature/*` - novas funcionalidades
  - `hotfix/*` - correções rápidas de bugs em produção

- Commits semânticos:
  - feat: adiciona uma funcionalidade
  - fix: corrige um bug
  - docs: altera a documentação
  - chore: mudança sem impacto no código final
  - refactor: refatoração do código
  - style: ajustes de estilo (layout, CSS)

- Releases e versionamento semântico: `vMAJOR.MINOR.PATCH` (ex.: `v1.1.0`)

## Acessibilidade & WCAG 2.1

- Uso de `aria-live` para mensagens de formulário
- Skip links para pular a navegação
- Elementos focusáveis e foco visível (`:focus-visible`)
- Conteúdo dinâmico atualizado via `aria-live` para anotar mudanças

