import React from "react";
import {
  Button,
  Card,
  EmptyState,
  Icon,
  LoadingState,
  PrimitiveButton,
  SearchInput,
  cn,
} from "@taliya/ui";
import type { IconName } from "@taliya/ui";
import type { CatalogState } from "./provider-catalog.js";

export interface HelpTopic {
  id: string;
  title: string;
  description: string;
  icon: IconName;
}
export interface HelpArticle {
  id: string;
  topicId: string;
  title: string;
  summary: string;
  durationLabel?: string;
  updatedLabel?: string;
  searchText?: string;
  body: React.ReactNode;
  steps?: Array<{ title: string; description: React.ReactNode }>;
}
export interface HelpAnswer {
  id: string;
  question: string;
  answer: React.ReactNode;
  topicId?: string;
}
export interface HelpServiceStatus {
  id: string;
  label: string;
  availabilityLabel: string;
  periods: Array<"up" | "degraded" | "down" | "unknown">;
}
export interface HelpCenterProps {
  topics: HelpTopic[];
  articles: HelpArticle[];
  answers: HelpAnswer[];
  query: string;
  onQueryChange: (value: string) => void;
  topicId?: string;
  onTopicChange: (id: string | undefined) => void;
  articleId?: string;
  onArticleChange: (id: string | undefined) => void;
  state?: CatalogState;
  support?: {
    description: React.ReactNode;
    actionLabel: string;
    onContact?: () => void;
  };
  services?: HelpServiceStatus[];
  onArticleVote?: (id: string, useful: boolean) => void;
  articleVote?: boolean;
  votePending?: boolean;
  className?: string;
}

/** Corbel help topics/article/FAQ/status anatomy; no invented uptime, health or support promises. */
export function HelpCenter({
  topics,
  articles,
  answers,
  query,
  onQueryChange,
  topicId,
  onTopicChange,
  articleId,
  onArticleChange,
  state = "ready",
  support,
  services = [],
  onArticleVote,
  articleVote,
  votePending,
  className,
}: HelpCenterProps) {
  if (state !== "ready")
    return (
      <section className={cn("tcrm-help-center", className)}>
        {state === "loading" ? (
          <LoadingState title="Carregando ajuda" variant="skeleton" />
        ) : (
          <EmptyState
            title={
              state === "blocked"
                ? "Ajuda bloqueada"
                : state === "empty"
                ? "Nenhum conteúdo disponível"
                : "Ajuda indisponível"
            }
          />
        )}
      </section>
    );
  const term = query.trim().toLocaleLowerCase();
  const visible = articles.filter(
    (article) =>
      (!topicId || article.topicId === topicId) &&
      `${article.title} ${article.summary} ${article.searchText ?? ""}`
        .toLocaleLowerCase()
        .includes(term)
  );
  const current = articles.find((article) => article.id === articleId);
  const faqs = answers.filter(
    (answer) =>
      (!topicId || !answer.topicId || answer.topicId === topicId) &&
      answer.question.toLocaleLowerCase().includes(term)
  );
  const sidebar = (
    <aside className="tcrm-help-center__sidebar">
      {support ? (
        <Card>
          <Icon name="message" />
          <h3>Ainda precisa de ajuda?</h3>
          <p>{support.description}</p>
          <Button
            leadingIcon="mail"
            variant="primary"
            disabled={!support.onContact}
            onClick={support.onContact}
          >
            {support.actionLabel}
          </Button>
        </Card>
      ) : null}
      {services.length ? (
        <Card>
          <h3>Estado dos serviços</h3>
          {services.map((service) => (
            <div className="tcrm-help-service" key={service.id}>
              <strong>{service.label}</strong>
              <small>{service.availabilityLabel}</small>
              <div
                aria-label={`${service.label}: ${service.availabilityLabel}`}
                className="tcrm-help-service__bars"
              >
                {service.periods.map((period, index) => (
                  <i
                    aria-label={`Período ${index + 1}: ${period}`}
                    data-state={period}
                    key={index}
                  />
                ))}
              </div>
            </div>
          ))}
        </Card>
      ) : null}
    </aside>
  );
  return (
    <section
      className={cn("tcrm-help-center", className)}
      aria-label="Central de ajuda"
    >
      {current ? (
        <>
          <Button
            className="tcrm-help-center__back"
            leadingIcon="arrowLeft"
            variant="ghost"
            onClick={() => onArticleChange(undefined)}
          >
            Voltar aos artigos
          </Button>
          <div className="tcrm-help-center__grid">
            <Card className="tcrm-help-article">
              <header>
                <small>
                  {topics.find((topic) => topic.id === current.topicId)?.title}{" "}
                  · {current.durationLabel}
                </small>
                <h2>{current.title}</h2>
                <p>{current.summary}</p>
                {current.updatedLabel ? (
                  <small>{current.updatedLabel}</small>
                ) : null}
              </header>
              <div className="tcrm-help-article__body">{current.body}</div>
              {current.steps?.length ? (
                <ol className="tcrm-help-article__steps">
                  {current.steps.map((step, index) => (
                    <li key={index}>
                      <span>{index + 1}</span>
                      <div>
                        <h3>{step.title}</h3>
                        <p>{step.description}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              ) : null}
              {onArticleVote ? (
                <footer>
                  <strong>Este artigo foi útil?</strong>
                  <Button
                    size="sm"
                    aria-pressed={articleVote === true}
                    disabled={votePending || articleVote !== undefined}
                    onClick={() => onArticleVote(current.id, true)}
                  >
                    Sim
                  </Button>
                  <Button
                    size="sm"
                    aria-pressed={articleVote === false}
                    disabled={votePending || articleVote !== undefined}
                    onClick={() => onArticleVote(current.id, false)}
                  >
                    Não
                  </Button>
                </footer>
              ) : null}
            </Card>
            {sidebar}
          </div>
        </>
      ) : (
        <>
          <header className="tcrm-help-center__hero">
            <h2>Como podemos ajudar?</h2>
            <p>Guias e respostas para acompanhar a operação da Taliya.</p>
            <SearchInput
              aria-label="Buscar na ajuda"
              placeholder="Busque um assunto ou uma dúvida"
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
            />
            <small role="status">
              {visible.length} artigo(s) e {faqs.length} resposta(s)
            </small>
          </header>
          <div className="tcrm-help-center__topics">
            {topics.map((topic) => (
              <PrimitiveButton
                className="tcrm-help-topic"
                aria-pressed={topicId === topic.id}
                key={topic.id}
                onClick={() =>
                  onTopicChange(topicId === topic.id ? undefined : topic.id)
                }
              >
                <span className="tcrm-help-topic__icon">
                  <Icon name={topic.icon} />
                </span>
                <span>
                  <strong>{topic.title}</strong>
                  <small>{topic.description}</small>
                </span>
                <small>
                  {
                    articles.filter((article) => article.topicId === topic.id)
                      .length
                  }{" "}
                  artigos
                </small>
              </PrimitiveButton>
            ))}
          </div>
          <div className="tcrm-help-center__grid">
            <div className="tcrm-help-center__main">
              <Card>
                <h3>{term ? "Resultados da busca" : "Artigos disponíveis"}</h3>
                <div className="tcrm-help-center__articles">
                  {visible.length ? (
                    visible.map((article) => (
                      <PrimitiveButton
                        className="tcrm-help-article-link"
                        key={article.id}
                        onClick={() => onArticleChange(article.id)}
                      >
                        <span className="tcrm-help-topic__icon">
                          <Icon
                            name={
                              topics.find(
                                (topic) => topic.id === article.topicId
                              )?.icon ?? "book"
                            }
                          />
                        </span>
                        <span>
                          <strong>{article.title}</strong>
                          <small>{article.summary}</small>
                        </span>
                        <small>{article.durationLabel}</small>
                        <Icon name="chevronRight" size="sm" />
                      </PrimitiveButton>
                    ))
                  ) : (
                    <EmptyState
                      title="Nenhum artigo encontrado"
                      description="Tente outro termo ou categoria."
                    />
                  )}
                </div>
              </Card>
              {faqs.length ? (
                <Card>
                  <h3>Perguntas frequentes</h3>
                  {faqs.map((answer) => (
                    <details className="tcrm-help-answer" key={answer.id}>
                      <summary>{answer.question}</summary>
                      <div>{answer.answer}</div>
                    </details>
                  ))}
                </Card>
              ) : null}
            </div>
            {sidebar}
          </div>
        </>
      )}
    </section>
  );
}
