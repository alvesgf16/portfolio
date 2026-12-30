type MonthLabel =
  { status: "formatted"; text: string } | { status: "invalid"; value: string };

const yearMonthPattern = /^(20|21)\d{2}-(0[1-9]|1[0-2])$/;

const monthFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function formatMonth(yearMonth: string): MonthLabel {
  if (!yearMonthPattern.test(yearMonth)) {
    return { status: "invalid", value: yearMonth };
  }

  return {
    status: "formatted",
    text: monthFormatter.format(new Date(`${yearMonth}-01T00:00:00Z`)),
  };
}

export function formatMonthLabel(yearMonth: string): string {
  const label = formatMonth(yearMonth);

  return label.status === "formatted" ? label.text : label.value;
}

export function formatDateRangeLabel(
  start: string,
  end: string | null,
): string {
  const endLabel = end === null ? "Present" : formatMonthLabel(end);

  return `${formatMonthLabel(start)} – ${endLabel}`;
}
