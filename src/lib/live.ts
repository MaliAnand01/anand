/** Values the page and the 3D scene share every frame. Plain objects, so nothing re-renders 60 times a second. */
export const live = {
  /** 0 over the bay, 1 above the streets. */
  flight: 0,
  trip: { shown: false, done: 0 },
  pins: { worker: null as HTMLElement | null, home: null as HTMLElement | null, server: null as HTMLElement | null, store: null as HTMLElement | null },
  /** The live request: set by the button, acted out by the city. */
  call: { start: false, answered: false, reached: true, done: null as (() => void) | null },
  /** 0 to 1 as the city goes dark before Atmos, the section after it. */
  mood: 0,
  /** True while the 3D bay is on screen. */
  seen: false,
};
