export type TechnologyStack = {
  technologies: readonly string[];
};

export type EntriesBySectionId = Readonly<
  Record<string, readonly TechnologyStack[]>
>;
