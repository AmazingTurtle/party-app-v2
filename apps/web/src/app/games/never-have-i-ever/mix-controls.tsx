'use client';

import {
  useRef,
  useState,
  type ChangeEvent,
  type CSSProperties,
  type MouseEvent,
} from 'react';
import {
  Cherry,
  Flame,
  SlidersHorizontal,
  Smile,
  X,
  type LucideIcon,
} from 'lucide-react';
import {
  categories,
  categoryLabels,
  hasEnabledCategory,
  presets,
  type Category,
  type MixWeights,
} from './categorized-pool';

/** Decorative icon per category; the text label always carries the meaning. */
export const categoryIcons: Readonly<Record<Category, LucideIcon>> = {
  lame: Smile,
  sixteen: Flame,
  naughty: Cherry,
};

type RangeFillStyle = CSSProperties & Record<'--nhie-fill', string>;

function getRangeFillStyle(weight: number): RangeFillStyle {
  return { '--nhie-fill': String(weight / 100) };
}

export interface MixControlsProps {
  mix: MixWeights;
  onApply: (weights: MixWeights) => void;
}

/**
 * "Mix anpassen" trigger plus a native modal dialog. Presets apply and close
 * at once; slider changes stay a draft until "Mix anwenden". Closing the
 * dialog any other way discards the draft, and reopening starts from the
 * applied mix.
 */
export function MixControls({ mix, onApply }: MixControlsProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState(mix);
  const hasSelection = hasEnabledCategory(draft);

  function applyAndClose(weights: MixWeights) {
    if (!hasEnabledCategory(weights)) {
      return;
    }

    onApply(weights);
    dialogRef.current?.close();
  }

  function handleOpen() {
    const dialog = dialogRef.current;

    if (dialog && !dialog.open) {
      setDraft(mix);
      dialog.showModal();
    }
  }

  function handleDismiss() {
    dialogRef.current?.close();
  }

  function handlePreset(event: MouseEvent<HTMLButtonElement>) {
    const preset = categories.find(
      (category) => category === event.currentTarget.value,
    );

    if (preset) {
      setDraft(presets[preset]);
      applyAndClose(presets[preset]);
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
    }
  }

  function handleApply() {
    applyAndClose(draft);
  }

  return (
    <>
      <button
        type="button"
        className="button button--secondary nhie-mix__trigger"
        aria-haspopup="dialog"
        onClick={handleOpen}
      >
        <SlidersHorizontal aria-hidden="true" />
        Mix anpassen
      </button>
      <dialog
        ref={dialogRef}
        className="nhie-mix"
        aria-labelledby="nhie-mix-title"
        closedby="any"
      >
        <div className="nhie-mix__sheet">
          <div className="nhie-mix__header">
            <span className="nhie-mix__header-icon" aria-hidden="true">
              <SlidersHorizontal />
            </span>
            <h2 id="nhie-mix-title" className="nhie-mix__title">
              Mix anpassen
            </h2>
            <button
              type="button"
              className="nhie-mix__close"
              aria-label="Schließen"
              onClick={handleDismiss}
            >
              <X aria-hidden="true" />
            </button>
          </div>
          <div
            className="nhie-segmented"
            role="group"
            aria-label="Voreinstellungen"
          >
            {categories.map((preset) => {
              const PresetIcon = categoryIcons[preset];

              return (
                <button
                  key={preset}
                  type="button"
                  value={preset}
                  aria-pressed={categories.every(
                    (category) => mix[category] === presets[preset][category],
                  )}
                  className="nhie-segment"
                  data-category={preset}
                  onClick={handlePreset}
                >
                  <span className="nhie-segment__check" aria-hidden="true" />
                  <PresetIcon aria-hidden="true" />
                  {categoryLabels[preset]}
                </button>
              );
            })}
          </div>
          <fieldset className="nhie-weights">
            <legend className="nhie-weights__legend">Gewichte</legend>
            <p className="nhie-weights__hint" id="mix-hint">
              Höher heißt häufiger. 0 schließt eine Kategorie aus. Leere Stapel
              warten, bis die anderen aktiven Stapel durch sind.
            </p>
            {categories.map((category) => {
              const WeightIcon = categoryIcons[category];

              return (
                <label
                  key={category}
                  className="nhie-weight"
                  data-category={category}
                >
                  <span className="nhie-weight__name">
                    <WeightIcon aria-hidden="true" />
                    {categoryLabels[category]}
                  </span>
                  <span className="nhie-weight__value" aria-hidden="true">
                    {draft[category]}
                  </span>
                  <input
                    className="nhie-weight__range"
                    style={getRangeFillStyle(draft[category])}
                    aria-describedby="mix-hint"
                    type="range"
                    min={0}
                    max={100}
                    name={category}
                    value={draft[category]}
                    onChange={handleWeightChange}
                  />
                </label>
              );
            })}
          </fieldset>
          {!hasSelection && (
            <p className="nhie-mix__warning" role="status">
              Wähle mindestens eine Kategorie.
            </p>
          )}
          <button
            type="button"
            className="button button--block"
            disabled={!hasSelection}
            onClick={handleApply}
          >
            Mix anwenden
          </button>
        </div>
      </dialog>
    </>
  );
}
