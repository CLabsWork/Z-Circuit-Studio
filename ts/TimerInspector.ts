/*
    Z-Circuit Studio - Interactive NE555 Inspector

    Created by CLabsWork.
    2026-12-20: Added interactive NE555 visualization,
    live voltage display and oscilloscope.

    SPDX-License-Identifier: GPL-2.0-or-later
*/

import { TimerElm } from "./TimerElm";

type TimerState = ReturnType<TimerElm["getTeachingState"]>;

export function openTimerInspector(timers: TimerElm[]): void {
    if (timers.length === 0) {
        alert("Platziere zuerst einen 555-Timer.");
        return;
    }

    const dialog = document.createElement('dialog');
    dialog.className = 'z-timer-inspector z-inspector-pro';

    // Erzeugt eine interaktive Leitung.
    const wire = (net: string, path: string): string => `
        <g class="z-net" data-net="${net}" tabindex="0">
            <path class="z-trace" d="${path}"/>
            <path class="z-hit" d="${path}"/>
        </g>
    `;

    // Digitale Signalwege ohne erfundene Analogspannungen.
    const signal = (name: string, path: string): string => `
        <g class="z-net z-signal" data-signal="${name}" tabindex="0">
            <path class="z-trace" d="${path}"/>
            <path class="z-hit" d="${path}"/>
        </g>
    `;

    const pin = (number: number, x: number, y: number): string => `
        <g class="z-pin-number">
            <rect x="${x - 10}" y="${y - 12}"
                  width="20" height="19" rx="4"/>
            <text x="${x}" y="${y + 2}">${number}</text>
        </g>
    `;

    dialog.innerHTML = `
        <header class="z-inspector-header">
            <div>
                <h2>NE555 – Innenleben</h2>
                <span class="z-inspector-subtitle">
                    Interaktives Funktionsschaltbild
                </span>
            </div>

            <button type="button" class="z-close"
                    aria-label="Innenansicht schließen">✕</button>
        </header>

        <div class="z-inspector-controls">
            <label>
                Timer
                <select class="z-timer-select"></select>
            </label>

            <span class="z-live-indicator">● Live</span>
        </div>

        <div class="z-diagram-container">
            <svg class="z-pro-diagram"
                 viewBox="0 0 860 470"
                 xmlns="http://www.w3.org/2000/svg">

                <!-- Versorgung und Spannungsteiler -->
                ${wire('supply', 'M82 32 V58')}
                ${wire('control', 'M82 102 V158')}
                ${wire('reference', 'M82 202 V258')}
                ${wire('ground', 'M82 302 V420')}

                <!-- Referenz zum oberen Komparator -->
                ${wire('control', 'M82 130 H300 V135 H350')}

                <!-- Referenz zum unteren Komparator -->
                ${wire('reference', 'M82 230 H310 V235 H350')}

                <!-- Externe Komparatoreingänge -->
                ${wire('threshold', 'M320 95 H350')}
                ${wire('trigger', 'M320 275 H350')}

                <!-- Komparatoren zum Speicher -->
                ${signal('threshold', 'M460 115 H510 V115 H550')}
                ${signal('trigger', 'M460 255 H510 V205 H550')}

                <!-- Reset-Eingang -->
                ${wire('reset', 'M550 320 H600 V240')}

                <!-- Speicher zum Ausgang -->
                ${signal('output', 'M655 115 H770')}

                <!-- Invertierter Speicherzustand -->
                ${signal('discharge', 'M655 205 H700 V320 H745')}

                <!-- Entladepfad -->
                ${wire('dischargePin', 'M800 240 V275 L765 310')}
                ${wire('ground', 'M765 330 L800 365 V420')}

                <!-- Widerstände -->
                <g class="z-component">
                    <rect x="70" y="58" width="24" height="44"/>
                    <rect x="70" y="158" width="24" height="44"/>
                    <rect x="70" y="258" width="24" height="44"/>
                </g>

                <!-- Verbindungspunkte -->
                <g class="z-junction">
                    <circle cx="82" cy="130" r="4"/>
                    <circle cx="82" cy="230" r="4"/>
                </g>

                <!-- Threshold-Komparator -->
                <g class="z-stage" data-stage="threshold">
                    <path d="M350 75 L460 115 L350 155 Z"/>
                    <text x="390" y="119">CMP</text>
                    <text x="358" y="99">+</text>
                    <text x="358" y="139">−</text>
                </g>

                <!-- Trigger-Komparator -->
                <g class="z-stage" data-stage="trigger">
                    <path d="M350 215 L460 255 L350 295 Z"/>
                    <text x="390" y="259">CMP</text>
                    <text x="358" y="239">+</text>
                    <text x="358" y="279">−</text>
                </g>

                <!-- RS-Speicher -->
                <g class="z-stage" data-stage="memory">
                    <rect x="550" y="80" width="105"
                          height="160" rx="9"/>
                    <text x="602" y="132">RS</text>
                    <text x="602" y="151">Speicher</text>
                    <text x="563" y="119">R</text>
                    <text x="563" y="209">S</text>
                    <text x="642" y="119">Q</text>
                    <text x="642" y="209">Q̅</text>
                    <text x="602" y="231">RST</text>
                </g>

                <!-- Entladetransistor, vereinfacht -->
                <g class="z-stage" data-stage="discharge">
                    <path d="M745 320 H765
                             M765 300 V340
                             M765 310 L800 275
                             M765 330 L800 365"/>
                    <circle cx="765" cy="320" r="31"
                            fill="none"/>
                    <text x="765" y="390">NPN</text>
                </g>

                <!-- Beschriftungen -->
                <g class="z-labels">
                    <text x="82" y="20">VCC</text>
                    <text x="82" y="445">GND</text>

                    <text x="35" y="84">5k*</text>
                    <text x="35" y="184">5k*</text>
                    <text x="35" y="284">5k*</text>

                    <text x="180" y="116">CONTROL</text>
                    <text x="180" y="150" data-voltage="control"/>
                    <text x="180" y="216">Referenz</text>
                    <text x="180" y="250" data-voltage="reference"/>

                    <text x="290" y="83">THRES</text>
                    <text x="285" y="110" data-voltage="threshold"/>

                    <text x="280" y="267">TRIG</text>
                    <text x="280" y="295" data-voltage="trigger"/>

                    <text x="550" y="345">RESET</text>

                    <text x="735" y="101">OUT</text>
                    <text x="735" y="138" data-voltage="output"/>

                    <text x="800" y="225">DIS</text>
                    <text x="800" y="257" data-voltage="dischargePin"/>
                </g>

                <!-- Optional sichtbare Pinnummern -->
                ${pin(8, 110, 31)}
                ${pin(1, 110, 420)}
                ${pin(5, 245, 130)}
                ${pin(6, 320, 95)}
                ${pin(2, 320, 275)}
                ${pin(4, 525, 320)}
                ${pin(3, 780, 115)}
                ${pin(7, 825, 240)}

            </svg>
        </div>

        <div class="z-inspector-status">
            <div>
                <span>Trigger</span>
                <strong data-status="trigger"></strong>
            </div>

            <div>
                <span>Threshold</span>
                <strong data-status="threshold"></strong>
            </div>

            <div>
                <span>Ausgang</span>
                <strong data-status="output"></strong>
            </div>

            <div>
                <span>Entladung</span>
                <strong data-status="discharge"></strong>
            </div>
        </div>

        <div class="z-hover-info" hidden>
            <strong class="z-hover-name"></strong>
            <span class="z-hover-value"></span>
        </div>
        <section class="z-wave-panel">
            <h3>Oszilloskop</h3>

            <div class="z-wave-legend">
                <span style="color:#60a5fa">● Kondensator</span>
                <span style="color:#4ade80">● Ausgang</span>
                <span style="color:#fbbf24">● Obere Schwelle</span>
                <span style="color:#c084fc">● Untere Schwelle</span>
            </div>

            <canvas class="z-wave-canvas"
                    width="800" height="220"></canvas>

            <small>Simulationszeit · letzte 5 Sekunden</small>
        </section>
        <footer>
            Maus über eine Leitung bewegen.
            * Vereinfachter interner Spannungsteiler.
        </footer>
    `;

    const select = dialog.querySelector<HTMLSelectElement>(
        '.z-timer-select'
    )!;

    timers.forEach((_, index) => {
        select.add(new Option(
            `NE555 #${index + 1}`,
            String(index)
        ));
    });

    const tooltip = dialog.querySelector<HTMLElement>(
        '.z-hover-info'
    )!;

    const tooltipName = dialog.querySelector<HTMLElement>(
        '.z-hover-name'
    )!;

    const tooltipValue = dialog.querySelector<HTMLElement>(
        '.z-hover-value'
    )!;

    let state: TimerState | null = null;
    let hovered: SVGElement | null = null;
    let frame = 0;
    let lastUpdate = 0;

    const volts = (value: number): string =>
        Number.isFinite(value)
            ? value.toFixed(2) + ' V'
            : '—';

    const netNames: Record<string, string> = {
        supply: 'Versorgung · VCC',
        ground: 'Masse · GND',
        control: 'CONTROL',
        reference: 'Trigger-Referenz',
        trigger: 'Trigger-Eingang',
        threshold: 'Threshold-Eingang',
        output: 'Ausgang',
        dischargePin: 'Entladeanschluss'
    };

    const getNetValues = (s: TimerState): Record<string, number> => ({
        supply: s.supply,
        ground: 0,
        control: s.control,
        reference: s.triggerReference,
        trigger: s.trigger,
        threshold: s.threshold,
        output: s.output,
        dischargePin: s.discharge
    });

    const getSignals = (s: TimerState): Record<string, string> => ({
        trigger: s.triggerActive
            ? 'Trigger-Bedingung erfüllt'
            : 'Trigger-Bedingung nicht erfüllt',

        threshold: s.thresholdActive
            ? 'Threshold-Bedingung erfüllt'
            : 'Threshold-Bedingung nicht erfüllt',

        output: s.outputHigh
            ? 'Q = HIGH'
            : 'Q = LOW',

        discharge: s.dischargeActive
            ? 'Entladung leitend'
            : 'Entladung gesperrt'
    });

    const refreshTooltip = () => {
        if (!hovered || !state) return;

        const net = hovered.dataset.net;
        const signalName = hovered.dataset.signal;

        if (net) {
            tooltipName.textContent = netNames[net] ?? net;
            tooltipValue.textContent = volts(getNetValues(state)[net]);
        } else if (signalName) {
            tooltipName.textContent = 'Logisches Signal';
            tooltipValue.textContent =
                getSignals(state)[signalName] ?? '—';
        }
    };

    const findTarget = (target: EventTarget | null): SVGElement | null =>
        target instanceof Element
            ? target.closest<SVGElement>('[data-net], [data-signal]')
            : null;

    const positionTooltip = (x: number, y: number) => {
        tooltip.style.left = Math.max(
            4,
            Math.min(x + 14, window.innerWidth - tooltip.offsetWidth - 8)
        ) + 'px';

        tooltip.style.top = Math.max(
            4,
            Math.min(y + 14, window.innerHeight - tooltip.offsetHeight - 8)
        ) + 'px';
    };

    dialog.addEventListener('pointermove', (event) => {
        hovered = findTarget(event.target);
        tooltip.hidden = !hovered;

        if (hovered) {
            refreshTooltip();
            positionTooltip(event.clientX, event.clientY);
        }
    });

    dialog.addEventListener('pointerleave', () => {
        hovered = null;
        tooltip.hidden = true;
    });

    dialog.addEventListener('focusin', (event) => {
        hovered = findTarget(event.target);
        tooltip.hidden = !hovered;

        if (hovered) {
            const rect = hovered.getBoundingClientRect();
            refreshTooltip();
            positionTooltip(rect.left, rect.bottom);
        }
    });

    dialog.addEventListener('focusout', () => {
        hovered = null;
        tooltip.hidden = true;
    });

const canvas = dialog.querySelector<HTMLCanvasElement>(
    '.z-wave-canvas'
)!;

const ctx = canvas.getContext('2d')!;

let recordingTimer = timers[Number(select.value)];

recordingTimer.startTeachingRecording();

select.addEventListener('change', () => {
    recordingTimer.stopTeachingRecording();

    recordingTimer = timers[Number(select.value)];

    recordingTimer.startTeachingRecording();
});

function drawWaveform(): void {
    const samples = recordingTimer.getTeachingSamples();

    const w = canvas.width;
    const h = canvas.height;

    ctx.fillStyle = '#0b0f19';
    ctx.fillRect(0, 0, w, h);

    if (samples.length === 0)
        return;

    const left = 44;
    const right = w - 12;
    const top = 12;
    const bottom = h - 26;

    const endTime = samples[samples.length - 1].time;
    const duration = 5;

    const voltages = samples.flatMap(p => [
        p.capacitor, p.output, p.upper, p.lower
    ]).filter(Number.isFinite);

    const vmin = Math.min(0, ...voltages);
    const vmax = Math.max(1, ...voltages) * 1.1;

    const x = (t: number) =>
        right - (endTime - t) / duration * (right - left);

    const y = (v: number) =>
        bottom - (v - vmin) / (vmax - vmin) *
        (bottom - top);

    // Raster und Spannungsachse
    ctx.font = '12px Segoe UI, sans-serif';
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#263247';
    ctx.fillStyle = '#9caac0';

    for (let i = 0; i <= 5; i++) {
        const voltage = vmin + (vmax - vmin) * i / 5;

        ctx.beginPath();
        ctx.moveTo(left, y(voltage));
        ctx.lineTo(right, y(voltage));
        ctx.stroke();

        ctx.fillText(
            voltage.toFixed(1) + ' V',
            2,
            y(voltage) + 4
        );
    }

    for (let i = 0; i <= 5; i++) {
        const px = left + i / 5 * (right - left);

        ctx.beginPath();
        ctx.moveTo(px, top);
        ctx.lineTo(px, bottom);
        ctx.stroke();
    }

    // Nur innerhalb der Zeichenfläche zeichnen.
    ctx.save();
    ctx.beginPath();
    ctx.rect(left, top, right - left, bottom - top);
    ctx.clip();

    const trace = (
        key: 'capacitor' | 'output' | 'upper' | 'lower',
        color: string,
        dashed: boolean
    ) => {
        ctx.beginPath();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.setLineDash(dashed ? [6, 5] : []);

        let started = false;
        let previousVoltage = 0;

        for (const sample of samples) {
            const voltage = sample[key];

            if (!Number.isFinite(voltage)) {
                started = false;
                continue;
            }

            const px = x(sample.time);
            const py = y(voltage);

            if (!started) {
                ctx.moveTo(px, py);
                started = true;
            } else {
                // Ausgang als Rechtecksignal darstellen.
                if (key === 'output')
                    ctx.lineTo(px, y(previousVoltage));

                ctx.lineTo(px, py);
            }

            previousVoltage = voltage;
        }

        ctx.stroke();
        ctx.setLineDash([]);
    };

    trace('upper', '#fbbf24', true);
    trace('lower', '#c084fc', true);
    trace('capacitor', '#60a5fa', false);
    trace('output', '#4ade80', false);

    ctx.restore();

    ctx.fillStyle = '#9caac0';
    ctx.fillText('−5 s', left, h - 5);
    ctx.fillText('Jetzt', right - 28, h - 5);
}

    const update = (time: number) => {
        if (!dialog.open) return;

        if (time - lastUpdate >= 50) {
            const timer = timers[Number(select.value)];
            state = timer.getTeachingState();
            drawWaveform();

            const values: Record<string, number> = {
                ...getNetValues(state),
                reference: state.triggerReference
            };

            dialog.querySelectorAll<SVGElement>('[data-voltage]')
                .forEach(element => {
                    const key = element.dataset.voltage!;
                    element.textContent = volts(values[key]);
                });

            dialog.classList.toggle(
                'show-pins',
                state.showPinNumbers
            );

            const stages: Record<string, boolean> = {
                trigger: state.triggerActive,
                threshold: state.thresholdActive,
                memory: state.outputHigh,
                discharge: state.dischargeActive
            };

            dialog.querySelectorAll<SVGElement>('[data-stage]')
                .forEach(element => {
                    element.classList.toggle(
                        'is-active',
                        stages[element.dataset.stage!]
                    );
                });

            const status: Record<string, string> = {
                trigger: state.triggerActive ? 'Aktiv' : 'Inaktiv',
                threshold: state.thresholdActive ? 'Aktiv' : 'Inaktiv',
                output: state.outputHigh ? 'HIGH' : 'LOW',
                discharge: state.dischargeActive ? 'Leitend' : 'Gesperrt'
            };

            dialog.querySelectorAll<HTMLElement>('[data-status]')
                .forEach(element => {
                    element.textContent = status[element.dataset.status!];
                });

            dialog.querySelectorAll<SVGElement>('[data-net]')
                .forEach(element => {
                    const key = element.dataset.net!;
                    const voltage = values[key];

                    element.classList.toggle(
                        'has-voltage',
                        Number.isFinite(voltage) && voltage > 0.1
                    );
                });

            dialog.querySelectorAll<SVGElement>('[data-signal]')
                .forEach(element => {
                    const key = element.dataset.signal!;

                    element.classList.toggle(
                        'is-active',
                        stages[key] ?? false
                    );
                });

            refreshTooltip();
            lastUpdate = time;
        }

        frame = requestAnimationFrame(update);
    };

    dialog.querySelector('.z-close')!
        .addEventListener('click', () => dialog.close());

    dialog.addEventListener('close', () => {
        recordingTimer.stopTeachingRecording();

        cancelAnimationFrame(frame);
        dialog.remove();
    }, { once: true });

    document.body.appendChild(dialog);

    dialog.show();

    frame = requestAnimationFrame(update);
}