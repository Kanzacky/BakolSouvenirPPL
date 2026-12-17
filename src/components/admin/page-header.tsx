import type { ReactNode } from "react";

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-end">
      <div>
        {eyebrow ? (
          <p className="mb-2 flex items-center gap-2.5 text-sm font-semibold tracking-[0.15em] text-primary uppercase">
            <span aria-hidden="true" className="h-px w-5 bg-leaf" />
            {eyebrow}
          </p>
        ) : null}
        <h1 className="font-serif text-4xl leading-none font-normal tracking-tight text-foreground sm:text-5xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>
      ) : null}
    </div>
  );
}
