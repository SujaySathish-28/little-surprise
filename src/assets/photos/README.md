# Memory photos

Drop your photos in this folder and they will appear in the “Our Story” page automatically.

- Supported formats: `.jpg`, `.jpeg`, `.png`, `.webp`, `.avif`
- Keep the files reasonably small (under ~500 KB each is ideal).
- Photos are sorted alphabetically. Name them `01.jpg`, `02.jpg`, … if you want a specific order.
- The first six photos use the captions in `src/data/site.ts` (`memoryCards`).
- If you add more than six, extra photos appear with a generic caption — you can also add matching entries to `memoryCards`.
- Delete `01-golden-hour.jpg` through `06-bicycle.jpg` once your own photos are in place. Keep at least one image in the folder.

The app imports this folder at build time, so refresh the dev server after adding or removing photos.
