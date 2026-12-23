# Anand Sundesha, portfolio

Marine Drive at night in real 3D opens the page. Scrolling flies the camera over the city to a skill picker that points
to the projects using each tool, then to the projects themselves.

    npm install
    npm run dev                      # while editing, http://localhost:3000
    npm run build && npm run start   # the real thing

Next.js, React, TypeScript, Three.js through React Three Fiber, GSAP ScrollTrigger. Scrolling is the browser's own.

- `src/lib/content.ts`: every project, skill and line of text. Skill counts come from here
- `src/components/Skills.tsx`: the app launcher of tools
- `src/components/Showcase.tsx`: the smaller projects as a shelf, with a closer look at each
- `src/components/Window.tsx`, `Features.tsx`: a project's home page and its main features
- `src/scene/models.ts`: taxis, buses, ferry, boats, the plane and lamp posts, all built in code
- `scripts/logos.mjs`: remakes the tech logos (Gil Barbara’s logos and Simple Icons, both CC0; Express from Devicon, MIT)
- `src/lib/booking.ts`: the booking as one state machine. All people, prices and codes are made up
- `src/scene/plan.ts`: the streets and buildings, shared by the 3D scene
- `src/scene/shaders.ts`: windows, lamps, traffic, sky and water
- `src/scene/Stage.tsx`: the camera flight
- `src/app/api/request/route.ts`, `src/components/LiveRequest.tsx`: the live request. It really asks ShopEase to read its
  database, and the time shown is measured on that click
- `scripts/letters.mjs`: remakes the 3D name if it changes
- `scripts/icon.mjs`: remakes the favicon

Without 3D, or with data saver on, visitors get a still of the bay and a flat map; everything else works the same.
Fonts: Anek Latin by Ek Type and Funnel Display by Dicotype, both SIL Open Font License.
