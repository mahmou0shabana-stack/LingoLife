# Cloud TTS APIs with emotion/style control for RUSSIAN (state as of Dec 2026)

> Method note (important for the report writer): in this session WebFetch could not reach the official doc hosts (yandex.cloud, aistudio.yandex.ru, elevenlabs.io, learn.microsoft.com all failed DNS: they are outside the session's allowed network). All findings below come from web-search result extracts (which quote official pages where noted) — NOT from full-page reads. Anything that needs exact syntax/prices should be re-checked against the official page before implementation. Research date: 2026-12-18.

## 1. Yandex SpeechKit (v1 vs v3, roles/amplua, markup, price) — the app currently uses v1

### Takeaway
Yandex is the only provider with an officially documented per-voice Russian "role" (amplua) table, including a real **whisper** role (voice `marina`) and good/evil/strict/friendly roles. But nearly all role-rich voices (dasha, julia, lera, masha, alexander, kirill, anton) are **API v3 only** — staying on v1 limits the app to a few voices/roles. Native `+` stress marking is supported.

### Cited Findings
- Official voice table (via search extract): `alena` (F) roles neutral, good; `filipp` (M) default only; `ermil` (M) neutral, good; `jane` (F) neutral, good, evil. — [Yandex SpeechKit voices (EN)](https://aistudio.yandex.ru/docs/en/speechkit/tts/voices.html)
- `oksana` voice is no longer supported; docs say to use `alena` with the `good` role instead (same speaker). — [Yandex SpeechKit voices](https://aistudio.yandex.ru/docs/en/speechkit/tts/voices.html)
- `marina` (F, default for API v3): roles **neutral (default), whisper, friendly**; available in v1 and v3. — [Список голосов Yandex SpeechKit](https://yandex.cloud/ru-kz/docs/speechkit/tts/voices)
- `dasha`: neutral, good, friendly (v3 only); `julia`: neutral, strict (v3 only); `lera`: neutral, friendly (v3 only); `masha`: good (default), strict, friendly (v3 only); `kirill` (M): neutral, strict, good (v3 only). — [Список голосов Yandex SpeechKit](https://yandex.cloud/ru-kz/docs/speechkit/tts/voices)
- dasha, julia, lera, masha, alexander, kirill, anton do not work in API v1; e.g. a v1 request with `dasha` returns HTTP 400 "Unsupported voice". — [Yandex voices list](https://yandex.cloud/ru-kz/docs/speechkit/tts/voices); [GitHub dlyaprogulok](https://github.com/rentgengl/dlyaprogulok); a Swift client supporting both v1+v3 streaming exists: [YandexTTSKit](https://github.com/mrkhachaturov/YandexTTSKit)
- No source found for a "whisper" role other than marina's; search summary of the main table described alena/ermil/jane roles as neutral/good/evil only. — [Yandex voices](https://aistudio.yandex.ru/docs/en/speechkit/tts/voices.html)
- SpeechKit synthesizes from SSML or "TTS markup"; these let you set pause length, pronunciation of individual sounds, etc.; TTS markup supported in API v1 and v3. — [Yandex SpeechKit: Speech synthesis](https://aistudio.yandex.ru/docs/en/speechkit/tts/)
- Stress is marked with `+` before the stressed vowel (e.g. `зам+ок`). — third-party blog cited in search: [blog.speakflow.ru 2026](https://blog.speakflow.ru/blog/yandeks-spichkit-kak-ustroen-skolko-stoit-i-chto-umeet-v-2026-godu)
- Pricing: official AI Studio page lists the Realtime API "Speech TTS Live" model at **0.25 ₽ per started block of 250 characters**. — [Yandex AI Studio pricing](https://aistudio.yandex.ru/ru/docs/speechkit/pricing)
- Secondary: API v1 ≈ 1.342 ₽ per 1000 characters; v3 billed per 250-char unit, 0.1626 ₽/unit (general) and 0.25 ₽/unit (livetts). — [tproger 2026](https://tproger.ru/articles/kak-vybrat-model-ili-api-dlya-raspoznavaniya-russkoj-rechi-v-2026); conflicting secondary figure "1 342 ₽ per 1M chars incl. VAT" for v1 (source in same search). Unverified.
- A newer "SpeechKit Playground / AI Speech" in Yandex AI Studio is described by a 2026 blog. — [speakflow blog](https://blog.speakflow.ru/blog/speechkit-playground-ai-speech-kak-yandex-ai-studio-menyaet-pravila-igry-s-golos)

### Inferences
- Per-unit maths (if the tproger figures are right): v3 general ≈ 0.1626 ₽ / 250 chars ≈ 650 ₽ per 1M chars; v1 ≈ 1 342 ₽ per 1M chars. So v3 would be both richer (roles) and cheaper — but verify.
- For the app's emotion palette, a practical v3 mapping: whisper → `marina:whisper`; calm/friendly → `marina/lera/dasha/masha:friendly`; cheerful/excited → `dasha/masha/kirill/alena/ermil/jane:good`; stern/declamatory → `julia/masha/kirill:strict`; angry/sinister → `jane:evil` (and `omazh` per memory — not verified). There is **no "shout"** role.

### Gaps
- Exact role lists for alexander, anton, zahar, madirus, omazh, and v3-specific pitch/volume parameters (v3 `unsafe_mode`, `pitch_shift`, `volume`, `speed` from memory — not verified this session).
- Exact TTS-markup syntax for pauses (`sil<[ms]>`, `<[small]>`) and emphasis (`**word**`) — could not be confirmed because the markup page was unreachable.
- Terms for use outside Russia / payment by non-Russian cards: not found.

## 2. ElevenLabs (v3, v4, Flash/Turbo v2.5)

### Takeaway
ElevenLabs' expressive control is bracketed **audio tags** (`[whispers]`, `[shouts]`, `[laughs]`, free-text in v4) on v3 and the new **v4 (released 28 Sep 2026)**; Flash v2.5 is cheaper/faster but drops emotion tags. Russian is very likely supported (ElevenLabs lists 70+/90+ languages) but no search result explicitly confirmed Russian in the v3/v4 list; Russian **stress** is the main known weakness — the combining acute (U+0301) works in a community test (on v4 Turbo).

### Cited Findings
- Eleven v3 supports 70+ languages; quality uneven — English/Spanish/French/German excellent, smaller languages still improving. — [ElevenLabs Models](https://elevenlabs.io/docs/overview/models); [Deepgram: ElevenLabs languages vs accents 2026](https://deepgram.com/blog/elevenlabs-languages-vs-accents-support)
- v3 GA (2026); audio tags like [whispers], [laughs] are the main control. — [aiforautomation 2026-03-17](https://aiforautomation.io/news/2026-03-17-elevenlabs-eleven-v3-ga-70-languages-emotion); [Inworld v3 review](https://inworld.ai/resources/elevenlabs-v3-review)
- v3 API price ≈ **$0.10 per 1 000 chars (~$100/1M)**; OpenRouter lists $80/1M; outliers $0.21/1K and $0.07/1K reseller. Unclear whether tags are billed — budget as if they are. — [OpenRouter Eleven v3](https://openrouter.ai/elevenlabs/eleven-v3); [revana.si](https://revana.si/blog/elevenlabs-api-pricing); [aireiter](https://aireiter.com/blog/elevenlabs-eleven-v3-api-guide)
- **Eleven v4 and v4 Turbo launched 28 Sep 2026**, 90+ languages, audio tags are free text in square brackets; list price $0.08/1K chars (v4) and $0.04/1K (v4 Turbo); a 72%-off promo ended Oct 12. — [versely.studio v4 launch](https://www.versely.studio/blog/eleven-v4-launch); [versely v4 model](https://www.versely.studio/models/eleven-v4)
- Flash v2.5 is fastest and half price but "has no emotions"; emotions/sounds work on v4 and v3 only, Flash silently drops them. — [iishki forum advice](https://iishki.com/en/blog/elevenlabs-russian-forum-advice)
- Set language to "Russian", not "Auto", on v3 and Flash v2.5 so stray Latin words don't trigger guessing; stress is "the main pain of Russian voiceover". — [iishki](https://iishki.com/en/blog/elevenlabs-russian-forum-advice)
- Community test: no stress setting exists; the combining acute accent «Ветро́в» worked on every take (on **v4 Turbo**). — [The Cradle devlog](https://0xkot.itch.io/the-cradle-episode-01/devlog/1684212/how-do-you-say-russian-stress-vs-ai-voices)
- Official best practices: IPA with stress marks for v4; `<phoneme>` tags only compatible with `eleven_flash_v2`. — [ElevenLabs best practices](https://elevenlabs.io/docs/overview/capabilities/text-to-speech/best-practices)
- Write-up: v4 fixed v3's cross-language accent problem, but Russian stress marking and repeatability remain limitations. — [devfeed](https://devfeed.tech/articles/elevenlabs-qwen-tts-156782)

### Inferences
- For a Russian learning app with U+0301 marks already in text, v4/v4 Turbo is the best ElevenLabs candidate (cheaper than v3, tags, acute works per one test).

### Gaps
- Explicit official confirmation that Russian is in the v3/v4 language list (not retrieved; widely believed yes).
- Latency numbers, and whether v3/v4 stability/style sliders interact with tags for Russian.

## 3. OpenAI (gpt-4o-mini-tts and successor)

### Takeaway
`gpt-4o-mini-tts` takes a free-text `instructions` field (tone, emotion, accent) but is **deprecated, shutdown 6 Jan 2027**; the recommended successor is a realtime model (`gpt-realtime-2.1-mini`) via the Realtime API. Russian works but can sound English-accented unless instructions specify a native Russian accent.

### Cited Findings
- Model accepts prompts to control accent and emotional range (e.g. cheerful tone). — [OpenAI TTS guide](https://developers.openai.com/api/docs/guides/text-to-speech)
- Russian output without `instructions` had an English-sounding accent; adding instructions fixed it (single developer report). — [GitHub PR #110](https://github.com/Nikolay-Shirokov/cc-1c-skills/pull/110)
- Non-English may keep hints of default characteristics; extreme expressions limited by safety curation (secondary). — [PromptLayer](https://blog.promptlayer.com/gpt-4o-mini-tts-steerable-low-cost-speech-via-simple-apis/)
- tts-1, tts-1-hd, gpt-4o-mini-tts on shutdown path for **Jan 6 2027**; replacement gpt-realtime-2.1-mini via Realtime API. — [Cartesia: OpenAI TTS pricing 2026](https://www.cartesia.ai/learn/openai-tts-pricing); [Deepgram](https://deepgram.com/blog/text-to-speech-tools-emotion-control)
- Price: $0.60/1M text-in tokens + $12/1M audio-out tokens (~$0.015/min estimate); tts-1 $15/1M chars, tts-1-hd $30/1M. — [Cartesia](https://www.cartesia.ai/learn/openai-tts-pricing); [costgoat](https://costgoat.com/pricing/openai-tts)

### Gaps
- No SSML; no documented stress control; successor model's Russian quality / instruction-following unknown.

## 4. Microsoft Azure AI Speech

### Takeaway
No evidence that ru-RU voices (Svetlana, Dariya, Dmitry) have any `mstts:express-as` styles; only 3 ru-RU neural voices exist in third-party catalogs. Styles on multilingual/Dragon HD (Omni) voices are documented for **English content only**. Azure is good for SSML prosody/stress on Russian, not emotion.

### Cited Findings
- Only 3 Russian Azure voices: Dariya, Dmitry, Svetlana; Svetlana listing shows no speaking styles. — [json2video Russian](https://json2video.com/ai-voices/azure/languages/russian/); [Svetlana](https://json2video.com/ai-voices/azure/voices/ru-ru-svetlananeural/)
- Aug 2024: three multilingual voices gained style support (example en-US-SerenaMultilingualNeural); no Russian voice named. — [Azure release notes](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/releasenotes)
- Dragon HD Omni (preview): "styles are available on all English content for all voices"; supports express-as with natural-language descriptions; multilingual with auto language detection. — [Dragon HD Omni announcement](https://techcommunity.microsoft.com/blog/azure-ai-foundry-blog/introducing-dragon-hd-omni-azure-speech-new-voice-type-now-in-preview-via-micros/4481288); [HD voices](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/high-definition-voices)
- Price: neural $15/1M chars, HD $22/1M, custom $24/1M; free tier 500K neural chars/month; some sources say $16. — [texttolab](https://texttolab.com/blog/azure-text-to-speech-pricing); [Cartesia Azure alternatives](https://www.cartesia.ai/learn/top-microsoft-azure-text-to-speech-alternatives)

### Gaps
- Whether Omni/Dragon HD voices auto-infer emotion from Russian text (plausible from "auto prediction" wording, unverified). Official voice-list API not queried.

## 5. Google Cloud (Gemini-TTS, Chirp 3 HD)

### Takeaway
Gemini-TTS supports **ru-RU (GA)** and is steered by natural-language style prompts (tone, emotion, pace); this is the most "promptable" major option documented for Russian. Chirp 3 HD has limited/no SSML.

### Cited Findings
- Gemini-TTS docs list Russian (ru-RU) as GA; style instructions are optional text describing style, tone, emotional delivery. Models named: gemini-2.5-flash-tts, gemini-2.5-flash-lite-preview-tts, others. — [Google Cloud Gemini-TTS](https://docs.cloud.google.com/text-to-speech/docs/gemini-tts)
- Third-party: inline markers like `[whispering]` supported (unverified vs Google). — [Sandbase Gemini TTS docs](https://www.sandbase.ai/model/google/gemini-tts/docs)
- Pricing: Chirp 3 HD $30/1M chars (1M free/month); Gemini 2.5 Flash TTS $10/1M audio tokens out; Gemini 3.1 Flash TTS (preview) $20/1M audio tokens; no free allowance for Gemini-TTS. — [Google TTS pricing](https://cloud.google.com/text-to-speech/pricing?hl=en)
- Conflicting claims on Chirp 3 HD SSML (no SSML for streaming / no SSML or pitch-rate). — [diyai](https://diyai.io/ai-tools/audio-generation/google-cloud-text-to-speech-pricing/)

### Gaps
- Exact Russian voice names for Chirp 3 HD; how Gemini-TTS handles U+0301; Russian emotional quality tests.

## 6. SaluteSpeech (Sber)

### Takeaway
Officially documented SSML with a `paint` tag (tone, intonation, speed, volume) and **emotion controls: annoyed, happy, sad, whisper** (since v3.3.0) for Russian voices (Наталья, Борис, Марфа, Тарас, Александра, Сергей). Strong native-Russian option, but commercial terms (freemium closed / sales restrictions) are unclear.

### Cited Findings
- SSML `paint` tag controls tone, intonation, speed, volume; separate section on emotion control. — [Sber SSML docs](https://developers.sber.ru/docs/ru/salutespeech/guides/synthesis/ssml)
- Emotions: annoyed, happy, sad, whisper; appeared in v3.3.0. — [speakflow](https://blog.speakflow.ru/blog/salutespeech-ot-sbera-chto-eto-za-servis-i-skolko-on-stoit); [SaluteSpeech App](https://developers.sber.ru/docs/ru/salutespeech/quick-start/desktop-app)
- Voices: Наталья, Борис, Марфа, Тарас, Александра, Сергей (6 RU; one source says 7 incl. 1 English). — [reymer.ai](https://reymer.ai/tools/salutespeech)
- Unverified blog claims: Freemium closed from 15 Jul 2026; sales to new customers closed. — [speakflow blogs](https://blog.speakflow.ru/blog/salutespeech-ot-sbera-chto-eto-za-servis-i-skolko-on-stoit)

### Gaps
- Prices; access from outside Russia; exact emotion tag syntax.

## 7. Other emotion-native providers (Cartesia, MiniMax, Fish Audio, Inworld, Hume)

### Takeaway
Most "emotion tag" systems are documented as English-first. MiniMax's per-request `emotion` parameter and Fish/Inworld tags are the most language-agnostic for Russian; Hume's TTS API was **shut down 13 Nov 2026**.

### Cited Findings
- **Cartesia Sonic 3/3.6**: emotion tags beta and English-only; in every language Sonic reads emotion from text; Russian on Sonic 3.6 language list; `generation_config={"emotion":"calm"}` per request; SSML volume/speed/emotion tags. — [Cartesia SSML tags](https://docs.cartesia.ai/build-with-cartesia/sonic-3/ssml-tags); [Volume, Speed, Emotion](https://docs.cartesia.ai/build-with-cartesia/sonic-3/volume-speed-emotion); [Cartesia emotion guide](https://www.cartesia.ai/learn/text-to-speech-with-emotion)
- **MiniMax speech-2.6 (HD/Turbo)**: `emotion` param values happy, sad, angry, fearful, disgusted, surprised, neutral (+calm, fluent, auto in some sources); language chosen separately (incl. Russian/auto); emotion is whole-request, not inline. — [WaveSpeed MiniMax 2.6 HD](https://wavespeed.ai/docs/docs-api/minimax/minimax-speech-2.6-hd); [Scenario MiniMax](https://docs.scenario.com/get-started/generation/audio-generation/audio-generation-minimax)
- **Fish Audio S1**: parenthesis markers `(angry)`, `(sad)`, `(in a hurry)`, `(chuckling)`; Russian supported; **S1 retired 31 Dec 2026**; S2/S3 Pro use `[bracket]` syntax. — [Fish legacy models](https://docs.fish.audio/developer-guide/models-pricing/models/legacy); [Fish S1 emotion (RU docs)](https://docs.fishaudio.org/ru/docs/control-instructions/fine-grained-emotion/s1); [Fish S2 tech report](https://arxiv.org/pdf/2603.08823)
- **Inworld**: TTS 1.5 Max includes Russian, tags [happy], [sad], [angry], [whispering]; $10/1M chars; TTS-2 (2026) $25/1M on-demand, Flash $15/1M; Russian listed among 16 Tier-1 languages; tags billed as characters. Older Voximplant post said markup English-only/experimental. — [Replicate Inworld TTS 1.5 Max](https://replicate.com/inworld/tts-1.5-max); [dograh Inworld pricing](https://www.dograh.com/hub/blogs/inworld-ai-pricing); [metacreations review](https://metacreations.com/ai-audio/inworld-review/); [Voximplant](https://voximplant.com/blog/inworld-text-to-speech-now-available-in-voximplant)
- **Hume Octave 2**: supports Russian (11 languages) but acting instructions documented for Octave 1 only; Hume announced 2 Oct 2026 that TTS (Octave) and EVI API access ends **13 Nov 2026**. — [Octave 2 launch](https://www.hume.ai/blog/octave-2-launch); [versely: Hume API ended](https://www.versely.studio/blog/hume-octave-2-emotional-tts-2026)

### Gaps
- Microsoft VibeVoice API: not researched (no tool calls left). Fish/MiniMax/Cartesia prices per 1M chars not retrieved.

## 8. Pricing comparison per 1M characters (approx., verify)

### Takeaway
Cheapest emotion-capable Russian options: Yandex v3 (~650 ₽ ≈ $7–8/1M if tproger figures hold), Inworld ($10–25), Azure ($15, but no RU styles); ElevenLabs v4 $80 / v4 Turbo $40, v3 ~$100.

### Cited Findings
- Yandex v3 0.1626 ₽/250 chars; v1 1.342 ₽/1K — [tproger](https://tproger.ru/articles/kak-vybrat-model-ili-api-dlya-raspoznavaniya-russkoj-rechi-v-2026)
- ElevenLabs v4 $80, v4 Turbo $40 — [versely](https://www.versely.studio/blog/eleven-v4-launch); v3 ~$100 — [revana.si](https://revana.si/blog/elevenlabs-api-pricing)
- Azure neural $15, HD $22 — [texttolab](https://texttolab.com/blog/azure-text-to-speech-pricing)
- Google Chirp 3 HD $30; Gemini-TTS per audio token — [Google pricing](https://cloud.google.com/text-to-speech/pricing?hl=en)
- OpenAI tts-1 $15, tts-1-hd $30; gpt-4o-mini-tts ~$0.015/min — [Cartesia](https://www.cartesia.ai/learn/openai-tts-pricing)
- Inworld TTS-2 $25, Flash $15, 1.5 Max $10 — [dograh](https://www.dograh.com/hub/blogs/inworld-ai-pricing); [Replicate](https://replicate.com/inworld/tts-1.5-max)

### Inferences
- For an Android app that **caches** generated audio, per-character cost is paid once per sentence × style, so even ElevenLabs is affordable for a curated corpus.

### Gaps
- Caching/commercial-use terms and availability in/outside Russia for each provider were not retrieved (official ToS pages unreachable). Known risk: Western providers generally restrict payments from Russia; Yandex/Sber may restrict non-Russian customers — unverified.
