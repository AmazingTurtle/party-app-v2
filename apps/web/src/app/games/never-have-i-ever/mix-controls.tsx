'use client';

import { useState, type ChangeEvent, type MouseEvent } from 'react';
import {
  categories,
  categoryLabels,
  hasEnabledCategory,
  presets,
  type MixWeights,
} from './categorized-pool';

export interface MixControlsProps {
  mix: MixWeights;
  onApply: (weights: MixWeights) => void;
}

export function MixControls({ mix, onApply }: MixControlsProps) {
  const [draft, setDraft] = useState(mix);
  const [adultConsent, setAdultConsent] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const hasSelection = hasEnabledCategory(draft);

  function apply(weights: MixWeights) {
    if (!hasEnabledCategory(weights)) {
      return;
    }

    if (weights.naughty > 0 && !adultConsent) {
      setConfirming(true);
      return;
    }

    setConfirming(false);
    onApply(weights);
  }

  function handlePreset(event: MouseEvent<HTMLButtonElement>) {
    const preset = categories.find(
      (category) => category === event.currentTarget.value,
    );

    if (preset) {
      setDraft(presets[preset]);
      apply(presets[preset]);
    }
  }

  function handleWeightChange(event: ChangeEvent<HTMLInputElement>) {
    const { name, valueAsNumber } = event.currentTarget;
    const category = categories.find((key) => key === name);

    if (
      category &&
      Number.isInteger(valueAsNumber) &&
      valueAsNumber >= 0 &&
      valueAsNumber <= 100
    ) {
      setDraft((current) => ({ ...current, [category]: valueAsNumber }));
      setConfirming(false);
    }
  }

  function handleApply() {
    apply(draft);
  }

  function handleConfirm() {
    setAdultConsent(true);
    setConfirming(false);
    onApply(draft);
  }

  function handleCancel() {
    setDraft(mix);
    setConfirming(false);
  }

  return (
    <details className="rounded-xl border border-(--border) bg-(--surface-muted)">
      <summary className="cursor-pointer rounded-xl px-4 py-3 font-semibold">
        Mix anpassen
      </summary>
      <div className="space-y-4 border-t border-(--border) p-4">
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Voreinstellungen"
        >
          {categories.map((preset) => (
            <button
              key={preset}
              type="button"
              value={preset}
              aria-pressed={categories.every(
                (category) => mix[category] === presets[preset][category],
              )}
              className="min-h-11 rounded-lg border border-(--border) px-3 text-sm font-medium aria-pressed:border-(--game-accent) aria-pressed:bg-(--surface)"
              onClick={handlePreset}
            >
              {categoryLabels[preset]}
            </button>
          ))}
        </div>
        <fieldset className="space-y-2">
          <legend className="font-semibold">Gewichte</legend>
          <p className="text-sm text-(--text-muted)" id="mix-hint">
            Höher heißt häufiger. 0 schließt eine Kategorie aus. Leere Stapel
            warten, bis die anderen aktiven Stapel durch sind.
          </p>
          {categories.map((category) => (
            <label
              key={category}
              className="grid grid-cols-[1fr_auto] items-center gap-x-3 text-sm font-medium"
            >
              <span>{categoryLabels[category]}</span>
              <span className="tabular-nums" aria-hidden="true">
                {draft[category]}
              </span>
              <input
                className="col-span-2 h-8 w-full accent-(--game-accent)"
                aria-describedby="mix-hint"
                type="range"
                min={0}
                max={100}
                name={category}
                value={draft[category]}
                onChange={handleWeightChange}
              />
            </label>
          ))}
        </fieldset>
        {!hasSelection && <p role="status">Wähle mindestens eine Kategorie.</p>}
        {confirming ? (
          <div className="space-y-2" role="group" aria-label="18+ bestätigen">
            <p role="status">
              Sind alle in der Runde mindestens 18 und wollen diese Karten
              sehen?
            </p>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="button" onClick={handleConfirm}>
                18+ bestätigen und anwenden
              </button>
              <button
                type="button"
                className="button button--secondary"
                onClick={handleCancel}
              >
                Abbrechen
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            className="button button--secondary"
            disabled={!hasSelection}
            onClick={handleApply}
          >
            Mix anwenden
          </button>
        )}
      </div>
    </details>
  );
}
