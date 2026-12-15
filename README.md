# Joymass
## Current edition on phones and laptops

Run Node 24 with `npm ci`, `npm run light` and `npm run watch-light -- --port 3000`. Open / for the story and /create/ to personalise. /#nativity and /#blessing preview the final scenes. Swipe up or scroll, or press Space with no button focused. H hides the interface and Escape restores it. Tap the screen to bring back the sound control. The music, wind and bell cues start only after Sound is enabled. On a browser without WebGL, the greeting appears as a series of still scenes.

Run `npm test` for URL tests. Run `node tests/light.mjs` and `node tests/mobile.mjs` against the running server with CHROME set to a Chromium executable. The mobile tests emulate touch, rotation and viewport changes. Before sending a greeting, check the public link on iOS Safari and Android Chrome with audio enabled.

### Publish with Cloudflare Pages

1. Push the source to your GitHub repository. In Workers & Pages create a Pages project using Git integration and select the repo. A private repo works if you grant Cloudflare access. The resulting website and /create/ are public.
2. Choose the production branch, leave the framework preset at None, and set the build command to `npm run light` and the output directory to `dist-light`. Use Node 24 as pinned in .node-version. Leave JOYMASS_BASE unset for a root deployment.
3. Deploy and check / and /create/ over HTTPS. Generate a fresh link on the deployed site. Verify it opens in a separate browser without logging in. The name and message are in the URL fragment, readable by anyone who has the link.
4. Subsequent pushes to the production branch trigger builds. To publish a single build manually instead, upload the contents of dist-light as a Pages Direct Upload project. Keep the generated _headers file and avoid transformations of inline scripts because the content security policy uses their hash.

For a preview at a nested path, set JOYMASS_BASE when building, e.g. /light/, and URL_BASE for tests to the matching URL without a trailing slash. The private preview requires its owner's login.

The first 35 seconds are the earlier overlook study. The camera then tilts to the star and settles at the shelter. The full timeline is 61 seconds plus the introduction. Edit the cues in descent/player.js and the manger lighting in descent/shelter.glsl. If replacing public/art/manger.webp, update the roof peak, eaves, lamp and manger coordinates in both files. The star is drawn separately. The Holy Family and visitors are a traditional Nativity representation generated with the overlook as reference.

The blessing uses the same URL parser as the creator. The optional note appears below the three standard paragraphs and above Merry Christmas. Use Preview letter in the creator to check the ending. The copied greeting link starts at the beginning. The music is a local synthesised arrangement of Silent Night in src/arrangement.ts.

## Original prototype


A laptop-first, static Christmas journey. Node 22.12+ or 24 recommended.

## Running
Run `npm ci`, then `npm run dev`. Open /create/ to enter names, see the letter, generate a link and preview the story in another tab. Copy the link or choose WhatsApp or device sharing where available. Create another retains the sender until you reload.

Use / for the generic greeting. Links use /#v=1&to=Michael&from=Joseph&message=Peace. Fragment values are visible to anyone with the link and may be saved in history or by messaging apps. Encoding provides no encryption. No server storage, analytics or external fonts. The creator is unlisted and has no access controls. A private preview link works only for its owner. Generate new links on the public host before sharing.

## Development and checks
- src/greeting.ts and creator.tsx handle validation, versioned links and sharing.
- src/story.tsx and shared.tsx contain the narrative, Isaiah 9:6 excerpt (KJV), star and blessing. Edit the text here. Review translation permissions for the distribution territory.
- src/style.css contains colours, responsive sizing, reduced motion and artwork placement. Replace public/art/*.webp with matching aspect ratios. Update the roof coordinates in src/timeline.ts and browser tests if the composition changes.
- src/timeline.ts measures a 600vh scroll range mapped to 100 timeline units. Adjust the path and tween positions here. The stable uses top-centred contain sizing.
- src/music.tsx synthesises an instrumental Silent Night after a click. Adjust beat, melody, chords and gain there.
- npm test runs the URL tests. npm run build checks TypeScript and creates dist. npm run preview -- --port 3000 serves dist.
- npm run browser expects a running server on localhost port 3000 and Chromium at /usr/bin/chromium. Override URL_BASE and CHROME as needed. tests/screenshots.mjs saves snapshots to /tmp.
- Automated Chromium checks cover 1280×800, 1366×768, 1440×900 and 1920×1080, link copy, WhatsApp URL, unsafe text, audio state, star positions, replay, refresh and reduced motion. Other browsers, actual WhatsApp delivery, listening tests, field performance and mobile layouts remain unverified.

## Cloudflare Pages
The archived prototype uses dist. Publish the current edition from dist-light as described above. Host at the domain root over HTTPS. Set og:image in index.html to the absolute public URL of /art/preview.jpg and rebuild after choosing the domain. Verify both routes and a generated link in a clean browser. Preview cards are generic. Keep the source archive private.

## Assets
Original generated scenes for Joymass, compressed as WebP. The social image is a JPEG crop of the Nativity. Programmatic SVG star and original Web Audio arrangement of Franz Xaver Gruber’s traditional melody, with no sampled recording. Fontsource fonts are locally bundled with individual licences in public. React and GSAP are installed through npm and subject to their respective licences.

## WebGL preview — the road to Bethlehem

This is a separate laptop motion study. Run `npm run build` then `npm run descent` and `npm run preview -- --port 3000`. Open /road/ on the preview server. The descent build is an independent self-contained HTML page in dist/road. Run it after Vite since Vite clears dist. Use `node tests/descent.mjs` with the preview running and CHROME set to your browser executable.

Scroll either way or press Space to play or pause while no button is focused. Press H to hide the text and controls, Escape to reveal them. The original experiment is archived in study/. The greeting generator and the full story still use their original routes.

The camera, timing, controls and WebGL passes live in descent/player.js. The shader in clouds.frag calculates the cloud density and lighting into an offscreen texture. sky.frag combines this texture with the beacon and the hillside painting. The updated view uses public/art/overlook.webp, made using the approved hillside scene as a reference. The shader in road.glsl anchors the riders and lantern beneath the original village and uses the silhouette in descent/overlook.js to project the shepherd and flock independently. The star points use field.vert and field.frag. Edit the text and layout in descent/page.html. Use descent/build.mjs to package the HTML with local fonts and images. No npm package was added for this preview.

### Closing dedication

The WebGL edition uses a gold engraving on midnight paper in public/art/engraving.webp, generated from the Nativity artwork. The hosted edition loads the engraving as a separate WebP. The print projection and gold highlights live in descent/engraving.glsl. The star position and composition are set in descent/player.js. The illustration uses the same GPU texture unit as the cloud pass, at a different point in the story. Set the reveal time of each text block with data-entry in descent/page.html and edit spacing in descent/letter.css. Keep timestamps within 61 seconds. Body text and names are HTML, so recipients can select the message.
