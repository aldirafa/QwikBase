'use client';

import { ExternalLink, Play } from 'lucide-react';
import { useState } from 'react';
import Markdown from 'react-markdown';
import rehypeKatex from 'rehype-katex';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import { expandMath } from '@/lib/format';
import { imageSource, linkSource, safeUrl, youtubeId } from '@/lib/media';
import { t } from '@/lib/teks';
import type { Block } from '@/lib/types';

export function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <div className="space-y-8">
      {blocks.map((block) => (
        <BlockView key={block.id} block={block} />
      ))}
    </div>
  );
}

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case 'teks':
      return (
        <div className="prosa">
          <Markdown
            remarkPlugins={[remarkGfm, remarkMath]}
            rehypePlugins={[rehypeKatex]}
            components={{
              // Judul halaman sudah memakai h1.
              h1: 'h2',
              table: ({ node: _, ...props }) => (
                <div className="overflow-x-auto">
                  <table {...props} />
                </div>
              ),
            }}
          >
            {expandMath(block.markdown)}
          </Markdown>
        </div>
      );
    case 'gambar':
      // key: status gagal harus diulang saat alamat gambar berubah.
      return <Picture key={block.src} block={block} />;
    case 'youtube':
      return <Video key={block.url} block={block} />;
    case 'tautan':
      return <Resource block={block} />;
  }
}

export function Picture({ block }: { block: Extract<Block, { type: 'gambar' }> }) {
  const [failed, setFailed] = useState(false);
  const source = imageSource(block.src);
  if (source.kind === 'invalid') return null;
  const original = source.original;
  return (
    <figure>
      {source.kind === 'iframe' ? (
        <iframe
          src={source.src}
          title={block.alt}
          loading="lazy"
          className="aspect-video w-full rounded-md border border-garis"
        />
      ) : source.kind === 'link' || failed ? (
        <div className="rounded-md bg-kertas p-5">
          <p className="font-semibold">{block.alt}</p>
          {failed && <p className="mt-1 text-pudar">{t.material.imageFailed}</p>}
          {original && (
            <a className="link mt-2 inline-block" href={original} target="_blank" rel="noreferrer">
              {t.material.openImage}
            </a>
          )}
        </div>
      ) : (
        <img
          src={source.src}
          alt={block.alt}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="max-h-[36rem] w-full rounded-md border border-garis object-contain"
        />
      )}
      {block.caption && <figcaption className="mt-2 text-pudar">{block.caption}</figcaption>}
    </figure>
  );
}

function Video({ block }: { block: Extract<Block, { type: 'youtube' }> }) {
  const [playing, setPlaying] = useState(false);
  const id = youtubeId(block.url);
  if (!id) return null;
  const title = block.title || t.block.youtube;
  return (
    <figure>
      <div className="on-dark relative aspect-video overflow-hidden rounded-md bg-tinta">
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`}
            title={title}
            allow="autoplay; encrypted-media; picture-in-picture"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
            className="size-full"
          />
        ) : (
          // Pemutar baru dimuat setelah diklik supaya hemat kuota.
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={t.material.play(title)}
            className="group size-full focus-visible:-outline-offset-4"
          >
            <img
              src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
              alt=""
              loading="lazy"
              className="size-full object-cover opacity-80 group-hover:opacity-100"
            />
            <span className="absolute inset-0 m-auto flex size-16 items-center justify-center rounded-full bg-stabilo text-tinta transition-transform duration-200 ease-geser group-hover:scale-115 group-active:scale-95">
              <Play aria-hidden fill="currentColor" size={28} />
            </span>
          </button>
        )}
      </div>
      <figcaption className="mt-2 text-pudar">{title}</figcaption>
    </figure>
  );
}

function Resource({ block }: { block: Extract<Block, { type: 'tautan' }> }) {
  const href = safeUrl(block.url);
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="group flex items-start gap-4 rounded-md border-2 border-pulpen p-5 transition-colors hover:bg-kertas"
    >
      <span className="min-w-0 flex-1">
        <span className="block font-display text-lg font-bold text-pulpen">{block.title}</span>
        {block.description && <span className="mt-1 block">{block.description}</span>}
        <span className="mt-1 block text-sm text-pudar">{linkSource(block.url)}</span>
      </span>
      <ExternalLink
        aria-hidden
        className="mt-1 shrink-0 text-pulpen transition-transform duration-200 ease-geser group-hover:translate-x-1 group-hover:-translate-y-1"
        size={20}
      />
      <span className="sr-only">{t.material.openTab}</span>
    </a>
  );
}
