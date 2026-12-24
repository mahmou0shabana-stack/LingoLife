# On-device (offline, Android) Russian TTS with emotion, style or prosody control: state as of Dec 2026

Scope: what a Flutter app that already uses sherpa-onnx can run offline on a mid-range Android phone for Russian, and what control over delivery each option gives.
Context from the repo: the app already references `supertonic-3-tts-int8-2026-05-11` (sherpa-onnx), Piper `ru_RU-irina-medium`, RHVoice, and device voices (e.g. "Milena"), and it already marks stress with U+0301 (`js/services/shadow/stress.js`, `docs/VOICE_ARCHITECTURE_AUDIT.md`).
Research limits: k2-fsa.github.io, csukuangfj.github.io and supertone.ai could not be fetched from this session because the network blocked them. Facts about those pages come from search-engine summaries and are flagged as such. Hugging Face and GitHub pages were read directly.

## Q1. Which sherpa-onnx TTS families have Russian, and what controls do they expose?

### Takeaway
In sherpa-onnx, Russian TTS means **Supertonic 3** (multi-speaker: 10 preset voices, plus a few expression tags) or the four single-speaker **Piper/VITS** voices (denis, dmitri, irina, ruslan). No sherpa-onnx Russian model offers a real emotion or style dial. The controls are speed or length_scale, noise_scale, speaker or style choice, and for Supertonic the number of flow steps and the tags `<laugh>`, `<breath>` and `<sigh>`.

### Cited Findings
- sherpa-onnx lists these TTS families in use: VITS/Piper, Matcha, Kokoro, Kitten, Supertonic, ZipVoice (voice cloning) and Pocket TTS (voice cloning, English demo). The README mentions Russian only for ASR, not TTS. — [k2-fsa/sherpa-onnx README](https://github.com/k2-fsa/sherpa-onnx)
- The sherpa-onnx Russian TTS sample index lists `vits-piper-ru_RU-denis/dmitri/irina/ruslan-medium` and `supertonic-3-ru`. *(From a search-result summary; the page could not be fetched directly.)* — [sherpa-onnx Russian samples](https://k2-fsa.github.io/sherpa/onnx/tts/all/Russian/index.html)
- sherpa-onnx documents Supertonic 3 as an "offline multi-speaker, multi-language" model covering 31 languages including Russian. The model package is dated 2026-05-11, and prebuilt Android TTS-engine APKs use the Supertonic 3 int8 model (arm64-v8a, armeabi-v7a, x86, x86_64). *(From a search-result summary.)* — [sherpa-onnx SupertonicTTS docs](https://k2-fsa.github.io/sherpa/onnx/tts/supertonic.html), [APK engine page](https://k2-fsa.github.io/sherpa/onnx/tts/apk-engine.html)
- sherpa-onnx 2.0.4 was released on PyPI on 9 Dec 2026. *(From a search-result summary.)* — [PyPI sherpa-onnx](https://pypi.org/project/sherpa-onnx/)
- Supertonic 3 (Supertone, 2026) covers 31 languages including `ru`, has about 99M parameters across its ONNX assets, ships fixed preset voice styles, and adds "Expression tags: supports simple tags such as `<laugh>`, `<breath>`, and `<sigh>`". Custom voice-style JSON embeddings come from the paid "Supertonic Voice Builder". The license is OpenRAIL-M. — [Supertone/supertonic-3 model card](https://huggingface.co/Supertone/supertonic-3)
- There are 10 built-in Supertonic voices: M1–M5 and F1–F5. — [soniqo/speech-android](https://github.com/soniqo/speech-android); [Voxtonic discussion #29](https://huggingface.co/Supertone/supertonic-3/discussions/29)
- Supertonic is a 4-graph flow-matching model (duration_predictor 3.4 MB, text_encoder 34 MB, vector_estimator 244 MB, vocoder 97 MB in FP32 LiteRT). The host runs the ODE loop `total_steps` times, so the number of steps trades speed against quality. Its tokenizer is G2P-free (`unicode_indexer.json`). — [soniqo Supertonic-3-LiteRT card (mirror)](https://huggingface.co/q3146dq4/Supertonic-3-LiteRT)
- Piper Russian voices on HF are single-speaker, medium quality, 22,050 Hz, with default `noise_scale 0.5` and `noise_w 0.333`, and require Piper 1.5 or later:
  - irina and dmitri are fine-tuned from the US-English hifi_tts_92 base.
  - denis and ruslan are fine-tuned from the nl_BE "rdh" base.
  - Datasets and licenses: irina comes from the RHVoice data, license "Unknown". denis and dmitri come from OHF-Voice voice-datasets under CC0. ruslan comes from the RUSLAN corpus under CC BY-NC-SA 4.0.
  - Sources: [irina](https://huggingface.co/rhasspy/piper-voices/blob/main/ru/ru_RU/irina/medium/MODEL_CARD), [denis](https://huggingface.co/rhasspy/piper-voices/blob/main/ru/ru_RU/denis/medium/MODEL_CARD), [dmitri](https://huggingface.co/rhasspy/piper-voices/blob/main/ru/ru_RU/dmitri/medium/MODEL_CARD), [ruslan](https://huggingface.co/rhasspy/piper-voices/blob/main/ru/ru_RU/ruslan/medium/MODEL_CARD)
- sherpa-onnx-converted Russian Piper repos exist (`csukuangfj/vits-piper-ru_RU-{irina,denis,dmitri,ruslan}-medium`). — [HF search: csukuangfj/vits-piper-ru_RU-irina-medium](https://huggingface.co/csukuangfj/vits-piper-ru_RU-irina-medium)
- Kokoro 82M covers 8 languages (en, fr, es, it, pt, hi, ja, zh), and Russian is not among them. An HF search for "kokoro russian" found no models. — [soniqo/speech-android](https://github.com/soniqo/speech-android)

### Inferences
- The control surface in sherpa-onnx for Russian is: Supertonic `speed`, steps, speaker or style (10 presets, or a custom style JSON you load), and the 3 expression tags; Piper `length_scale` (speed), `noise_scale` (expressiveness and variation) and `noise_w` (rhythm variation). None of these is a semantic emotion control such as angry, calm or whisper.
- Supertonic's voice style is an embedding (JSON). Interpolating between two preset style vectors to get a "softer" or "brighter" voice is technically possible, but no source documents that it gives a reliable emotion change. Treat it as unverified.
- The `<laugh>`, `<breath>` and `<sigh>` tags are documented for the model in general. I found no source confirming that they behave well in Russian, or that the sherpa-onnx frontend passes them through. This needs testing.

### Gaps
- No primary source confirms whether sherpa-onnx's Supertonic frontend supports the expression tags.
- I could not open the sherpa-onnx tts-models release list to check whether any newer Russian model (for example a Matcha or ZipVoice Russian) was added in late 2026.

## Q2. How natural are the app's current offline voices (Supertonic 3 ru, Piper irina and others, RHVoice), and what problems are known?

### Takeaway
Supertonic 3 is the most natural and fastest option of the four, but it has a **documented Russian stress problem**. Supertone says Supertonic 3 is unlikely to get more updates, and its reported mitigation is to insert U+0301. Piper Russian voices are "medium" 22 kHz VITS voices: intelligible but fairly flat. I found no published listening tests for them.

### Cited Findings
- **Supertonic 3 Russian stress bug (HF discussion #23, opened 28 May; the year is not shown but is 2026 given the release):**
  - The Russian model sometimes stresses the wrong syllable (for example дОговор vs договОр). Errors come from multi-syllable words, homographs, loanwords and proper nouns, and the model does not appear to use stress dictionaries.
  - Workaround (13 Aug): the model recognizes the combining acute **U+0301** after the stressed vowel, and a 159-word list, later 1,100+ words, "became consistently correct".
  - Homographs (зАмок/замОк) remain unsolved.
  - A participant (mapcars, 16 Oct) said the model "is not expected to be updated further".
  - Source: [Supertone/supertonic-3 discussion #23](https://huggingface.co/Supertone/supertonic-3/discussions/23)
- Supertonic 3 claims fewer repeat and skip failures and better speaker similarity than v2. Its WER/CER is "within a competitive range" of VoxCPM2 (vendor claim). — [model card](https://huggingface.co/Supertone/supertonic-3)
- One mirror claims Supertone Inc. is dissolving and that its hosted services ended in 2026. This is **unverified**: the claim was seen only in a search summary of a third-party mirror. — [jiangzhuo9357/supertonic-3 (search result)](https://huggingface.co/jiangzhuo9357/supertonic-3)
- General Russian TTS difficulties (vowel reduction, devoicing, variable stress, homographs, unnatural intonation) and "lack of stress information" are documented in the research literature. — [arXiv 2507.13563](https://arxiv.org/html/2507.13563v1)
- RHVoice Russian voices: Aleksandr (also an aleksandr-hq variant; the speaker is a TV and radio host and audiobook reader), Anna, Elena and Irina. Voice versions are 4.1–4.3. The Android app is on F-Droid, version 1.18.3 (20 Mar 2026), works through the standard Android TTS API and needs Android 4.4 or later. — [rhvoice.org Russian voices](https://rhvoice.org/ru-voices), [F-Droid RHVoice](https://f-droid.org/packages/com.github.olga_yakovleva.rhvoice.android/), [ArchWiki RHVoice](https://wiki.archlinux.org/title/RHVoice)

### Inferences
- The Piper irina voice is trained on RHVoice's irina data, so its timbre resembles RHVoice Irina, with neural smoothing instead of HTS buzz. That is an inference from the model card.
- Piper voices fine-tuned from English or Flemish bases with only medium-sized single-speaker data tend to have narrow intonation. That fits user reports that they sound "monotone", but I found no citable Piper-specific review.
- RHVoice is a parametric (HTS-style) engine: very small and fast, clearly synthetic, with no emotion control.

### Gaps
- I found no published MOS or listening comparison of Piper ru voices against Supertonic-ru, and no Piper GitHub issue reports specific to Russian. The app should A/B test on a phone.

## Q3. Speed, size and memory on Android

### Takeaway
Supertonic 3 is about 380–400 MB to download (FP32), runs at **RTF about 0.34 on a Galaxy S23 Ultra CPU** with about 832 MB peak memory and about 1.1 s to the first audio. A mid-range phone will be slower. The int8 sherpa build is smaller. Piper medium voices are about 60 MB each and use much less memory.

### Cited Findings
- Galaxy S23 Ultra, CPU, measured by speech-android:
  - Supertonic-3: RTF 0.34, about 1.1 s time-to-first-audio, 832 MB peak, about 380 MB download, LiteRT backend, 44.1 kHz.
  - Kokoro short-turn: RTF 0.75–0.88, about 527 MB.
  - Kokoro full graph: RTF 1.81.
  - Source: [soniqo/speech-android](https://github.com/soniqo/speech-android)
- Voxtonic (a Flutter + ONNX Runtime Android app) runs Supertonic 3 on the phone CPU with about 400 MB of model files. A reply recommends warming the graphs up at launch to cut first-utterance latency, and pinning threads to performance cores on big.LITTLE CPUs. — [Supertonic 3 discussion #29](https://huggingface.co/Supertone/supertonic-3/discussions/29)
- Official CPU figure: RTF 0.200 on a 16-thread CPU. A community int8 build reports RTF about 0.20 at 8 steps on Apple Silicon. Neither is a phone measurement. *(From search summaries.)* — [Supertonic-3-ONNX-INT8](https://huggingface.co/q3146dq4/Supertonic-3-ONNX-INT8), [supertonic3.github.io](https://supertonic3.github.io/)
- The 1,200+ chars/sec headline lacks a published CPU spec. — [mer.vin article (search result)](https://mer.vin/medium/supertonic-3-99m-on-device-tts-with-onnx-31-languages-and-1200-chars-sec-medium/)

### Inferences
- On a mid-range SoC (for example Snapdragon 6/7-class or Dimensity 7000-class), expect Supertonic 3 int8 at very roughly RTF 0.5–1.0 with default steps. Cutting steps (for example from 8 to 4 or 5) speeds it up at some quality cost. This is an estimate, not measured.
- The "hang the first time a long text opens" symptom the user reported fits model load plus the first ONNX session warm-up, which takes hundreds of MB and a cold graph. That matches the warm-up advice in discussion #29.

### Gaps
- I found no published Android RTF or memory numbers for the Piper ru voices or for the sherpa-onnx int8 Supertonic package specifically.

## Q4. Can expressive models (with emotion or style control) run offline on Android for Russian?

### Takeaway
**Chatterbox Multilingual** (Russian supported, with an `exaggeration` emotion-intensity knob) and **Qwen3-TTS** (0.6B and 1.7B; CustomVoice and VoiceDesign variants accept instruction-style prompts) both have ONNX exports, and one Qwen3-TTS pack targets Android. They are 0.3–2+ GB and autoregressive, so on a mid-range phone they are not realistic for live reading. At best they suit slow, pre-generated clips. I found no verified Android benchmark for either in Russian.

### Cited Findings
- Chatterbox Multilingual (Resemble AI, MIT license):
  - Supports Russian among 23 languages.
  - "first open source TTS model to support **emotion exaggeration control**" (default `exaggeration=0.5`; around 0.7 or higher is "more expressive/dramatic" and tends to speed up speech).
  - 0.5B Llama backbone, zero-shot voice cloning from reference audio.
  - ONNX files: language model q4 about 354 MB (q4f16 about 305 MB; fp32 about 2.08 GB), speech_encoder about 591 MB, conditional_decoder about 534 MB, embed_tokens about 68 MB. That makes even the q4 set about 1.5 GB.
  - Source: [onnx-community/chatterbox-multilingual-ONNX](https://huggingface.co/onnx-community/chatterbox-multilingual-ONNX)
  - Many community re-exports exist (q4, WebGPU, "v3"), up to Oct 2026. — [HF search results, e.g. Masterx/chatterbox-multilingual-v3-ONNX](https://huggingface.co/Masterx/chatterbox-multilingual-v3-ONNX)
- Qwen3-TTS 12Hz 0.6B "Mobile ONNX" pack (LyraStudio, Dec 2026):
  - Built for on-device inference with ONNX Runtime CPU on Android. Its notes say "onnxruntime-android 1.22 CPU … only supports 4-bit" MatMulNBits, and 4-bit failed their quality gates, so they use FP16 instead.
  - Total size **2.15 GiB**. It is Base (voice clone), Apache-2.0.
  - Source: [langna/Qwen3-TTS-12Hz-0.6B-Mobile-ONNX](https://huggingface.co/langna/Qwen3-TTS-12Hz-0.6B-Mobile-ONNX)
  - Many Qwen3-TTS ONNX exports exist, including onnx-community CustomVoice and VoiceDesign variants. — [onnx-community/Qwen3-TTS-12Hz-1.7B-VoiceDesign](https://huggingface.co/onnx-community/Qwen3-TTS-12Hz-1.7B-VoiceDesign)
- VoxCPM2 has a LiteRT INT8 export aimed at Android. — [soniqo LiteRT collection (via mirror card)](https://huggingface.co/q3146dq4/Supertonic-3-LiteRT)
- speech-android, a production Android SDK, ships only Kokoro, Supertonic-3 and Pocket TTS, and exposes no emotion control beyond choosing a preset voice. — [soniqo/speech-android](https://github.com/soniqo/speech-android)

### Inferences
- For a mid-range phone, the 1.5–2+ GB footprint and autoregressive decoding of Chatterbox and Qwen3-TTS make live reading impractical. Expect RTF above 1 and memory pressure, though this is unmeasured. A realistic pattern is to pre-render short expressive clips, such as example sentences, offline or on a server, then cache and replay them.
- I did not confirm Russian support for Qwen3-TTS from a primary source in this session. Qwen3-TTS's official language list (about 10 languages, reportedly including Russian) should be checked on the Qwen card.
- I did not verify on-device Russian status for F5-TTS, CosyVoice, Fish-Speech, IndexTTS, Spark-TTS, Orpheus, NeuTTS Air or VibeVoice. None appeared as an Android-ready Russian option in sources I could read.

### Gaps
- No Android RTF or memory measurement for Chatterbox ONNX or Qwen3-TTS Mobile ONNX was found.
- Russian quality of the Chatterbox multilingual model is unverified.

## Q5. Silero TTS on device

### Takeaway
Silero v5 Russian is a strong Russian-specific option. It has built-in auto-stress and homograph handling, and **SSML prosody `rate` and `pitch`**. However, the official models are PyTorch (JIT) packages, there is no maintained Android/ONNX TTS port, and the license is **CC BY-NC (non-commercial)**. Sources conflict on the license.

### Cited Findings
- Silero v5 models support SSML. `v5_ru` has auto-stress and homograph support. Prosody `rate` takes x-slow…x-fast and `pitch` takes x-low…x-high. A Habr commenter reported that SSML rate on v5_4 was unstable (unverified). *(From a search summary.)* — [PyPI silero](https://pypi.org/project/silero), [Habr 1015942](https://habr.com/en/articles/1015942), [Habr 961930](https://habr.com/ru/articles/961930/)
- License conflict: the repo and PyPI carry a CC BY-NC 4.0 badge, while the PyPI text says the TTS models are MIT and the v5_cis_ext models are CC-NC-BY. — [PyPI silero](https://pypi.org/project/silero), [snakers4/silero-models releases](https://github.com/snakers4/silero-models/releases)
- Community HF mirrors list ONNX and JIT tags for silero-models, but TTS ONNX exports are not official. — [Derur/silero-models](https://huggingface.co/Derur/silero-models)

### Inferences
- Running Silero on Android would need PyTorch Mobile or ExecuTorch (heavy) or an unofficial ONNX conversion. It is not a drop-in for sherpa-onnx. Its ideas are still useful as a reference: SSML-like rate and pitch, and stress-aware text.

### Gaps
- No verified Android port or benchmark was found.

## Q6. Russian stress on device (U+0301, RUAccent)

### Takeaway
Supertonic 3 honors U+0301, and the community confirms this. RUAccent (MIT) can supply the marks automatically on device. Its compact INT8 + FST build is about 52 MB on disk and about 116 MB of RAM, and the tiny homograph model is about 10 MB, which makes it realistic on a phone.

### Cited Findings
- Supertonic 3 recognizes U+0301 after the stressed vowel, and adding it fixes wrong stress. — [discussion #23](https://huggingface.co/Supertone/supertonic-3/discussions/23)
- RUAccent (MIT) places stress and ё using a dictionary plus neural models:
  - Homograph models: tiny or tiny2 (about 10.5 MB ONNX), tiny2.1 (about 41.5 MB), turbo2, turbo3 and turbo3.1 (about 359 MB each), and big_poetry (about 714 MB).
  - Accent model: about 0.8 MB.
  - Full dictionary: about 21 MB gzipped.
  - It "requires minimum 512 MB RAM" with the tiny homograph model.
  - Source: [ruaccent/accentuator](https://huggingface.co/ruaccent/accentuator)
- RUAccent Tiny Compact (INT8 + FST), made for a Rust port (`ruaccent-rs`):
  - 52.2 MB on disk (vs about 135 MB), RAM about 116 MB (vs 650 MB), load time 0.35 s (vs 2.36 s).
  - The 3.19M-word dictionary is packed as a 4.53 MB mmap-able FST, with claimed 100% parity.
  - Source: [TTSBard/ruaccent-tiny-compact](https://huggingface.co/TTSBard/ruaccent-tiny-compact)
- CoreML ports of RUAccent exist (iOS), which shows that phone-class deployment is being done. — [iliasaz/ruaccent-coreml](https://huggingface.co/iliasaz/ruaccent-coreml)
- The app's own audit notes that `normalizeRussian()` **strips U+0301 and maps ё→е**, and plans to keep U+0301 in cache keys. — `docs/VOICE_ARCHITECTURE_AUDIT.md` (repo, lines 237–240, 474)

### Inferences
- If normalization strips U+0301 before text reaches Supertonic, the app throws away the one fix known to work for Supertonic's stress errors. It should keep or insert U+0301, and ё, on the text it sends to the model.
- For Piper/VITS, text goes through espeak-ng phonemization. Whether espeak-ng's Russian frontend honors U+0301 was not verified in this session.

### Gaps
- No primary source was found on Piper or espeak-ng handling of U+0301 for Russian.
- No Android benchmark exists for RUAccent ONNX (only desktop RAM and time figures).

## Q7. Faking delivery styles offline: post-processing, text tricks, Android system TTS

### Takeaway
With no Russian on-device model offering emotion control, the practical route is a few "delivery presets" built from controls that already exist:
- speed, length_scale or tempo
- pitch shift (SoundTouch-class DSP)
- volume and gain
- Supertonic's preset voice choice and `<breath>`/`<sigh>`
- punctuation and pauses

Android's system TTS gives only pitch and rate, plus voice selection.

### Cited Findings
- Android `TextToSpeech` exposes `setPitch`, `setSpeechRate`, `setVoice` and `getVoices`. Emotion is engine-specific, and the platform API offers no emotion parameter. — [Android TextToSpeech reference](https://developer.android.com/reference/android/speech/tts/TextToSpeech)
- Flutter DSP options for offline pitch and tempo:
  - `soundtouch_sdk` 0.0.1 (Android/Windows; experimental; license unknown).
  - `soundtouch_plugin` (discontinued).
  - `flutter_audio_fx` 0.4.0 (pitch shift and offline file processing, Rust core).
  - `flutter_soloud` (real-time pitch effect).
  - Sources: [soundtouch_sdk](https://pub.dev/packages/soundtouch_sdk), [flutter_audio_fx](https://pub.dev/packages/flutter_audio_fx/changelog), [soundtouch_plugin](https://pub.dev/packages/soundtouch_plugin/license)
- Supertonic's built-in `<breath>` and `<sigh>` tags. — [model card](https://huggingface.co/Supertone/supertonic-3)
- Silero shows SSML-style rate and pitch is the conventional Russian TTS control set. — [PyPI silero](https://pypi.org/project/silero)

### Inferences (design suggestions, not verified)
- **"Calm / soft"**: speed 0.9, pitch −1 to −2 semitones, gain −3 dB, a female preset (F-voice), longer pauses at commas (insert "…" or split sentences).
- **"Loud / energetic / shouting-lite"**: speed 1.1, pitch +2 semitones, gain +3 to +4 dB with a limiter, an exclamation mark at the end, a male preset with more energy (pick by ear among M1–M5).
- **"Whisper"**: a convincing whisper needs a model trained for it. DSP approximations (strip voicing via LPC or noise excitation, then high-pass) usually sound robotic. Treat it as experimental.
- **"Sincere / reading (declamation)"**: slower speed, explicit U+0301 stress, sentence-level pauses, `<breath>` between sentences.
- Pitch-shifting by more than ±3–4 semitones with SoundTouch-class tools is known to add artifacts and "chipmunk" or formant effects (general DSP knowledge, no source fetched). Keep shifts small.
- RHVoice and Google TTS can be driven through the same Android TTS API with `setPitch`/`setSpeechRate`, but neither offers emotion.

### Gaps
- I did not fetch documentation for Google's on-device Russian voice list, or for Samsung or other vendor engines' emotion features. No evidence was found that any Android system engine exposes emotion for Russian.
- RHVoice Android rate, pitch and SSML specifics were not found in sources.
- The SoundTouch license (generally LGPL) was not verified in this session.
