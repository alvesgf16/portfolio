export function matchingCloseIndex(css: string, openIndex: number): number {
  return walkBraces(css, openIndex, 0);
}

function walkBraces(css: string, index: number, depth: number): number {
  if (index >= css.length) {
    return -1;
  }

  const nextDepth = depthAfter(css.charAt(index), depth);

  if (closesBlock(css.charAt(index), nextDepth)) {
    return index;
  }

  return walkBraces(css, index + 1, nextDepth);
}

function depthAfter(character: string, depth: number): number {
  if (character === "{") {
    return depth + 1;
  }

  if (character === "}") {
    return depth - 1;
  }

  return depth;
}

function closesBlock(character: string, depth: number): boolean {
  return character === "}" && depth === 0;
}
