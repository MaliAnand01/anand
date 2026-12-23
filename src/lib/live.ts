/** Values the page and the 3D scene share every frame. Plain objects, so nothing re-renders 60 times a second. */
export const live = {
  /** 0 over the bay, 1 above the streets. */
  flight: 0,
  trip: { shown: false, done: 0 },
  pins: { worker: null as HTMLElement | null, home: null as HTMLElement | null },
};
