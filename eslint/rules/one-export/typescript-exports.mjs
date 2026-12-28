import ts from "typescript";

export const compilerOptions = {
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  allowJs: true,
  resolveJsonModule: true,
  jsx: ts.JsxEmit.Preserve,
};

export function typescriptExports(filename, options) {
  const program = ts.createProgram([filename], {
    ...options,
    noLib: true,
    skipLibCheck: true,
  });
  const checker = program.getTypeChecker();
  const sourceFile = program.getSourceFile(filename);
  const symbol = sourceFile && checker.getSymbolAtLocation(sourceFile);

  if (!symbol) {
    return undefined;
  }

  const exported = checker.getExportsOfModule(symbol);
  const assignment = symbol.exports?.get("export=");
  const symbols = assignment ? assignedExports(checker, assignment) : exported;

  return symbols.map((entry) => ({
    name: entry.name,
    isType: isTypeSymbol(checker, entry),
  }));
}

function assignedExports(checker, assignment) {
  const target = resolveSymbol(checker, assignment);
  const type = checker.getTypeOfSymbol(target);
  const properties = checker.getPropertiesOfType(type);

  return properties.length > 0 ? properties : [assignment];
}

function resolveSymbol(checker, symbol) {
  return symbol.flags & ts.SymbolFlags.Alias
    ? checker.getAliasedSymbol(symbol)
    : symbol;
}

function isTypeSymbol(checker, symbol) {
  const target = resolveSymbol(checker, symbol);

  return (target.flags & ts.SymbolFlags.Value) === 0;
}
