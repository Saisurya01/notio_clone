"use client";

export function TipsSection() {
  return (
    <div className="space-y-3">
      <div
        className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950"
        role="note"
      >
        <div className="mb-1 font-semibold">/</div>
        Type <kbd className="rounded bg-white px-1.5 py-0.5 font-mono text-xs shadow-sm">/</kbd>{" "}
        in the editor to open block commands (try it in any paragraph).
      </div>
      <div className="rounded-lg border border-border bg-callout px-4 py-3 text-sm">
        <div className="mb-1 font-semibold">⌘/Ctrl + K</div>
        Use the command palette for quick navigation—add a palette hook in your app shell for
        production.
      </div>
      <div className="rounded-lg border border-border bg-white px-4 py-3 text-sm">
        <div className="mb-1 font-semibold">Drag & drop</div>
        Grab the handle on the left of blocks (where shown) to reorder. On the board, drag cards
        between columns to change status.
      </div>
    </div>
  );
}
