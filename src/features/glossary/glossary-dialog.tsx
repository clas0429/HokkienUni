"use client";

import { useEffect, useState } from "react";
import type { GlossaryTerm } from "@/domain/story-content";
import { AudioControls } from "@/features/audio/audio-controls";

const categoryLabels: Record<GlossaryTerm["category"], string> = {
  idiom: "俗語",
  proverb: "諺語",
  allusion: "典故",
};

export function GlossaryTrigger({ terms, onClick }: { terms: GlossaryTerm[]; onClick: () => void }) {
  if (terms.length === 0) return null;
  return <button className="glossary-trigger" type="button" onClick={onClick}>看更多</button>;
}

type GlossaryDialogProps = {
  terms: GlossaryTerm[];
  onClose: () => void;
};

export function GlossaryDialog({ terms, onClose }: GlossaryDialogProps) {
  const [selectedId, setSelectedId] = useState(terms.length === 1 ? terms[0].id : null);
  const selectedTerm = terms.find((term) => term.id === selectedId);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div className="pause-backdrop glossary-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="glossary-dialog" role="dialog" aria-modal="true" aria-labelledby="glossary-title">
        <button className="dialog-close" type="button" aria-label="關閉詞語說明" onClick={onClose}>關閉</button>
        {selectedTerm ? (
          <>
            <p className="eyebrow">{categoryLabels[selectedTerm.category]}</p>
            <h2 id="glossary-title">{selectedTerm.term}</h2>
            <dl className="glossary-definitions">
              <dt>字面意思</dt><dd>{selectedTerm.literalMeaning}</dd>
              <dt>實際意思</dt><dd>{selectedTerm.actualMeaning}</dd>
              <dt>使用情境與語氣</dt><dd>{selectedTerm.usage}</dd>
              {selectedTerm.source && <><dt>典故來源</dt><dd>{selectedTerm.source}</dd></>}
            </dl>
            <div className="glossary-example">
              <h3>例句</h3>
              <p className="hokkien-line">{selectedTerm.example.hokkienText}</p>
              <p className="mandarin-line">{selectedTerm.example.mandarinMeaning}</p>
              <AudioControls audioUrl={selectedTerm.example.audioUrl} />
            </div>
          </>
        ) : (
          <>
            <h2 id="glossary-title">選擇詞語</h2>
            <ul className="glossary-term-list">
              {terms.map((term) => (
                <li key={term.id}>
                  <button type="button" onClick={() => setSelectedId(term.id)}>
                    {term.term} <span>{categoryLabels[term.category]}</span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </div>
  );
}
