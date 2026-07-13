import { describe, expect, it } from "vitest";

type Hsl = [number, number, number];

function luminance([h, saturation, lightness]: Hsl): number {
  const s = saturation / 100;
  const l = lightness / 100;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let rgb: [number, number, number];
  if (h < 60) rgb = [c, x, 0];
  else if (h < 120) rgb = [x, c, 0];
  else if (h < 180) rgb = [0, c, x];
  else if (h < 240) rgb = [0, x, c];
  else if (h < 300) rgb = [x, 0, c];
  else rgb = [c, 0, x];
  const linear = rgb.map((channel) => {
    const value = channel + m;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return linear[0]! * 0.2126 + linear[1]! * 0.7152 + linear[2]! * 0.0722;
}

function contrast(a: Hsl, b: Hsl): number {
  const [bright, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (bright! + 0.05) / (dark! + 0.05);
}

describe("semantic token contrast", () => {
  it.each([
    ["light primary", [30, 10, 11], [40, 29, 98], 4.5],
    ["light muted", [34, 7, 43], [40, 29, 98], 4.5],
    ["light brand ink", [245, 70, 43], [40, 29, 98], 4.5],
    ["light review ink", [32, 90, 34], [40, 29, 98], 4.5],
    ["light error", [2, 68, 48], [0, 0, 100], 4.5],
    ["dark primary", [38, 24, 92], [36, 12, 9], 4.5],
    ["dark muted", [36, 10, 60], [36, 12, 9], 4.5],
    ["dark brand ink", [245, 72, 80], [36, 12, 9], 4.5],
    ["dark review ink", [32, 90, 70], [36, 12, 9], 4.5],
    ["dark error", [2, 78, 66], [36, 11, 12], 4.5],
  ] as Array<[string, Hsl, Hsl, number]>)('%s meets AA', (_name, foreground, background, minimum) => {
    expect(contrast(foreground, background)).toBeGreaterThanOrEqual(minimum);
  });

  it("brand focus color remains distinguishable from paper", () => {
    expect(contrast([245, 72, 56], [40, 29, 98])).toBeGreaterThanOrEqual(3);
  });
});
