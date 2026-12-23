'use client';

import {
  ArrowDown,
  ArrowUp,
  Bold,
  Heading2,
  Image as ImageIcon,
  Italic,
  Link2,
  List,
  Play,
  Sigma,
  Trash2,
  Type,
  Upload,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { newId } from '@/lib/id';
import { driveFileId, imageSource } from '@/lib/media';
import { LIVE } from '@/lib/mode';
import { useListMotion } from '@/lib/motion';
import { resizeImage } from '@/lib/resize';
import { blockProblem } from '@/lib/rules';
import { t } from '@/lib/teks';
import type { Block, BlockType } from '@/lib/types';
import { uploadImage } from '@/server/actions';
import { Picture } from './blocks';
import { toast } from './toast';
import { Field } from './ui';

const TYPES = [
  ['teks', Type],
  ['gambar', ImageIcon],
  ['youtube', Play],
  ['tautan', Link2],
] as const satisfies [BlockType, unknown][];

export function newBlock(type: BlockType): Block {
  const id = newId();
  switch (type) {
    case 'teks':
      return { id, type, markdown: '' };
    case 'gambar':
      return { id, type, src: '', alt: '', caption: '' };
    case 'youtube':
      return { id, type, url: '', title: '' };
    case 'tautan':
      return { id, type, url: '', title: '', description: '' };
  }
}

interface Props {
  blocks: Block[];
  showProblems: boolean;
  onChange: (update: (blocks: Block[]) => Block[]) => void;
}

export function BlockEditor({ blocks, showProblems, onChange }: Props) {
  const replace = (next: Block) =>
    onChange((list) => list.map((b) => (b.id === next.id ? next : b)));
  const move = (index: number, by: number) =>
    onChange((list) => {
      const next = [...list];
      const [item] = next.splice(index, 1);
      if (item) next.splice(index + by, 0, item);
      return next;
    });

  const list = useListMotion<HTMLDivElement>(blocks.map((b) => b.id));

  return (
    <div ref={list} className="relative space-y-5">
      {blocks.map((block, index) => {
        const problem = showProblems ? blockProblem(block) : null;
        const position = `${t.block[block.type]} ${index + 1}`;
        return (
          <section
            key={block.id}
            data-flip={block.id}
            data-problem={problem ?? undefined}
            aria-label={position}
            className={`rounded-lg border-2 bg-white transition-colors ${problem ? 'border-galat' : 'border-garis'}`}
          >
            <div className="flex items-center border-b border-garis pl-4">
              <h3 className="mr-auto font-bold">{t.block[block.type]}</h3>
              <button
                type="button"
                className="btn-icon"
                aria-label={`${t.editor.up}: ${position}`}
                disabled={index === 0}
                onClick={() => move(index, -1)}
              >
                <ArrowUp aria-hidden size={20} />
              </button>
              <button
                type="button"
                className="btn-icon"
                aria-label={`${t.editor.down}: ${position}`}
                disabled={index === blocks.length - 1}
                onClick={() => move(index, 1)}
              >
                <ArrowDown aria-hidden size={20} />
              </button>
              <button
                type="button"
                className="btn-icon text-galat"
                aria-label={`${t.editor.removeBlock}: ${position}`}
                onClick={() => onChange((list) => list.filter((b) => b.id !== block.id))}
              >
                <Trash2 aria-hidden size={20} />
              </button>
            </div>
            <div className="space-y-4 p-4">
              <BlockFields block={block} onChange={replace} />
              {problem && (
                <p className="font-semibold text-galat">{t.editor.blockProblem[problem]}</p>
              )}
            </div>
          </section>
        );
      })}
      <div className="flex flex-wrap items-center gap-3">
        <span className="font-semibold">{t.editor.add}</span>
        {TYPES.map(([type, Icon]) => (
          <button
            key={type}
            type="button"
            className="btn btn-plain"
            onClick={() => onChange((list) => [...list, newBlock(type)])}
          >
            <Icon aria-hidden size={18} />
            {t.block[type]}
          </button>
        ))}
      </div>
    </div>
  );
}

function BlockFields({ block, onChange }: { block: Block; onChange: (block: Block) => void }) {
  switch (block.type) {
    case 'teks':
      return (
        <TextFields
          value={block.markdown}
          onChange={(markdown) => onChange({ ...block, markdown })}
        />
      );
    case 'gambar':
      return <ImageFields block={block} onChange={onChange} />;
    case 'youtube':
      return (
        <>
          <Input
            label={t.editor.videoUrl}
            type="url"
            value={block.url}
            onChange={(url) => onChange({ ...block, url })}
          />
          <Input
            label={t.editor.videoTitle}
            value={block.title}
            onChange={(title) => onChange({ ...block, title })}
          />
        </>
      );
    case 'tautan':
      return (
        <>
          <Input
            label={t.editor.linkUrl}
            help={t.editor.linkHelp}
            type="url"
            value={block.url}
            onChange={(url) => onChange({ ...block, url })}
          />
          <Input
            label={t.editor.linkTitle}
            value={block.title}
            onChange={(title) => onChange({ ...block, title })}
          />
          <Input
            label={t.editor.linkDescription}
            value={block.description}
            onChange={(description) => onChange({ ...block, description })}
          />
        </>
      );
  }
}

function Input({
  label,
  help,
  type = 'text',
  value,
  onChange,
}: {
  label: string;
  help?: string;
  type?: 'text' | 'url';
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <Field label={label} help={help}>
      {(props) => (
        <input
          {...props}
          type={type}
          className="input"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </Field>
  );
}

const FORMATS = [
  [t.editor.bold, Bold, '**', '**'],
  [t.editor.italic, Italic, '*', '*'],
  [t.editor.heading, Heading2, '\n## ', '\n'],
  [t.editor.list, List, '\n- ', '\n'],
  [t.editor.formula, Sigma, '$', '$'],
] as const;

function TextFields({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const format = (before: string, after: string) => {
    const area = ref.current;
    if (!area) return;
    const { selectionStart: start, selectionEnd: end } = area;
    const selected = value.slice(start, end) || t.editor.sample;
    // Di awal teks tidak perlu baris baru.
    const prefix = start === 0 ? before.trimStart() : before;
    onChange(value.slice(0, start) + prefix + selected + after + value.slice(end));
    requestAnimationFrame(() => {
      area.focus();
      area.setSelectionRange(start + prefix.length, start + prefix.length + selected.length);
    });
  };
  return (
    <div>
      <div className="-mt-2 mb-1 flex">
        {FORMATS.map(([label, Icon, before, after]) => (
          <button
            key={label}
            type="button"
            className="btn-icon"
            title={label}
            aria-label={label}
            onClick={() => format(before, after)}
          >
            <Icon aria-hidden size={18} />
          </button>
        ))}
      </div>
      <textarea
        ref={ref}
        aria-label={t.editor.text}
        className="input text-lg leading-relaxed"
        rows={Math.min(18, Math.max(6, value.split('\n').length + 2))}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

/** Mengembalikan alamat gambar di server, atau null kalau gagal. */
async function sendImage(dataUrl: string): Promise<string | null> {
  const form = new FormData();
  form.set('gambar', await (await fetch(dataUrl)).blob());
  try {
    return await uploadImage(form);
  } catch {
    return null;
  }
}

function ImageFields({
  block,
  onChange,
}: {
  block: Extract<Block, { type: 'gambar' }>;
  onChange: (block: Block) => void;
}) {
  const file = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const uploaded = /^(data:|\/gambar\/)/.test(block.src);
  const source = imageSource(block.src);
  // Teks lain bisa diedit selama gambar diproses, jadi pakai isi blok yang terbaru.
  const latest = useRef(block);
  useEffect(() => {
    latest.current = block;
  }, [block]);
  const upload = async (picked: File | undefined) => {
    if (!picked) return;
    setBusy(true);
    try {
      const resized = await resizeImage(picked);
      const src = LIVE ? await sendImage(resized) : resized;
      if (src) onChange({ ...latest.current, src });
      else toast(t.editor.imageRejected);
    } catch {
      toast(t.editor.imageFailed);
    }
    setBusy(false);
  };
  return (
    <>
      <input
        ref={file}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        className="hidden"
        aria-label={t.editor.imageUpload}
        onChange={(e) => {
          upload(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
      {uploaded ? (
        <div className="flex flex-wrap items-center gap-4">
          <img src={block.src} alt="" className="h-24 rounded-sm border border-garis" />
          <p>{t.editor.imageUploaded}</p>
          <button
            type="button"
            className="btn btn-plain"
            onClick={() => onChange({ ...block, src: '' })}
          >
            {t.editor.imageReplace}
          </button>
        </div>
      ) : (
        <>
          <button
            type="button"
            className="btn btn-plain"
            disabled={busy}
            onClick={() => file.current?.click()}
          >
            <Upload aria-hidden size={18} />
            {busy ? t.editor.imageUploading : t.editor.imageUpload}
          </button>
          <Input
            label={t.editor.imageUrl}
            help={t.editor.imageHelp}
            value={block.src}
            onChange={(src) => onChange({ ...block, src })}
          />
          {source.kind === 'link' && (
            <p role="status" className="rounded-md bg-stabilo px-4 py-3 font-semibold">
              {t.editor.imageLinkOnly}
            </p>
          )}
          {/* Langsung terlihat kalau berkasnya lupa dibagikan. */}
          {(source.kind === 'iframe' || driveFileId(block.src)) && (
            <Picture key={block.src} block={{ ...block, caption: '' }} />
          )}
        </>
      )}
      <Input
        label={t.editor.alt}
        help={t.editor.altHelp}
        value={block.alt}
        onChange={(alt) => onChange({ ...block, alt })}
      />
      <Input
        label={t.editor.caption}
        value={block.caption}
        onChange={(caption) => onChange({ ...block, caption })}
      />
    </>
  );
}
