# Sunshade

A real-time **Polyphonic Pitch-Mapper, Chord Filter & Spectral Shaper** built in [Cmajor](https://cmajor.dev/).

Derived from the spectral architecture of my **Pad Lock** synthesizer, **Sunshade** is a Pitchmap-inspired real-time STFT phase vocoder that snaps or attenuates incoming audio partials to musical scales or live MIDI chords—complete with formant compensation, transient protection, and a 6-fader spectral shaping bank. Generated with **Gemini 4 Hydrogen**.

## Features

* **Scale & Live MIDI Pitch Mapping:** Re-tune or filter incoming audio in real time using **Bypass**, **Snap** (phase-locked peak pitch mapping with formant compensation), or **Shade** (out-of-scale partial attenuation) across 12 roots, 8 scales, or live polyphonic MIDI input (with **Latch**, **Clear**, pitch bend, and a built-in `C3–C5` keyboard).
* **6-Fader Spectral Bank:** Shape the processed signal with **Map** (retune strength), **Purify** (spectral-flux transient preservation), **HF Shade** (high-frequency protection cutoff), **Sub Shade** (sub-95 Hz cleanup), **Tilt**, and **Width**, alongside **Mix** and **Output** controls.
* **Live Rainbow Spectrum Strip:** Compact real-time frequency analyzer in the top bar plus visual scale/chord highlighting on the mini keyboard.

## How to Use

1. **Download Cmajor:** Install the Cmajor tools/plugin from [cmajor.dev](https://cmajor.dev/) (or the Cmajor extension in VS Code).
2. **Download the code:** Clone this repository or download and unzip the release files (keep `Sunshade.cmajorpatch`, `Sunshade.cmajor`, and `index.js` in the same folder).
3. **Load the patch:** Open `Sunshade.cmajorpatch` in Cmajor or load it inside the Cmajor plugin in your host/DAW (note: it is registered as an instrument-type patch so your DAW can route MIDI chords directly into it alongside audio).

## Known Limitations & Notes

* **DSP polish & artifacts:** As an early phase-vocoder prototype, transient handling, polyphonic peak tracking, and phase coherence still have audible artifacts compared to commercial pitch-mapping processors.
* **Cmajor wrapper format:** Shipped as a raw Cmajor patch rather than a compiled native plugin binary, so standard VST3/CLAP host integration features depend on the Cmajor wrapper (including shared UI window/drag quirks).

## Roadmap

* It doesn't right now sound as well as polished, professional commercial plugins. Not as sharp as them.
* Export and ship native **VST3** and **CLAP** builds in a future release.

## License

MIT