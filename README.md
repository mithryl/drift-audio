# Drift

Drift is a binaural beat generator for stereo headphones. Set the pitch and the frequency difference between the left and right channels, blend in pink noise and save the mix for your next session.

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

1. Put on stereo headphones, start at a low volume and choose **Relaxation**.
2. Press **Play** and open **Advanced**. With this preset, **Carrier** is 400 Hz and **Beat** is 10 Hz. The left channel plays 400 Hz and the right plays 410 Hz.
3. Adjust **Beat** while leaving **Carrier** in place. Turn on **Pink noise** to mix in a background layer.
4. Name your preset and choose **Save**. Set a timer for 10, 20, 30, 45 or 60 minutes, or leave it off.

## How it works

[AudioEngine](src/audio/AudioEngine.ts) routes one oscillator to each stereo channel and fades the output in and out. The [pink noise generator](src/audio/pinkNoise.ts) creates separate channels and blends the ends of the buffer so it can loop. The [visualizer](src/lib/visual.ts) follows the audio settings and respects reduced motion.

### Choosing frequencies

The [controls](src/lib/constants.ts) allow carriers from 80 to 500 Hz and beat rates from 1 to 40 Hz. Above 30 Hz, Drift displays a warning that the tones may sound separate. Preset names identify starting points for listening. They do not predict a health or cognitive effect.

The carrier and warning settings draw on work on binaural beats by Licklider (1950), Perrott and Nelson (1969), Grose (2012), Ross and Tremblay (2020) and Garcia-Argibay (2023).

## Testing and hosting

The tests check stereo noise buffers at two sample rates. Use `npm run preview` to inspect a production build. On a static host, route client-side paths to `index.html`.

## Reporting an issue

Include your browser, output device, preset and timer setting. For audio issues, describe what you hear in each channel and whether it happens during playback or at a transition.

## License

[MIT](LICENSE) · Mithryl Labs. Third-party dependencies retain their own licenses.
