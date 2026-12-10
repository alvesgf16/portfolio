// Peek of a rule scope stack (module or named function currently open).

export function topScopeOf(scopeStack) {
  return scopeStack.at(-1);
}
