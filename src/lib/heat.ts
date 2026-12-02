// Colour of each card in a 3-column grid: four thermal colours in a fixed,
// random-looking order where no card has the same colour as the one beside it
// or the one above it (the 12-step cycle also holds across its own wrap).
//   0 red / orange · 1 violet / pink · 2 dark blue · 3 light blue
const SEQ = [0, 2, 1, 3, 1, 0, 2, 0, 3, 1, 3, 2];

export const heat = (i: number): string => `heat-${SEQ[i % SEQ.length]}`;
