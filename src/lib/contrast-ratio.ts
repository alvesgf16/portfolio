const hexDigitCount = 6;
const hexColorPattern = new RegExp(`^#[0-9a-fA-F]{${hexDigitCount}}$`);

const wcagFlare = 0.05;
const redLuminanceWeight = 0.2126;
const greenLuminanceWeight = 0.7152;
const blueLuminanceWeight = 0.0722;
const channelMaximum = 255;
const srgbLinearCutoff = 0.04045;
const srgbLinearDivisor = 12.92;
const srgbGammaOffset = 0.055;
const srgbGammaScale = 1.055;
const srgbGamma = 2.4;
const hexRadix = 16;
const hexByteWidth = 2;
const redByteStart = 1;
const greenByteStart = 3;
const blueByteStart = 5;

export function contrastRatio(foreground: string, background: string): number {
  const lighter = Math.max(
    relativeLuminance(foreground),
    relativeLuminance(background),
  );
  const darker = Math.min(
    relativeLuminance(foreground),
    relativeLuminance(background),
  );

  return (lighter + wcagFlare) / (darker + wcagFlare);
}

function relativeLuminance(hex: string): number {
  const [red, green, blue] = channelsOf(hex);

  return (
    redLuminanceWeight * linearChannel(red) +
    greenLuminanceWeight * linearChannel(green) +
    blueLuminanceWeight * linearChannel(blue)
  );
}

function channelsOf(hex: string): [number, number, number] {
  if (!hexColorPattern.test(hex)) {
    throw new Error(`Expected a #RRGGBB colour, received ${hex}`);
  }

  const channelAt = (start: number) =>
    Number.parseInt(hex.slice(start, start + hexByteWidth), hexRadix);

  return [
    channelAt(redByteStart),
    channelAt(greenByteStart),
    channelAt(blueByteStart),
  ];
}

function linearChannel(channel: number): number {
  const scaled = channel / channelMaximum;

  return scaled <= srgbLinearCutoff
    ? scaled / srgbLinearDivisor
    : ((scaled + srgbGammaOffset) / srgbGammaScale) ** srgbGamma;
}
