import type { EducationEntry } from "@/types/domain/education-entry";

export const education: readonly EducationEntry[] = [
  {
    id: "sait",
    institution: "Southern Alberta Institute of Technology",
    credential: "Diploma, Software Development",
    start: "2023-09",
    end: "2025-04",
    detail: "GPA 3.97",
  },
  {
    id: "trybe",
    institution: "Trybe",
    credential: "Certificate, Web Development",
    start: "2021-09",
    end: "2022-09",
  },
  {
    id: "ufs",
    institution: "Universidade Federal de Sergipe",
    credential: "Bachelor of Engineering, Civil Engineering",
    start: "2014-04",
    end: "2020-03",
  },
];
