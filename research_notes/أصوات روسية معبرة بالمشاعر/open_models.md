# Open-source / open-weight expressive TTS for Russian (as of Dec 2026)

Research date: 2026-12-18. Network note: habr.com and ai-manual.ru could not be reached from this session, so Habr articles and the Russian benchmark article found in search could not be read in full. Points taken only from search snippets are marked as such.

## Which open models verifiably support Russian, and how is emotion/style controlled in each?

### Takeaway
Four open-weight models have Russian confirmed in an official model card or README and also offer real emotion or style control. **Qwen3-TTS** (Apache-2.0, natural-language instruct) and **Chatterbox Multilingual V3** (MIT, exaggeration knob) are the two with commercial-friendly licenses. **CosyVoice 3** has instruct control, and Russian is in its evaluation set. **Fish Audio S2 Pro** has the richest inline tags, but its weights are non-commercial. Russian-specific models such as Silero v5, ESpeech/F5 and Kokoro-ru are better at stress, but offer little or no emotion control beyond cloning a reference clip.

### Cited Findings

**Qwen3-TTS (Alibaba Qwen, released 2026-01-22)**: verified Russian
- Released 2026-01-22. Variants: 1.7B-VoiceDesign, 1.7B-CustomVoice, 0.6B-CustomVoice, 1.7B-Base and 0.6B-Base (3-second cloning), plus a 12Hz tokenizer — [Qwen3-TTS README](https://raw.githubusercontent.com/QwenLM/Qwen3-TTS/HEAD/README.md)
- Languages: zh, en, ja, ko, de, fr, **ru**, pt, es, it — [README](https://raw.githubusercontent.com/QwenLM/Qwen3-TTS/HEAD/README.md); [Alibaba Cloud blog](https://www.alibabacloud.com/blog/qwen-glasses-debut-at-mwc-barcelona-official-sales-to-begin-in-china-on-march-8_602826)
- Control: an `instruct` string in natural language controls "timbre, emotion, and prosody". The README example is an instruction for anger. Instruction control is marked only on the 1.7B CustomVoice and VoiceDesign models, not on the 0.6B or Base models. VoiceDesign creates a voice from a text description, and the README suggests designing a voice once and then cloning it with Base so it stays consistent — [README](https://raw.githubusercontent.com/QwenLM/Qwen3-TTS/HEAD/README.md)
- None of the 9 preset CustomVoice speakers has Russian as a native language, but any speaker can speak any supported language — [README](https://raw.githubusercontent.com/QwenLM/Qwen3-TTS/HEAD/README.md)
- License: Apache-2.0 for both models and tokenizers, per the tech report — [arXiv 2601.15621](https://arxiv.org/html/2601.15621); [HF card](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice/blob/main/README.md)
- Speed: latency "as low as 97ms" with streaming. FlashAttention 2 is recommended (fp16/bf16, CUDA). No minimum VRAM is stated — [README](https://raw.githubusercontent.com/QwenLM/Qwen3-TTS/HEAD/README.md)
- Multilingual WER (averaged across languages, not Russian alone): 1.7B-Base 3.212, MiniMax 4.281, ElevenLabs 3.878. Speaker similarity: 0.792 vs ElevenLabs 0.676 — [README](https://raw.githubusercontent.com/QwenLM/Qwen3-TTS/HEAD/README.md)
- A Russian review (2026) recommends Qwen3-TTS for Russian (search snippet only) — [ai-manual.ru](https://ai-manual.ru/article/open-source-tts-dlya-audioknig-v-2026-vyibor-modeli-pod-klonirovanie-golosa-i-emotsionalnyie-tegi/)

**CosyVoice 3 (FunAudioLLM / Alibaba)**: Russian in the training data and evaluation
- Training data covers 9 languages plus 18 Chinese dialects. The evaluation includes a Russian benchmark (CV3-Eval: ru) — [arXiv 2505.17589](https://arxiv.org/html/2505.17589v2)
- A third-party list of the 9 languages: en, zh, ja, ko, de, es, fr, it, ru — [tts.ai](https://tts.ai/voices/cosyvoice3/?lang=ru)
- CosyVoice 2 had already expanded instructed TTS to cover emotion, accent, role style and fine-grained control. CosyVoice 3 post-training uses emotional and instructed data — [CosyVoice 2 paper](https://arxiv.org/html/2412.10117); [CV3 paper](https://arxiv.org/html/2505.17589v2)
- A Russian review says CosyVoice 3 works for Russian out of the box, with streaming and emotions, "but Russian quality is noticeably lower than English" (search snippet only) — [ai-manual.ru](https://ai-manual.ru/article/open-source-tts-dlya-audioknig-v-2026-vyibor-modeli-pod-klonirovanie-golosa-i-emotsionalnyie-tegi/)
- No source says that instruct-based emotion is validated specifically for Russian — [arXiv 2505.17589](https://arxiv.org/html/2505.17589v2)

**Chatterbox Multilingual V3 (Resemble AI)**: verified Russian
- License: MIT. Size: 0.5B, Llama backbone. Russian is among 23 languages (ar, da, de, el, en, es, fi, fr, he, hi, it, ja, ko, ms, nl, no, pl, pt, **ru**, sv, sw, tr, zh) — [HF card](https://huggingface.co/ResembleAI/chatterbox)
- Single-language finetunes exist for zh, es-LatAm, pt-BR, es-ES, pt-PT and hi. **There is none for Russian**, so Russian runs on the general model — [HF card](https://huggingface.co/ResembleAI/chatterbox)
- Emotion control: an `exaggeration` knob (default 0.5; ≥0.7 for dramatic delivery) plus `cfg` (≈0.3 for expressive speech; 0 to avoid carrying over the reference clip's accent in cross-language use). Higher exaggeration speeds up speech — [HF card](https://huggingface.co/ResembleAI/chatterbox)
- Every output carries an imperceptible PerTh watermark — [HF card](https://huggingface.co/ResembleAI/chatterbox)
- ONNX ports exist (relevant for on-device or browser use) — [BricksDisplay ONNX](https://huggingface.co/BricksDisplay/chatterbox-multilingual-ONNX)

**Fish Audio S2 Pro (2026)**: verified Russian, non-commercial
- Russian is **Tier 2** (with ko, es, pt, ar, fr, de). Tier 1 is ja/en/zh — [HF s2-pro](https://huggingface.co/fishaudio/s2-pro)
- 5B parameters (4B Slow AR + 400M Fast AR). Free-form inline tags in square brackets, e.g. `[whisper in small voice]`, `[sad]`, `[exhale]`, with "15,000+ unique tags" — [HF s2-pro](https://huggingface.co/fishaudio/s2-pro)
- The tech report gives a tag-activation rate of 93.3% and a quality score of 4.51/5, both evaluated on **English and Chinese only** — [arXiv 2603.08823](https://arxiv.org/html/2603.08823)
- License: Fish Audio Research License, non-commercial. Commercial use needs a separate license — [HF s2-pro](https://huggingface.co/fishaudio/s2-pro)
- Speed: RTF 0.195 and about 100ms to first audio on one H200. No consumer-GPU figure is given — [HF s2-pro](https://huggingface.co/fishaudio/s2-pro)
- Sources disagree on language count: "80+" vs "about 50" — [arXiv](https://arxiv.org/html/2603.08823) vs [fork README](https://github.com/forkgitss/fishaudio-fish-speech)

**OpenAudio S1-mini (Fish Audio, 2025)**: verified Russian, non-commercial
- 13 languages including Russian. It is the open distilled version of the proprietary 4B S1. License CC-BY-NC-SA-4.0 — [HF openaudio-s1-mini](https://huggingface.co/fishaudio/openaudio-s1-mini/blob/main/README.md)
- Emotion uses parenthesis markers: (angry) (sad) (excited) (surprised) (sarcastic) (joyful) (empathetic), plus tone markers (in a hurry tone) (shouting) (screaming) (whispering) (soft tone) — [HF card](https://huggingface.co/fishaudio/openaudio-s1-mini/blob/main/README.md); [c-sharpcorner](https://www.c-sharpcorner.com/news/openaudio-s1-brings-natural-text-to-speech-breakthrough)

**XTTS-v2 (Coqui)**: verified Russian, non-commercial license
- Russian is among 16–17 languages. License is the Coqui Public Model License (CPML) — [HF card](https://huggingface.co/coqui/XTTS-v2/blob/v2.0.1/README.md?code=true); [coqui-tts docs](https://coqui-tts.readthedocs.io/en/latest/models/xtts.html)
- Emotion comes only from the reference clip (cloning). There is no explicit emotion control — [coqui-tts docs](https://coqui-tts.readthedocs.io/en/latest/models/xtts.html)
- A community Russian finetune exists — [NeuroDonu/RU-XTTS-DonuModel](https://huggingface.co:443/NeuroDonu/RU-XTTS-DonuModel/tree/main)

**Not Russian, or Russian unconfirmed**
- Zonos v0.1: en, ja, zh, fr, de only. It has an 8-dimension emotion vector (Happiness, Sadness, Disgust, Fear, Surprise, Anger, Other, Neutral) — [PyPI zonos](https://pypi.org/project/zonos/); [Replicate](https://replicate.com/jaaari/zonos/readme)
- IndexTTS 2.5 (2026): zh, en, ja, es, and per one card ar. Bilibili Model License. Emotion was trained on zh/en and transferred to other languages. No Russian — [HF indextts-2.5](https://huggingface.co/indexteam/indextts-2.5); [arXiv 2601.03888](https://arxiv.org/html/2601.03888); [comfyui-wiki](https://comfyui-wiki.com/en/news/2026-08-10-indextts-2-5)
- OmniVoice (k2-fsa, 2026): claims 600+ languages, zero-shot. Russian was not confirmed in the sources read. Voice design was trained on zh/en only — [HF](https://huggingface.co/k2-fsa/OmniVoice); [PyPI](https://pypi.org/project/omnivoice/)
- Higgs Audio v2 and VibeVoice: no official source found that lists Russian. Third-party pages contradict each other — [Replicate Higgs](https://replicate.com/lucataco/higgs-audio-v2/readme); [vibevoice SEO page, unreliable](https://vibevoice-e0r.pages.dev/vibe-voice-supported-languages)

### Inferences
- For an app that needs commercial-safe, emotion-controllable Russian, the realistic shortlist is **Qwen3-TTS 1.7B (instruct)** and **Chatterbox Multilingual V3 (exaggeration + an emotional reference clip)**. CosyVoice 3 is a third option; check its license on the repo before use, because it was not verified here.
- Fish S2 Pro probably has the most expressive inline control in Russian, but its tag benchmarks cover only en/zh and its license blocks commercial use without a deal.
- In every model, "emotion" in Russian works through cross-lingual transfer: the emotion and instruct data are mostly zh/en (stated outright for IndexTTS 2.5 and OmniVoice). Expect weaker or less consistent emotion in Russian than in English.

### Gaps
- No public per-language Russian benchmark of emotion accuracy or naturalness was found for any open model. Qwen3's WER is a multilingual average.
- CosyVoice 3 license and weight-release status, and whether its instruct mode works in Russian, were not confirmed from the repo in this session.
- From prior knowledge only, not verified here: Spark-TTS, Llasa, MegaTTS3, MOSS-TTSD, Dia, Sesame CSM, Orpheus and Step-Audio TTS are zh/en-focused (some also cover a few European languages), with no established Russian support. Coqui (the company) shut down in early 2024. Microsoft pulled VibeVoice's TTS repo in 2025. Treat all of these as unverified.
- No open TTS releases from Sber, Yandex, T-Bank, VK or Vikhr were found in searches.

## Russian-specific models and stress (ударение) handling

### Takeaway
Russian-native open models get stress right through dedicated stress tools: RUAccent with `+` marks for F5-based models, and silero-stress built into Silero v5. Their expressiveness is limited to cloning a reference clip, or to no emotion control at all. The practical pattern is to put a Russian stress front end ahead of any multilingual expressive model.

### Cited Findings
- **ESpeech-TTS-1 (F5-TTS DiT finetune for Russian)**: Apache-2.0. Stress is marked with `+` before a vowel (`прив+ет`). Otherwise RUAccent places stress automatically, and it is skipped if `+` is already present. Emotion comes only from a reference clip of 12 seconds or less with its transcript. Speed control 0.3–2.0. No benchmarks — [HF ESpeech](https://huggingface.co/ESpeech/ESpeech-TTS-1_SFT-256K/blob/main/README.md); [ESpeech Space](https://huggingface.co/spaces/Den4ikAI/ESpeech-TTS/blob/main/app.py)
- **F5-TTS-Russian (hotstone228)**: CC-BY-NC-SA-4.0. "Correct stressmarks" is still on its TODO list — [HF](https://huggingface.co/hotstone228/F5-TTS-Russian/blob/main/README.md)
- **Misha24-10 F5-TTS_RUSSIAN**: a separate checkpoint with its own vocab, used in community Spaces — [JyuViole Space](https://huggingface.co/spaces/JyuViole/E2-F5-TTS-RUS/blob/main/app.py)
- **RUAccent**: the RUAccent encoder is meant to plug into TTS systems to resolve homographs — [HF RUAccent-encoder](https://huggingface.co/ruaccent/RUAccent-encoder)
- **Silero TTS v5 (ru)**: automatic stress and homograph handling, SSML support, ~140MB, runs on CPU (RTF about 0.04 per a mirror), 29 voices — [PyPI silero](https://pypi.org/project/silero); [mirror](https://huggingface.co/Dimitrius174/silero-v5-tts-ru). License is **contradictory**: PyPI and the repo badge say CC BY-NC 4.0, while text and mirrors say MIT for base models — [PyPI](https://pypi.org/project/silero); [releases](https://github.com/snakers4/silero-models/releases)
- A Habr comment reports that Silero SSML is finicky with long chunks and with mixed Latin and Cyrillic text (search snippet) — [Habr comments](https://habr.com/en/articles/1015942/comments)
- **silero-stress**: about 4M Russian words and forms with "100% accuracy", about 2K homographs at F1 0.85 — [GitHub silero-stress](https://github.com/snakers4/silero-stress); [PyPI](https://pypi.org/project/silero-stress/)
- **Kokoro-ru** (community port of Kokoro-82M): 82M params, 9.8x realtime on a laptop CPU, 3 fixed voices, OpenRAIL weights with Apache-2.0 code, no emotion control — [HF zaakirio/kokoro-ru](https://huggingface.co/zaakirio/kokoro-ru)
- **Vosk TTS ru 0.9 multi** (Alpha Cephei): multi-speaker Russian, no emotion control documented — [HF](https://huggingface.co/alphacep/vosk-tts-ru-multi)
- A Russian review names Silero v5 as the best lightweight CPU option for Russian, with homograph stress, but not as an emotional model (search snippet) — [ai-manual.ru](https://ai-manual.ru/article/open-source-tts-dlya-audioknig-v-2026-vyibor-modeli-pod-klonirovanie-golosa-i-emotsionalnyie-tegi/)

### Inferences
- Running silero-stress or RUAccent first to add stress marks, then passing the text to Qwen3-TTS, Chatterbox or CosyVoice, is a reasonable hybrid. Whether those multilingual models respect `+` or U+0301 stress marks is **not documented**, so it needs testing. F5/ESpeech is the only family where `+` is confirmed to work.
- Silero v5 is a good fallback that runs offline on CPU with correct stress, but it does not offer emotion control.

### Gaps
- No measured stress-error rate for Qwen3-TTS, Chatterbox, CosyVoice 3 or Fish S2 on Russian was found.
- Silero's commercial license status is unresolved and needs checking against the repo's LICENSE file.
- Habr comparisons (e.g. habr.com/en/articles/992892, habr.com/ru/articles/1065252) could not be fetched because the host is blocked in this session.
