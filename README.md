# Drift

Build a stereo listening session in the browser. Choose a preset, set a timer and mix in pink noise. Drift generates the audio locally with the Web Audio API.

**React · TypeScript · Web Audio · Vite**

![Drift playing a session with a slow visual pulse](assets/preview.png)

## Run locally

Use Node.js 24 or newer and npm.

```sh
npm ci
npm run dev
```

Open [the local app](http://localhost:5173). Run `npm test` for the checks and `npm run build` for a production build.

## Try it

Connect stereo headphones, start at a low volume and choose **Play**. Open the advanced controls to adjust the carrier frequency and the difference between channels. Sessions and saved presets use browser storage. The app makes no medical claims.

## How it works

- [AudioEngine](src/audio/AudioEngine.ts) builds a single audio graph and ramps the gain when playback starts or stops.
- [Pink noise](src/audio/pinkNoise.ts) uses independent stereo channels and blends the loop boundary.
- [The visualizer](src/lib/visual.ts) maps the audio settings to a slow visual pulse and respects reduced motion.

The tests check stereo buffer generation at two common sample rates. Use `npm run preview` after building to inspect the production bundle. A static host should serve `index.html` for client-side routes.

## Audio-science choices

The literature on binaural beats is genuinely mixed, and Drift is built to be honest about that. The notable choices, with the reasoning:

- **~400 Hz default carrier.** The classic literature (Licklider 1950; Ross & Tremblay 2020) finds the beat clearest across the widest beat-rate range around 400 to 500 Hz. Honest caveat: lower carriers are not worse for beat salience (Grose 2012 found 150 to 300 Hz produce stronger beats), so 400 Hz is chosen for comfort and broad compatibility, and advanced mode opens the carrier down to 80 Hz.
- **Beat capped at 40 Hz, soft warning from ~30 Hz.** Above the fusion limit the two tones are heard as separate pitches instead of one beat. Peer-reviewed sources put that limit near 30 Hz (Perrott & Nelson 1969; Garcia-Argibay 2023); the commonly cited 35 Hz traces to Oster's 1973 non-peer-reviewed article. The slider still reaches 40 Hz for the gamma setting people ask for, but warns past 30.
- **Presets are research-aligned, not efficacy claims.** Delta 2 Hz; theta 6 Hz on a 250 Hz carrier (a small EEG study on meditative states); alpha 10 Hz (one study reported reduced stress, though the authors call it exploratory); Schumann 7.83 Hz; beta 16 Hz; gamma 40 Hz. The 40 Hz "working memory" config is included because people look for it, but the closest matched controlled study found no memory benefit, so the copy does not claim one.
- **Pink noise** is optional ambience some protocols pair with the tones. It is a comfort and masking choice, not an efficacy claim, and is generated locally as a decorrelated-stereo, DC-removed, seam-folded loop so it neither clicks nor clips.
- **Headphones are required.** On speakers the two tones mix in the air and the binaural effect collapses.

The in-app About note and the `/accessibility` page carry the same honesty: real for some uses, unproven for many, never a medical claim.

## Contributing

Please include reproducible steps and the browser version in issue reports. Use fictional examples and leave out contact details, credentials, private logs and local file paths.

## License

[MIT](LICENSE) · Mithryl Labs. Third-party dependencies retain their own licenses.
