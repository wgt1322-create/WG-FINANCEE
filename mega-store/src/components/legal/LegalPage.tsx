import type { ReactNode } from 'react';
import { Seo } from '@/components/common/Seo';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';

export function LegalPage({
  title, updatedAt, canonical, children,
}: { title: string; updatedAt: string; canonical: string; children: ReactNode }) {
  return (
    <>
      <Seo title={title} description={`${title} da Mega Store.`} canonical={canonical} />
      <div className="mx-auto max-w-3xl px-4 py-6">
        <Breadcrumbs items={[{ label: title }]} />
        <h1 className="mt-2 text-xl font-extrabold">{title}</h1>
        <p className="mt-1 text-[12px] text-dim">Última atualização: {updatedAt}</p>
        <div className="surface prose-invert mt-5 space-y-4 p-5 text-[13px] leading-relaxed text-mute text-pretty [&_h2]:mt-5 [&_h2]:text-[14px] [&_h2]:font-bold [&_h2]:text-fg [&_h2]:first:mt-0 [&_li]:ml-4 [&_li]:list-disc [&_p]:mb-2">
          {children}
        </div>
      </div>
    </>
  );
}
