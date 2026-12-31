const hexColorPattern = /^#[0-9a-fA-F]{6}$/;

export function contrastRatio(foreground: string, background: string): number {
  const lighter = Math.max(
    relativeLuminance(foreground),
    relativeLuminance(background),
  );
  const darker = Math.min(
    relativeLuminance(foreground),
    relativeLuminance(background),
  );

  return (lighter + 0.05) / (darker + 0.05);
}

function relativeLuminance(hex: string): number {
  const [red, green, blue] = channelsOf(hex);

  return (
    0.2126 * linearChannel(red) +
    0.7152 * linearChannel(green) +
    0.0722 * linearChannel(blue)
  );
}

function channelsOf(hex: string): [number, number, number] {
  if (!hexColorPattern.test(hex)) {
    throw new Error(`Expected a #RRGGBB colour, received ${hex}`);
  }

  const channelAt = (start: number) =>
    Number.parseInt(hex.slice(start, start + 2), 16);

  return [channelAt(1), channelAt(3), channelAt(5)];
}

function linearChannel(channel: number): number {
  const scaled = channel / 255;

  return scaled <= 0.04045 ? scaled / 12.92 : ((scaled + 0.055) / 1.055) ** 2.4;
}
