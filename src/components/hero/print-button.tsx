"use client";

export function PrintButton() {
  return (
    <button
      type="button"
      className="text-muted text-small screen-only mt-3 underline"
      onClick={printResume}
    >
      Download / Print
    </button>
  );
}

function printResume() {
  window.print();
}
