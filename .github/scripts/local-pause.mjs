// Blocks for `milliseconds`. The merge script is synchronous, like the gh
// calls it waits on between polls, so it sleeps without an event loop.
export function localPause(milliseconds) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, milliseconds);
}
