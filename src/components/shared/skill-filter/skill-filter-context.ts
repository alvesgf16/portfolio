"use client";

import { createContext } from "react";

import type { SkillFilter } from "@/types/ui/skill-filter";

export const SkillFilterContext = createContext<SkillFilter | undefined>(
  undefined,
);
