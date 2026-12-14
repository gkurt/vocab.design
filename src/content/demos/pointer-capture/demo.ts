import { part } from '#src/kit/parts.ts';
import '#src/kit/segmented.ts';

/** The scene the slider is placed in, in px, so every stroke is the same stroke. */
const STAGE = { w: 424, h: 184 };
const TRACK = { x: 92, w: 240 };
const LANE_Y = 40;
const LANE_H = 50;
const START = 30;

const clamp = (value: number) => Math.min(100, Math.max(0, value));

const slider = (name: string, label: string, extra = '') => `
  <div class="sp-slider" data-part="${name}" ${extra} style="width: 100%; touch-action: none">
    <div class="sp-slider-track" data-part="${name}-track" style="--sp-from: 0%; --sp-to: ${START}%">
      <div class="sp-slider-fill"></div>
      <button
        class="sp-slider-thumb"
        data-part="${name}-thumb"
        type="button"
        role="slider"
        aria-label="${label}"
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow="${START}"
        style="--sp-at: ${START}%; touch-action: none; cursor: grab"
      ></button>
    </div>
  </div>
`;

type Mode = 'capture' | 'loose';

const VERDICT: Record<Mode, string> = {
  capture: 'The thumb claimed the pointer on the press, so the drag keeps setting the level however far it wanders.',
  loose: 'Nothing claimed the pointer, so the moment the drag leaves the control its moves go elsewhere and the thumb stops.',
};

const IDLE = '1 channel, live';

/**
 * Pointer capture specimen: a volume slider, a drag that wanders far off the control, and a
 * switch between a thumb that captures the pointer and one that does not. It used to draw a
 * capturing slider beside an uncaptured twin; now the exhibit's switch, drawn by the stage in
 * the strip, picks how the one slider is wired (SPEC §5.1). Switching puts the level back
 * where it started, so every stroke is the same stroke.
 *
 * The subject is the slider, since capture is a property of the control that claims the
 * pointer, and it is only the term when capturing, so identify refuses to pose the other
 * state and resets to the mount state.
 *
 * Capturing is the real thing: `setPointerCapture` is called on a trusted press, and the
 * moves are listened for on the thumb, which is where a captured pointer delivers them. A
 * synthesized pointer has no capture to take, so the call is guarded and the demonstration
 * does not depend on it: the player dispatches its moves at the thumb either way, which is
 * precisely what capture would have arranged. Uncaptured, the slider listens on itself and
 * drops any move whose coordinates have left its lane, because without capture those events
 * would have been delivered to whatever was under the pointer instead. The lane keeps its box
 * and the readouts hold their widths, so a wander moves the thumb and nothing else (SPEC §5).
 */
export function mount(root: HTMLElement): void {
  root.innerHTML = `
    <div class="sp-app">
      <sp-segmented data-stage-mode class="sp-segmented" data-part="mode" data-value="capture"
                    data-axis="Pointer capture" data-term="capture">
        <button class="sp-segment" type="button" data-part="mode-loose" value="loose">Without</button>
        <button class="sp-segment" type="button" data-part="mode-capture" value="capture">With</button>
      </sp-segmented>

      <div class="sp-frame sp-frame--wide" style="height: 282px">
        <div class="sp-topbar sp-context">
          <span class="sp-heading sp-grow">Monitor mix</span>
          <span class="sp-text" data-part="readout" style="width: 224px; text-align: right; white-space: nowrap">${IDLE}</span>
        </div>
        <div class="sp-body" style="display: flex; align-items: center; justify-content: center">
          <div style="position: relative; width: ${STAGE.w}px; height: ${STAGE.h}px">
            <div class="sp-stack sp-context" style="position: absolute; left: 0; top: ${LANE_Y + 8}px; width: 84px; gap: 2px">
              <span class="sp-label">Monitor</span>
              <span class="sp-label" data-part="value" style="color: var(--sp-ink); font-variant-numeric: tabular-nums">${START}%</span>
            </div>
            <div
              data-part="lane"
              style="position: absolute; left: ${TRACK.x}px; top: ${LANE_Y}px; width: ${TRACK.w}px; height: ${LANE_H}px; display: flex; align-items: center"
            >
              ${slider('slider', 'Monitor level', 'data-subject data-mode="capture" data-pose="[data-mode=capture]" data-level="mid" data-state="idle"')}
            </div>
            <span
              class="sp-context"
              data-part="away"
              style="position: absolute; left: ${STAGE.w - 32}px; top: ${STAGE.h - 24}px; width: 10px; height: 10px; border-radius: 50%; background: var(--sp-ink)"
            ></span>
          </div>
        </div>
      </div>

      <p class="sp-text sp-context" data-stage-verdict data-part="verdict" data-mode="capture"
         style="max-width: 452px; margin: 0">${VERDICT.capture}</p>
    </div>
  `;

  const slide = part(root, 'slider');
  const track = part(root, 'slider-track');
  const thumb = part(root, 'slider-thumb');
  const value = part(root, 'value');
  const lane = part(root, 'lane');
  const readout = part(root, 'readout');
  const verdict = part(root, 'verdict');

  const capturing = () => slide.dataset.mode === 'capture';

  const render = (to: number) => {
    const rounded = Math.round(to);
    track.style.setProperty('--sp-to', `${to}%`);
    thumb.style.setProperty('--sp-at', `${to}%`);
    thumb.setAttribute('aria-valuenow', String(rounded));
    value.textContent = `${rounded}%`;
    slide.dataset.level = rounded >= 99 ? 'full' : rounded <= 1 ? 'none' : 'mid';
    return rounded;
  };

  const valueAt = (clientX: number) => {
    const rect = track.getBoundingClientRect();
    if (rect.width === 0) return START;
    return clamp(((clientX - rect.left) / rect.width) * 100);
  };

  let holding = false;

  thumb.addEventListener('pointerdown', (event) => {
    holding = true;
    slide.dataset.state = 'dragging';
    if (!capturing()) {
      readout.textContent = 'Adjusting level';
      return;
    }
    // The real claim, for a real pointer. A synthesized one has no capture to take.
    if (event.isTrusted) thumb.setPointerCapture(event.pointerId);
    readout.textContent = 'The thumb has the pointer';
  });

  thumb.addEventListener('pointermove', (event) => {
    if (!holding) return;
    if (capturing()) {
      const at = render(valueAt(event.clientX));
      readout.textContent = `Still setting ${at}%`;
      return;
    }
    const box = lane.getBoundingClientRect();
    const inside = event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom;
    if (!inside) {
      // Uncaptured, this move would have been delivered to whatever the pointer is over.
      holding = false;
      slide.dataset.state = 'lost';
      readout.textContent = `Lost the pointer at ${value.textContent}`;
      return;
    }
    render(valueAt(event.clientX));
  });

  const release = () => {
    if (holding) slide.dataset.state = 'idle';
    holding = false;
  };

  thumb.addEventListener('pointerup', release);
  thumb.addEventListener('pointercancel', release);

  part(root, 'mode').addEventListener('change', (event) => {
    const mode = (event as CustomEvent<string>).detail as Mode;
    holding = false;
    slide.dataset.mode = mode;
    slide.dataset.state = 'idle';
    render(START);
    readout.textContent = IDLE;
    verdict.dataset.mode = mode;
    verdict.textContent = VERDICT[mode];
  });
}
