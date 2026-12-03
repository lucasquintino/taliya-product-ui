# Corbel → Taliya UI oficial → Internal

Autorização explícita de Lucas em 25/10/2026: recuperar/analisar o demo com REA, incorporar o código disponível na biblioteca oficial e depois aplicar no Internal. Revisão posterior do mesmo dia: “nao quero complexidade atoa, sem tarefas fragmentadas, sem testes exagerados”. Esse pedido substitui o ciclo separado por componente/família para esta migração. Não altera os gates/baselines históricos da Spec006 nem autoriza compra, publicação ou produção.

## Fonte e reaproveitamento

[Auditoria](../../../../taliya-internal/specs/015-internal-platform/evidence/corbel-rea-audit-2026-10-25/AUDITORIA.md), [48 famílias](../../../../taliya-internal/specs/015-internal-platform/evidence/corbel-rea-audit-2026-10-25/COMPONENTES.md), [geometria/movimento](../../../../taliya-internal/specs/015-internal-platform/evidence/corbel-rea-audit-2026-10-25/GEOMETRIA_E_MOVIMENTO.md) e [plano vigente](../../../../taliya-internal/specs/015-internal-platform/evidence/corbel-rea-audit-2026-10-25/PLANO_INCORPORACAO.md). REA exportou 13 módulos de página, principal e 2 inline; 14 CSS e 100 capturas preservados. Originais/manifests locais em `tmp/corbel-rea-audit-20261025`. Não refazer a auditoria sem uma dúvida concreta. Não se recuperou o ZIP TypeScript original nem se concluiu análise estática nativa; não há porcentagem de reaproveitamento medida.

Preservar checkpoint `ec8e471`, APIs úteis, Urbanist/título fluido e tokens alinhados. Incorporar anatomia/CSS/interações recuperados nos componentes existentes, adaptando o DOM imperativo ao React. Corbel é a direção canônica; evitar dois kits permanentes, motor genérico de páginas, adaptadores universais ou extração de componentes sem necessidade real.

## Execução em quatro entregas

1. **Base e registros:** superfícies, shell/nav, controles, tabela/cards, seleção, detalhe/formulário/resultado, perfil e kanban; composição inteira com busca, abertura e retorno.
2. **Conversas e visualizações:** inbox/lista/thread/contexto responsivo e gráficos por dados com alternativas tabulares, usando a base existente.
3. **Demais composições:** integrações, settings/equipe/plano, ajuda/feedback, campanhas e workflows. Fechar a cobertura das famílias e das 13 áreas auditadas.
4. **Adoção no Internal:** pacotes oficiais coerentes, vendor existente e páginas usando serviços canônicos. Nenhum pacote ou ajuste no consumidor por botão/story.

As três primeiras entregas são da biblioteca; somente depois aplicar ao Internal. A matriz é cobertura, não 48 tarefas/ciclos de aprovação. Implementar componentes relacionados juntos e fechar o fluxo demonstrável de cada entrega. Corrigir falhas encontradas sem interromper a entrega em micropassos documentais.

## Evidência e verificações

- Usar stories existentes com suas variantes; nova story isolada somente para componente público/reutilizável independente. Helpers, slots e subcomponentes privados são exercitados pela composição. API, fonte/estados e decisões ficam na matriz/story existente; sem um arquivo de contrato por componente.
- Comparar fonte atual e render da composição antes de corrigir as regiões afetadas. Reusar capturas/medidas válidas; crops/probes extras somente para divergência concreta. Uma captura pode cobrir vários componentes; não exigir certificação separada de cada helper.
- Mudança puramente visual: preview, comparação e interação; sem teste novo de CSS/markup. Comportamento novo: regressão focada quando a cobertura existente não bastar, sem duplicar o mesmo fluxo em todos os níveis.
- Tipos/lint do escopo e auditoria de tokens quando aplicável, consolidados no fechamento da entrega. Build estático/capturas das composições alteradas uma vez por entrega da biblioteca; desenvolvimento usa preview. Não rodar suites/builds amplos a cada componente ou família. Checks amplos exigidos ficam para o candidato final e se repetem apenas quando uma alteração invalidar a prova.
- Desktop/estreito primeiro; tablet/notebook quando houver layout distinto ou risco concreto. Conferir teclado/foco/Escape, texto longo, reduced motion e zoom nos percursos relevantes, sem produto cartesiano de páginas/paletas/estados.
- Registrar resultado e lacunas por entrega na matriz existente. Comparação visual continua necessária; teste verde não certifica fidelidade nem aceite humano. Não declarar conclusão global com cobertura parcial.

## Fronteiras preservadas

`tokens` possui valores reutilizáveis; `ui`, primitivas/overlays/controles; `crm`, composições SaaS. Props/callbacks recebem dados preparados. Não copiar store de demo, modelo varejista, permissões fictícias, métricas/timers de resposta ou GSAP embutido. Motion acompanha o componente, com lifecycle/cleanup local; uma dependência oficial somente quando necessária. Preservar proveniência/avisos e termos aplicáveis antes de distribuir material do template.

Internal mantém fontes, permissões/auditoria, paginação/URL, rascunhos, recibos e histórico canônicos. Famílias de UI permanecem cobertas mesmo sem operação contratada; habilitação real depende do contrato/fonte, sem checkout ou motor de IA paralelo. Estados negado/revogado/parcial/indisponível/desconhecido continuam exigidos. Nada foi visualmente aprovado por esta revisão documental.


## Execução iniciada em 25/10 — entrega 1 em andamento

Meta de quatro entregas criada e ativa. Diagnóstico antes da incorporação: capturas fonte03Orders/27Sheet/34Form e atual57LibraryRecords abertas; fundo plano, recuo32 em lugar do gutter+80, cabeçalho herdado em linha, ausência de pill móvel e camadas com geometria anterior. Donos: tokens para valores reutilizáveis, UI para controles/portais/camadas e CRM para shell/lista/quadro. Incorporados parâmetros e anatomia do CSS principal e funções bi/xi/Si/fo/po recuperadas; GSAP oficial 3.15.0 substitui o vendor embutido. Escopo e [resultado com hashes/evidências](../../../../taliya-internal/specs/015-internal-platform/evidence/corbel-implementation/incorporation-start-result.json).

CorbelRecords existente agora é uma composição interativa completa de registros com filtros, seleção de página, detalhe/abas, edição, rascunho, resultado e quadro. APIs pequenas novas: tema de produto para portais, indicadores/entrada compartilhados, contagem de navegação, grade4 e callback explícito de seleção dos IDs da página. Helpers privados de portal não exigem outra story. Nenhuma lógica de domínio/transporte foi incorporada à biblioteca.

Prova local:16 testes focados, tipos/build afetados, lint e tokens; Chrome desktop/estreito com resultado desconhecido e foco restaurado. Sem suites amplas repetidas ou build estático nesta etapa de desenvolvimento. Entrega 1 não concluída: permanecem variantes/composições/movimento do inventário e fechamento visual estático; demais entregas pendentes. Não empacotar/adotar no Internal antes das entregas da biblioteca. Nenhum aceite humano ou certificação1:1 inferido.

Continuação25/10: quatro paletas × dois modos, propagação da aparência nos portais, ambiente/saída de página e overlays GSAP; `CommandSearch`, `NotificationPanel` e `RecordProfile` com stories próprias, props preparadas, teclado e estados. Toast recebe `placement` opcional, padrão inline preservado; floating usa portal temático fora do shell. Perfil mantém sete abas do consumidor. Stepper/Timeline existentes entram na composição de detalhe. [Provas e hashes](../../../../taliya-internal/specs/015-internal-platform/evidence/corbel-implementation/incorporation-utilities-result.json):13 testes focados, tipos/lint/tokens, um build estático e percursos de registros/ferramentas. Perfil móvel estático rejeitado por texto sobreposto; regra fonte de duas colunas/último indicador largo e valores22px corrigida e conferida na prévia atual. Build é checkpoint anterior às últimas correções, não certificação atual. Restam kanban com ponteiro/reordenação/movimento explícito/checklist, variantes transversais e candidato estático final do bloco. E1 continua em andamento, entregas2–4 pendentes, sem nova adoção no consumidor.


## Continuação25/10 — E1 implementada e revisada localmente; E2 em início

[Resultado consolidado](../../../../taliya-internal/specs/015-internal-platform/evidence/corbel-implementation/incorporation-e1-result.json) reúne55 hashes de fontes, seis percursos estáticos e nove capturas selecionadas. Quadro com ponteiro/reordenação, alternativa por teclado, cancelamento e checklist; menus portados ao tema; seleção flutuante; criação/rascunho/resultado; modal760 e drawer640; controles, tooltips e avisos independentes. Movimento reduzido agora entra diretamente na posição final: barra390px em y708/h44, dock em y768. Perfil móvel corrigido conferido no build final. Texto longo1440/1024/720/390, foco/Escape e campo móvel16px verificados.720px é prova de reflow equivalente, não zoom nativo.

5 testes UI e7 CRM, builds/tipos afetados, lint e tokens passaram; suites amplas ficam para o candidato final. Fluxos de registros, busca/notificações/perfil, quadro/touch, criação/seleção, controles e avisos passaram no candidato estático. Timeout de entrada com navegadores simultâneos foi registrado e o mesmo percurso passou isolado, sem ampliar prazo ou mudar produto. Capturas de quadro/perfil/seleção/modal abertas e comparadas às regiões fonte: anatomia incorporada com dados e marca Taliya. Isso não certifica paridade global1:1 nem aceite humano.

Escopo de implementação local da E1 fechado; E2 começa por conversas/contexto e gráficos por dados. C48 acompanha as composições seguintes;13áreas/48famílias e E2–4 continuam abertas. Internal permanece0.1.3-internal.7, sem adoção antecipada, serviço/provedor/dado externo/produção alterado. Spec01527/58; meta integral ativa.


## E2 em andamento — conversas controladas e base gráfica por dados

[Checkpoint](../../../../taliya-internal/specs/015-internal-platform/evidence/corbel-implementation/incorporation-e2-checkpoint.json): `layout="inbox"` nos componentes existentes de lista/thread/contexto/ThreePane. Fonte messages Fe/q/Xe: trilhos320/290,compact276/244,empilhamento abaixo900 medido por ResizeObserver,avatar36/28,tipos15/17 e indicador vertical550ms com reduced motion. Diagnóstico anterior: cartões/proporções480/500/280 e dados de demonstração como fallback. No novo modo, dados vêm só de props; bloqueio não renderiza identidades/mensagens/contatos. Layouts antigos mantêm compatibilidade e serão tratados nas composições/adaptação; não anunciar saneamento universal da biblioteca.

Story `CRM / Corbel / Inbox`: lista→conversa→contexto/anexo→Escape/retorno; rascunhos por conversa e separados de nota interna; respostas rápidas editam; confirmação sintética limpa, resultado desconhecido preserva; leitura muda só por ação explícita e seleção não sai do filtro.3 testes focados e cinco percursos Chrome passaram; ajuste geométrico posterior conferiu36px/15px,trilhos320/290,painel móvel360px e zero corte interno. A primeira tentativa baseada só em container queries falhou no foco; descartada e substituída pela medição da própria fonte. Comparações atuais de desenvolvimento: [desktop](../../../../taliya-internal/specs/015-internal-platform/evidence/corbel-implementation/e2-inbox-desktop-current.png) e [móvel](../../../../taliya-internal/specs/015-internal-platform/evidence/corbel-implementation/e2-inbox-mobile-current.png). Não são prova estática ou aceite humano.

ChartPanelPrimitive começou a substituir linhas,30 células cíclicas e larguras demonstrativas por valores preparados: linha/comparação/barras/funil/ranking/heatmap,tabela equivalente,zero distinto de ausência,sem fallback,estados bloqueado/indisponível. Matemática monotônica Le recuperada;2 testes de geometria e2 de semântica/privacidade passaram. Tipos/build afetados, lint e tokens passaram no checkpoint, sem alterar baseline. Ainda faltam anatomia visual/axes/tooltips/filtros, sparklines compactas, anéis/gauge/distribuição e candidato estático conjunto da E2. E2 continua aberta; E3/E4 pendentes, Internal .7 preservado, Spec01527/58, meta integral ativa.


## E2 — composição de indicadores implementada; fechamento estático em andamento

ChartPanelPrimitive recebeu escala/axes e inspeção por ponteiro, toque e teclado; identidade do ponto permanece no retorno do modal. Sparkline, ProgressRing, ScoreGauge, DistributionChart e ActivityHeatmap são APIs neutras; AnalyticsDashboard compõe visões Analytics e Overview. Dados/comparações/projeções/denominadores vêm do chamador; não há cálculo de pontuação de negócio ou fonte externa. Stories usam amostras explícitas e exportação local da mesma população filtrada. Valores ausentes interrompem a curva e não viram zero; bloqueio retira regiões e ações preparadas.

Diagnóstico fonte08/02 versus composição atual: distribuição tinha largura de conteúdo em vez de preencher cartão; corrigido justify-content da grade. No móvel, heatmap98px/44px exigia rolagem e conteúdo sr-only ampliava o layout para454px; adotadas colunas móveis50px/24px e gap5px, agora328/328px. Asserção anterior scrollWidth−innerWidth mascarava a ampliação; os próximos percursos usam clientWidth. Rótulos finais Nov/Dez sobrepostos foram espaçados pela densidade real. Primeiro toque criava o tooltip sob o dedo e acionava sua ação no mesmo gesto; agora apenas inspeciona, e a ação exige toque explícito. Não foi usado timer para esconder o problema.

Tipos/docs, lint focado e tokens passaram; regressões de privacidade, escala, ausência/zero e retorno de foco passaram nas rodadas focadas. Seletores ambíguos da tabela e argType boolean ausente da story foram corrigidos. A última prévia passou toque, reflow, população parcial e bloqueio. Build estático conjunto da E2 em execução; revisão final ainda pendente, inclusive fidelidade de animação/desenho do gauge. Nenhuma certificação1:1, aceite humano ou conclusão de E2/E3/E4 declarada. Internal continua nos pacotes .7 anteriores e Spec01527/58; meta integral ativa.


### Candidato estático E2 conferido — 25/10

[Resultado com20 fontes/hashes e percursos](/Users/lucasquintino/Projects/taliya-internal/specs/015-internal-platform/evidence/corbel-implementation/incorporation-e2-static-result.json). Build estático concluiu; sete grupos de análises/overview e cinco de inbox passaram, além de cinco stories independentes das visualizações. Sem erros JavaScript observados. Em390px: documento sem overflow, métricas171/171/171/171/360px e heatmap328/328px; inbox360px com foco no retorno. Primeiro toque apenas inspeciona; toque explícito na ação abre detalhe; filtros/comparação/CSV, tabela equivalente, projeções fornecidas, parcial e bloqueio conferidos. Fontes e capturas estáticas desktop/móvel foram abertas e comparadas. Builds UI/CRM e tipos/docs finais passaram; chart-panel3 regressões passaram novamente após a mudança de toque, reutilizando os testes válidos anteriores. Não executada suíte ampla.

E2 permanece **em ajuste visual**, sem certificação1:1: gradiente/anotações/desenho do gauge; anatomia/swatches da legenda comparativa; ação inferior do contexto na largura da fonte; ciclo de movimento C48 nas composições. Essas divergências não foram escondidas por testes verdes. Próximo trabalho é esse acabamento conjunto antes da E3; E3/E4 pendentes. Internal .7 preservado, Spec01527/58, meta ativa, aceite humano pendente.

| Composição | Contrato/API | Story | Arquitetura | Estados/comportamento | Captura comparada | Fidelidade1:1 | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Inbox/thread/contexto | sim | sim | sim | percursos estáticos passaram | sim | ação contexto pendente | Em ajuste |
| Analytics/Overview | sim | sim | sim | filtro/CSV/foco/toque/parcial/bloqueio passaram | sim | legenda/gauge pendentes | Em ajuste |
| Sparkline/ring/distribuição/heatmap/gauge | sim | cinco isoladas | sim | sem dados artificiais; regressões focadas passaram | sim | movimento/gradiente pendentes | Em ajuste |


## Continuação25/10 — E2/E3 implementadas; candidato consolidado

E2 recebeu acabamento da fonte: gradiente/anotações/desenho do gauge, legenda comparativa e ação de contexto larga. E3 incorpora ProviderCatalog, AccountSettings, BillingOverview, HelpCenter, FeedbackWorkspace, CampaignWorkspace e WorkflowWorkspace; equipe e FlowNode existentes têm layout Corbel opt-in, preservando o default. Dados/capacidades/callbacks são preparados pelo chamador, sem provider/engine no pacote. Stories independentes usam fixtures identificadas. Fonte e diagnóstico regional permanecem na matriz central do Internal.

334 testes dos três pacotes, tipos/build, lint e tokens passaram no candidato. O inventário público foi gerado e comparado aos contratos anteriores:22 exports runtime e48 tipos adicionados, sem remoções de símbolos ou mudança de export map. Snapshots de contrato foram atualizados para essas adições e fingerprints, mantendo as regras dos validadores e as baselines de dívida intactas. Contratos validados. Falha inicial dos scripts da raiz selecionou pnpm fallback do ambiente; recusou reinstalação sem TTY. Usadas as chamadas recursivas via Corepack9.15.4; sem instalar dependências ou modificar o lockfile por isso.

E4 read-only: PlatformShell pode adotar base/motion oficiais; CommercialWorkspace conserva seus leitores, URL/página/kanban e ações/recibos; AccountDetailWorkspace pode compor RecordProfile mantendo as sete abas e consultas sob demanda; ConversationWorkspace pode usar layout inbox e apresentação somente leitura, sem composer, sem leitura implícita e preservando purpose/cursores/AI/media autorizados; PlatformSourcesWorkspace só pode usar catálogo quando separar configuração técnica de conexão/cobertura comprovada. A contagem de catálogo não deve promover configured a connected nem tratar página filtrada como população global. Fontes sem integração continuam explícitas.

E4 ainda não alterou vendor/versões/UI do Internal. Antes da adoção, revisar cobertura final e empacotar candidato coerente oficial com origem/hashes; preservar APIs úteis, serviços/grants/auditoria, conteúdo sob demanda, URL, paginação, rascunhos e recibos. Não copiar as fixtures, motor de workflows ou cobrança da demo. Paridade global1:1/aceite humano permanecem pendentes; evidência atual em incorporation-e23-result.json do Internal.


## E4 iniciada — pacote0.1.3-internal.8 adotado no Internal

Pacotes oficiais.8 compilados/empacotados e instalados pelo script vigente. Manifest com287 fontes/contratos arquivados e hashes;879 arquivos instalados comparados aos tarballs sem diferença. Tarballs/manifest.7 preservados para rollback. ProviderCatalog acrescenta estado unknown, contagens opcionais e rótulos preparados de inventário; ConversationThread permite omitir composer. Defaults úteis preservados,10 casos focados passaram (red/green dos dois casos novos). Duas grades tokenizadas do inbox recolhido320/276px; tokens/lint/docs types/contratos aprovados, sem alterar baseline. Contratos API gerados refletem adições e versão.8; não remover símbolos.

Internal adota RecordProfile/sete abas, catálogo de fontes sem progresso/conexão falsa e inbox de investigação somente leitura. Serviços/grants/auditoria/URL/paginação/recibos e mídia/IA sob demanda preservados.30 regressões relevantes do consumidor por evidência válida combinada e cinco percursos Chrome sintéticos; sem Auth/DB/provedor/produção executados por esta adoção. [Evidência](../../../../taliya-internal/specs/015-internal-platform/evidence/corbel-implementation/incorporation-e4-adoption-result.json). E4 ainda em execução: Comercial/legados/utilidades, cobertura transversal e gates do candidato final permanecem. Não certificar1:1 global ou aceite humano.


## E4 — ajuste de abas estreitas identificado na adoção25/10

Diagnóstico regional: referência Settings14 e composição real de investigação no Internal (drawer oficial390×844). A largura mínima do grid de Tabs fazia o conteúdo chegar a409.39px, ultrapassando o limite367px do corpo; textos/listas eram cortados apesar de o drawer externo não ter overflow. Dono: @taliya/ui, anatomia existente de Tabs; nenhuma nova API, cor, espaçamento ou token. Probe temporário somente com minmax(0,1fr), min-width/max-width e rolagem do tablist retirou todos os blocos excedentes: corpo388/408→388/388, última aba alcançável. Não alterar KeyValueRow nem criar outro componente: a causa é a restrição de grid. Fonte e probe preservados no Internal/tmp/corbel-internal-tools-20261025/narrow-tabs-probe; promover regras somente no tema Corbel, mantendo o padrão legado. Variante CorbelNarrow na story existente de Tabs cobre texto/lista e cinco abas. Pacote coerente.9 em preparação; versão.8 preservada. Foco/roteamento e controladores continuam no consumidor; gates/revisão estática/instalação ainda pendentes neste registro.


### Atualização vigente — candidato.9 instalado e revisado

Correção de Tabs estreitas promovida somente no tema Corbel; último tab/indicador/teclado conferidos em build estático. Builds dos três pacotes, docs types, testes de Tabs afetados, lint, tokens e contratos passaram. Mudança de fingerprint de API decorre da versão: exports e export maps conferidos sem remoção, sem alterar baseline. Pacotes oficiais.9 e snapshot288fontes/hashes instalados no Internal;879 arquivos de pacote conferidos sem divergência, preservando tarballs/manifests/fontes anteriores.

Leads/Landing migrados ao CrmRecordDrawer existente no consumidor; retirados o portal legado e os traps manuais duplicados, sem anatomia nova no Internal. Quatro grupos.9 de navegador e quatro contratos existentes passaram. Tipos/lint/build/governança/segurança aprovados; suite1014passaram e contrato textual obsoleto foi corrigido em8casos focados. [Resultado durável](../../../../taliya-internal/specs/015-internal-platform/evidence/corbel-implementation/incorporation-e4-drawers-result.json). Zoom nativo200% comprovado no Chrome com retorno/foco/rolagem e restauração do80% original. Meta ativa para correspondência final dos estados explícitos da matriz; sem certificação global1:1, aceite humano, produção ou alteração da contagem funcional27/58.

### Diagnóstico final de estados/movimento —25/10

Auditoria de correspondência C24/C35/C48 encontrou lacunas concretas: MetricTile renderiza números sem incorporar Oi; mensagens novas em ConversationThread inbox não incorporam os tweens Ke/qe/Ge. Fonte pública local inspecionada: Oi1.2s power3.out com interrupção; envio opacity0/scale.3/x18/y22,.7s back.out1.6; entrada scale.5/x−10/y14,.65s back.out1.7 e scroll.7s power3.out. Região atual do inbox conferida na captura estática E2. Correção mínima: dados numéricos explícitos para contador, sem converter texto/moeda nem partir de zero desconhecido; animar somente grupos acrescentados depois da última mensagem conhecida, sem animar paginação/histórico/troca de conversa, simular resposta ou alterar leitura/recibos. Animações pertencem à UI e ao ciclo já existente do shell; tokenizar papéis fonte, respeitar reduced/cleanup. Nenhum SDK/dependência novo.

O estado empty do feedback foi aberto no estático.9: mostra “Feedback indisponível”, confundindo vazio com falha; corrigir para “Nenhum feedback disponível”. Os21estados de carregamento/vazio/indisponível das sete composições passaram em geometria390px e ausência de controles, sem erro JS/provedor; conservar prova anterior à correção de texto.


Estado do candidato de movimento: conhecido→conhecido/interrupt/ausência/valor acessível/reduced conferidos em build estático; envio explícito da fixture acrescenta um grupo e limpa transformação ao terminar; feedback vazio corrigido/conferido.336testes de pacotes, tipos/lint/tokens/builds passaram no escopo registrado. Artefatos/falhas de fixture/import preservados no [resultado](../../../../taliya-internal/specs/015-internal-platform/evidence/corbel-implementation/incorporation-final-state-audit.json). Fonte atual diverge do snapshot.9 intencionalmente; nada novo empacotado/adotado. Pendências: C36 digitação controlada sem timer fictício, revisão de recebida/histórico/contexto/cleanup/reduced, API/token snapshot e pacote coerente para o consumidor. Meta ativa; Spec01527/58.

### Digitação controlada — diagnóstico regional antes da correção

A fonte local readable/messages-CIp8YCJG.js/Je/Ye e messages-CMpbMN9a.css foi conferida: avatar28, gap8/margem14; bolha38, padding15, gap5, pontos7 com opacity.45; entrada scale.6/opacity0,.45s back.out2; pontos y−5/.24s/.36s, intervalo.14/repetição.18. A composição atual não possui esse estado; o teste novo falhou por ausência do status, preservado em final-typing-red.log. Usar ConversationThread inbox existente com typing/typingLabel preparados, sem callback de envio nem timer de resposta; os serviços do Internal não recebem comportamento de chat novo. Usar tokens para geometria/movimento, Avatar e lifecycle Corbel já existentes, sem outro componente público ou dependência.


## Fechamento local — pacote0.1.3-internal.10

Quatro entregas concluídas na implementação/conferência local do plano aprovado. Typing/typingLabel preparados e protegidos, recebida/envio/histórico/troca/reduced/cleanup conferidos em build estático com bolha38/pontos7/avatar28. Contador mantém valor acessível final/ausência e não infere número de texto formatado. Texto vazio de feedback corrigido.337testes de pacotes+5docs, tipos/lint/tokens/builds e contratos passaram; quatro props opcionais/novos papéis fonte revisados, sem remover símbolos/export maps ou alterar baselines.

Pacotes oficiais.10 instalados no Internal;306fontes/stories/instruções atuais e879arquivos instalados conferidos,30hashes de JS/CSS públicos originais preservados em arquivo local.20regressões afetadas e cinco percursos atuais do consumidor passaram; sinais de conexão/ausência e histórico/recibos/permissões continuam dos serviços. Provas anteriores de5300+papéis CSS, zoom e fronteiras inalteradas reutilizadas com continuidade conferida. Versões anteriores preservadas; sem publicação, execução de IA, envio/cobrança ou produção.

[Auditoria final por entrega/48famílias](../../../../taliya-internal/specs/015-internal-platform/evidence/corbel-implementation/incorporation-completion-result.json). Aceite de Lucas não presumido; fidelidade conferida por regiões/composições e parâmetros recuperados, sem equivalência global ao ZIP TypeScript original. Spec015 funcional27/58; nenhuma pendência local restante deste plano visual.


## Revisão de cobertura fina — 26/10/2026, candidato .11

Pedido atual de Lucas: conferir todos os componentes/features e incorporar lacunas da demo na biblioteca. Revisão dos13módulos recuperados e das APIs/stories encontrou formulário de campanha somente na story e diferença modal versus edição inline de etapa. Fonte live reaberta em Email/New campaign e Automations/rename; capturas e matriz em `../taliya-internal/specs/015-internal-platform/evidence/component-coverage-2026-10-26/COBERTURA.md` (caminho entre projetos, não dependência de execução).

Diagnóstico regional: fonte email/xe tem quatro campos60/90/120/público e footer cancelar/salvar; promover composição existente para CampaignEditor, sem CSS novo. Fonte automations/Ie e `.au-node__input` edita no nó com30px, peso600/padding8, ocultando ações; atual Taliya abre modal. FlowNode mantém anatomia e recebe slot labelEditor fora do botão; WorkflowWorkspace vincula flowId/nodeId, revoga editor em pending/perda de editabilidade e restaura foco. Token específico de altura; fonte e render anteriores inspecionados. Confirmar explicitamente por Enter/Escape, preservando dono do rascunho/recibo, sem copiar autosave externo da demo.

AnalyticsDashboard recebe partial/stale/inconsistent com aviso, preservando painéis válidos; bloqueado oculta conteúdo. Isso adapta cobertura da Taliya, sem inventar métricas. APIs antigas preservadas; CampaignEditor/CampaignDraft/CampaignEditorProps são adições deliberadas. Stories de campanhas/workflow usam as composições oficiais; editor tem story própria. Sem dependências novas ou mudança de baseline/gates.

A matriz13/48 é cobertura por família, não certificação semântica de cada ramo, nem todas as features integradas ao Internal. UI de campanhas/automação/ajuda/feedback/equipe/billing e feed/busca ainda requer produto/fontes/contratos. Componentes de referência com números demonstrativos não são atalho para analytics real. Spec015 permanece27/58 e aceite humano separado.
