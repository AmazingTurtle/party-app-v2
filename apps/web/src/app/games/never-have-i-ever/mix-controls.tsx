'use client';

import {
  useState,
  type ChangeEvent,
  type CSSProperties,
  type MouseEvent,
} from 'react';
import {
  Cherry,
  ChevronDown,
  Flame,
  ShieldAlert,
  SlidersHorizontal,
  Smile,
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
    <details className="glass-panel nhie-mix">
      <summary className="nhie-mix__summary">
        <span className="nhie-mix__summary-icon" aria-hidden="true">
          <SlidersHorizontal />
        </span>
        Mix anpassen
        <ChevronDown className="nhie-mix__chevron" aria-hidden="true" />
      </summary>
      <div className="nhie-mix__body">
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
        {confirming ? (
          <div
            className="nhie-consent"
            data-category="naughty"
            role="group"
            aria-label="18+ bestätigen"
          >
            <div className="nhie-consent__message">
              <span className="nhie-consent__icon" aria-hidden="true">
                <ShieldAlert />
              </span>
              <p role="status">
                Sind alle in der Runde mindestens 18 und wollen diese Karten
                sehen?
              </p>
            </div>
            <div className="nhie-consent__actions">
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
            className="button button--secondary button--block"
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
