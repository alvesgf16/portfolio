import { readFileSync } from "node:fs";
import path from "node:path";

type ImageSize = {
  width: number;
  height: number;
};

const pngSignature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const iconDirectoryEntrySize = 16;

export function appIconBytes(fileName: string): Buffer {
  return readFileSync(path.join(import.meta.dirname, fileName));
}

export function pngSize(bytes: Buffer): ImageSize {
  if (!bytes.subarray(0, 8).equals(pngSignature)) {
    throw new Error("Expected a PNG signature");
  }

  return {
    width: bytes.readUInt32BE(16),
    height: bytes.readUInt32BE(20),
  };
}

export function icoSizes(bytes: Buffer): ImageSize[] {
  const sizeForIndex = (index: number) => icoEntrySize(bytes, index);

  return icoEntryIndexes(bytes.readUInt16LE(4)).map(sizeForIndex);
}

function icoEntryIndexes(imageCount: number): number[] {
  return Array.from({ length: imageCount }, indexFromIcoEntry);
}

function indexFromIcoEntry(_unused: unknown, index: number): number {
  return index;
}

function icoEntrySize(bytes: Buffer, index: number): ImageSize {
  const entryOffset = 6 + index * iconDirectoryEntrySize;

  return {
    width: icoSideLength(bytes[entryOffset]),
    height: icoSideLength(bytes[entryOffset + 1]),
  };
}

function icoSideLength(sideByte: number | undefined): number {
  if (sideByte === undefined) {
    throw new Error("Expected an ICO directory entry");
  }

  if (sideByte === 0) {
    return 256;
  }

  return sideByte;
}
