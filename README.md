# ComfyUI API Client (v2 — Multimodal)

A Node.js CLI for running batches of **text-to-image, image-editing, seamless texture, video, audio/music/TTS/ASR/SFX/V2A/stem-separation, 3D/Gaussian splat, PBR material, vision utility, and Vision-LLM** workflows against a local or remote [ComfyUI](https://github.com/Comfy-Org/ComfyUI) server (`v0.49.0+`). It ships **179 ready-to-run workflow modules** organized into 8 mirrored task categories, uploads multimodal inputs (`image`, `end_image`, `images[]`, `mask`, `video`, `audio`, `ref_audio`, `mesh`), tracks generation progress over WebSocket, splices native `--tiling` and `--lora` nodes dynamically, and saves images, videos, audio tracks, multi-stem audio bundles, 3D meshes, multi-map PBR bundles, and `.txt`/`.srt` transcripts cleanly.

## Requirements

- Node.js 18 or later
- A running ComfyUI server (`v0.49.0+` for native `--tiling`, `BlockSparseAttention`, and latest model nodes) with the models required by the selected workflow

By default, the client connects to `http://127.0.0.1:8188`.

## Install

```bash
npm install
```

## List Available Workflows

```bash
npm start -- --list
```

## Run a Workflow

Workflows are organized under `workflows/` by task category (`t2i/`, `image_edit/`, `video/`, `audio/`, `3d/`, `pbr/`, `utilities/`, `llm/`) and selected with `--workflow <category>/<name>`:

```bash
# Text-to-Image (with optional repeatable --lora and --tiling)
npm start -- \
  --workflow t2i/ideogram_4_6 \
  --input prompts.json \
  --width 1024 \
  --height 1024 \
  --tiling both

# Text-to-Image with drop-in LoRAs (repeatable: filename[:strength])
npm start -- \
  --workflow t2i/z_image_turbo \
  --input prompts.json \
  --lora z_image_turbo_realism.safetensors:0.7 \
  --lora z_image_turbo_dejpeg_detailed.safetensors:0.5

# Video Generation (LTX-2.5 I2V, MiniMax H3 / FastH3, Wan 2.2, etc.)
npm start -- \
  --workflow video/ltx_2_5_i2v \
  --input video_jobs.json \
  --lora minimax_h3_realism_people.safetensors:0.8 \
  --timeout 3600

# Music, TTS, ASR, SFX, Video-to-Audio & 4-Stem Separation
npm start -- --workflow audio/music/ace_music_v1_flash --input songs.json
npm start -- --workflow audio/tts/qwen3_custom_voice --input scripts.json --speaker Ryan
npm start -- --workflow audio/asr/qwen3 --input recordings.json
npm start -- --workflow audio/stems/htdemucs --input tracks.json

# Standalone Vision-LLM Captioning / Prompt Engineering (saves .txt)
npm start -- --workflow llm/qwen3vl_text_gen --input captions.json

# PBR Material Map Extraction (saves <slug>_basecolor.png, _normal.png, _roughness.png, _height.png, _ao.png)
npm start -- \
  --workflow pbr/comfy_tatami_i2mat \
  --input textures.json

# 3D Mesh / Gaussian Splat Generation
npm start -- \
  --workflow 3d/pixal3d_trellis2_image_to_3d \
  --input props.json
```

### Seamless Repeating Textures (`--tiling`)

Pass `--tiling` (or `--tiling both|x|y|none`) to splice ComfyUI `v0.49.0`'s native `SeamlessTiling` and `SeamlessTilingVAE` nodes into any `[seamless]`-capable `t2i/*` or `image_edit/*` workflow (zero custom nodes required).

### Dynamic LoRA Splicing (`--lora`)

Pass one or more `--lora <filename>[:strength]` flags (default strength `1.0`), or specify a `"loras"` array per JSON record, to splice `LoraLoaderModelOnly` nodes directly after the model loader (`Loader → LoRA(s) → SeamlessTiling → Sampler`):

```json
[
  {
    "name": "cyberpunk-street",
    "prompt": "Rain-slicked neon alley at night, cinematic 35mm photography",
    "loras": [
      "qwen_image_2.1_natural_exposure.safetensors:0.75"
    ]
  }
]
```

Generated files are written to `output/` by default. Existing outputs (and completed multi-map bundles) are skipped automatically so interrupted batches resume cleanly.

## Input Format

Pass a JSON file containing an array of records. Provide `name` or `filename` (otherwise derived from the primary input file basename).

### Text-to-Image (`t2i/*`)

```json
[
  {
    "filename": "cobblestone.png",
    "prompt": "Seamless tileable texture, flat top-down orthographic view of weathered cobblestone pavement with moss",
    "tiling": "both",
    "width": 1024,
    "height": 1024,
    "steps": 16,
    "cfg": 1.0
  }
]
```

### Image Editing & Relighting (`image_edit/*`)

Requires `image` (and optional `images[]` for multi-reference workflows like character swap) + `prompt`:

```json
[
  {
    "image": "photos/portrait.jpg",
    "filename": "portrait-warm-relight.png",
    "prompt": "Relight with warm golden-hour rim lighting from the right"
  }
]
```

### Video (`video/*`)

- **T2V / World Model:** `prompt` (+ optional `negative_prompt`, `width`, `height`, `frames`, `fps`, `duration`, `steps`, `cfg`, `loras`).
- **I2V / FLF2V / R2V:** `image` (+ optional `end_image` or `images[]`) + `prompt`.
- **V2V / Motion Transfer / Inpainting:** `video` (+ optional `image`, `prompt`).
- **Audio-Driven (S2V / InfiniteTalk):** `image` + `audio` (+ optional `prompt`).

```json
[
  {
    "name": "rooftop-pan",
    "image": "frames/start.png",
    "prompt": "Slow cinematic camera push-in as neon reflections shimmer in the rain",
    "duration": 5,
    "fps": 24
  }
]
```

### Audio, TTS, ASR, SFX, Foley & Stem Separation (`audio/*`)

- **Music (`audio/music/*`):** `prompt` (+ optional `lyrics`, `duration`, `audio` for cover).
- **TTS / Voice Cloning / Voice Design (`audio/tts/*`):** `prompt` (spoken text) + optional `speaker`, `voice` (style/voice design instruction), `language`, `ref_audio` + `ref_text` (for zero-shot cloning).
- **STT / ASR (`audio/asr/*`):** `audio` (+ optional `language`) → saves `.txt` or `.srt`.
- **SFX / Ambience (`audio/sfx/*`):** `prompt` (+ optional `duration`, `steps`, `cfg`, `negative_prompt`).
- **Video-to-Audio Foley (`audio/v2a/*`):** `video` + optional `prompt`, `duration`, `steps`, `cfg`.
- **4-Stem Separation (`audio/stems/htdemucs`):** `audio` → saves `<slug>_bass.flac`, `<slug>_drums.flac`, `<slug>_other.flac`, `<slug>_vocals.flac`.

### Vision-LLM & Text Generation (`llm/*`)

- `prompt` + optional `image` (`llm/qwen3vl_text_gen`, `llm/qwen3_5_text_gen`, `llm/gemma4_text_gen`), optional `audio` (`llm/gemma4_text_gen`), `system_prompt`, `max_tokens` → saves `.txt`.

### 3D & PBR (`3d/*`, `pbr/*`)

- **Image-to-3D / Splat / Tatami `i2mat`:** `image` (or `images[]` for multi-view).
- **Mesh Refinement / Texturing (`direct3d_v3_1_1`, `ultratex_texture_3d`):** `mesh` (`.glb`/`.obj`, uploaded to ComfyUI `input/3d/comfyui-api-client/`) + `image`.
- **Video-to-3D (`sam3d_body_video_to_mesh`):** `video`.
- **Tatami `t2mat`:** `prompt` (outputs `<slug>_texture_image.png`, `<slug>_basecolor.png`, `<slug>_normal.png`, `<slug>_roughness.png`, `<slug>_height.png`, `<slug>_ao.png`).

### Utilities (`utilities/*`)

- **Image Upscaling (`seedvr2_*`, `kandinsky_imagesr_2_0`, `pid_latent_upscale`):** `image` (+ optional `scale`, `creativity`, `resolution`).
- **Video Upscaling & Interpolation (`relayvsr_*`, `seedvr2_3b_video_upscale`, `film_frame_interpolation`):** `video` (+ optional `multiplier`).
- **Background Removal (`birefnet*`, `rmbg3_remove_background`):** `image` (+ optional `resolution`, `expand`).
- **Segmentation (`sam3_*`, `wevisone_vl_image_segment`):** `image` or `video` + `prompt`.
- **Depth / Normal / Albedo / Pose / Layers:** `image` or `video`.

## CLI Options

| Option | Default | Description |
| --- | --- | --- |
| `--workflow <category/name>` | Required | Workflow path under `workflows/` without `.js` (e.g., `t2i/ideogram_4_6`, `video/ltx_2_5_i2v`, `pbr/comfy_tatami_i2mat`). |
| `--input <file>` | Required | JSON array of job records. |
| `--list` | — | Print all available workflows grouped by category and exit. |
| `--api <url>` | `http://127.0.0.1:8188` | ComfyUI HTTP endpoint (overrides `COMFY_URL`). |
| `--api-key <key>` | `COMFY_API_KEY` | Bearer token for HTTP and WebSocket APIs. |
| `--output <directory>` | `output/` | Output directory for generated artifacts. |
| `--tiling [both\|x\|y\|none]` | `none` | Native ComfyUI `v0.49.0` seamless tiling mode (`--tiling` = `both`). Overridable per record. |
| `--lora <file>[:strength]` | — | Repeatable LoRA splicer (default strength `1.0`). Overridable per record via `"loras"`. |
| `--width <number>` | Workflow default / `1024` | Output width. |
| `--height <number>` | Workflow default / `1024` | Output height. |
| `--steps <number>` | Workflow default / `30` | Sampling steps. |
| `--cfg <number>` | Workflow default / `4.0` | CFG / guidance scale. |
| `--seed <number>` | Random | Fixed base seed. |
| `--frames <number>` | Workflow default | Frame count for video workflows. |
| `--fps <number>` | Workflow default | Frame rate for video workflows. |
| `--duration <seconds>` | Workflow default | Duration in seconds (LTX-2.5 / audio models). |
| `--lyrics <text>` | Workflow default | Lyrics for music/song models. |
| `--language <lang>` | Workflow default | Language for TTS / ASR workflows (e.g., `English`, `Auto`). |
| `--speaker <name>` | Workflow default | Preset speaker / narrator voice for TTS workflows. |
| `--voice <desc>` | Workflow default | Voice design / emotion / style instruction for TTS workflows. |
| `--ref-text <text>` | Workflow default | Reference transcript paired with `ref_audio` for voice cloning. |
| `--system-prompt <text>` | Workflow default | System prompt for `llm/*` Vision-LLM workflows. |
| `--max-tokens <number>` | `512` | Maximum generated tokens for `llm/*` workflows. |
| `--scale <float>` | Workflow default | Upscale factor (`kandinsky_imagesr_2_0`, etc.). |
| `--creativity <float>` | Workflow default | Detail creativity (`kandinsky_imagesr_2_0`, `0.0–8.0`). |
| `--multiplier <int>` | Workflow default | Frame interpolation multiplier (`film_frame_interpolation`). |
| `--resolution <number>` | Workflow default | Processing resolution (background removal / upscalers). |
| `--expand <number>` | `0` | Mask grow/shrink in pixels for BiRefNet workflows. |
| `--image-quality <number>` | `95` | JPG / WebP quality for raster image outputs. |
| `--timeout <seconds>` | `3600` (video/3D/PBR) / `600` (other) | Per-job WebSocket completion timeout. |

## Available Workflows (179 Total)

### Text-to-Image (`workflows/t2i/` — 42)
- **Nov–Dec 2026 Flagships & Pixel-Space:** `t2i/ideogram_4_6` **`[seamless]`**, `t2i/ming_image_0_2_design`, `t2i/sensenova_u1_6`, `t2i/minimax_h3_image` **`[seamless]`**, `t2i/p_h3_image` **`[seamless]`**, `t2i/minimax_h3_t2i` **`[seamless]`**, `t2i/iris_3b`, `t2i/iris_3b_turbo`
- **FLUX Family:** `t2i/flux3_klein` **`[seamless]`**, `t2i/flux3_klein_distilled` **`[seamless]`**, `t2i/flux2_dev` **`[seamless]`**, `t2i/flux2_dev_turbo` **`[seamless]`**, `t2i/flux2_klein_9b` **`[seamless]`**, `t2i/flux2_klein_9b_base` **`[seamless]`**, `t2i/flux2_klein_4b` **`[seamless]`**, `t2i/flux2_klein_4b_base` **`[seamless]`**, `t2i/flux1_dev` **`[seamless]`**, `t2i/flux1_schnell` **`[seamless]`**
- **Qwen & Z-Image:** `t2i/qwen_image_2_1` **`[seamless]`**, `t2i/qwen_image_2_1_turbo` **`[seamless]`**, `t2i/qwen_image_2512` **`[seamless]`**, `t2i/qwen_image_2512_lightning` **`[seamless]`**, `t2i/z_image` **`[seamless]`**, `t2i/z_image_turbo` **`[seamless]`**
- **Design, Aesthetic & Classic:** `t2i/moss_image` **`[seamless]`**, `t2i/moss_image_8steps_dmd` **`[seamless]`**, `t2i/krea2_turbo` **`[seamless]`**, `t2i/longcat_image` **`[seamless]`**, `t2i/fibo2_dev`, `t2i/fibo2_turbo`, `t2i/ernie_image`, `t2i/ernie_image_turbo`, `t2i/hidream_o1`, `t2i/hidream_o1_dev`, `t2i/mage_flow`, `t2i/mage_flow_turbo`, `t2i/lens`, `t2i/lens_turbo`, `t2i/boogu_image_0_1_turbo`, `t2i/anima_base_v1`, `t2i/anima_turbo_v1`, `t2i/sd3_5_large_distilled`

### Image Editing, Relighting & Multi-Angle (`workflows/image_edit/` — 29)
- **Nov–Dec 2026 Flagships:** `image_edit/ideogram_4_6_edit` **`[seamless]`**, `image_edit/ming_image_0_2_design_edit`, `image_edit/sensenova_u1_6_edit`, `image_edit/minimax_h3_image_edit` **`[seamless]`**, `image_edit/minimax_h3_image_character_swap`, `image_edit/p_h3_image_edit` **`[seamless]`**, `image_edit/bernini_r_image_edit`
- **Dedicated Structural LoRA Workflows:** `image_edit/qwen_image_2_1_multi_angle`, `image_edit/qwen_image_2_1_next_scene`, `image_edit/flux3_klein_angles`, `image_edit/flux3_klein_true_relight`, `image_edit/qwen_image_edit_2509_relight`, `image_edit/qwen_image_edit_2509_light_migration`, `image_edit/qwen_image_edit_2509_image_to_real`
- **Established Editors:** `image_edit/flux3_klein_edit` **`[seamless]`**, `image_edit/flux3_klein_distilled_edit` **`[seamless]`**, `image_edit/qwen_image_2_1_edit` **`[seamless]`**, `image_edit/qwen_image_2_1_turbo_edit` **`[seamless]`**, `image_edit/qwen_image_edit_2511` **`[seamless]`**, `image_edit/firered_image_edit_1_1` **`[seamless]`**, `image_edit/flux2_dev_edit` **`[seamless]`**, `image_edit/flux2_dev_turbo_edit` **`[seamless]`**, `image_edit/flux2_klein_9b_edit` **`[seamless]`**, `image_edit/flux2_klein_9b_base_edit` **`[seamless]`**, `image_edit/flux2_klein_4b_edit` **`[seamless]`**, `image_edit/flux2_klein_4b_base_edit` **`[seamless]`**, `image_edit/krea2_turbo_style_ref` **`[seamless]`**, `image_edit/longcat_image_edit` **`[seamless]`**, `image_edit/moss_image_edit` **`[seamless]`**

### Video Generation & Editing (`workflows/video/` — 40)
- **LTX-2.5 22B (Distilled, Dev, Temporal 2× FPS & 6 Official IC-LoRA VFX):** `video/ltx_2_5_t2v`, `video/ltx_2_5_i2v`, `video/ltx_2_5_flf2v`, `video/ltx_2_5_dev_t2v`, `video/ltx_2_5_dev_i2v`, `video/ltx_2_5_dev_flf2v`, `video/ltx_2_5_temporal_upscale_t2v`, `video/ltx_2_5_ic_lora_ingredients`, `video/ltx_2_5_ic_lora_layout_to_render`, `video/ltx_2_5_ic_lora_refine_details`, `video/ltx_2_5_ic_lora_clean_plate`, `video/ltx_2_5_ic_lora_alpha_gen`, `video/ltx_2_5_ic_lora_colorization`
- **MiniMax H3 / FastH3 / Pika H3 Flex (Native Audio+Video):** `video/minimax_h3_t2v`, `video/minimax_h3_i2v`, `video/minimax_h3_r2v`, `video/minimax_h3_i2v_continuation`, `video/minimax_h3_multiframe_ref`, `video/minimax_h3_fun_controlnet`, `video/fasth3_t2v`, `video/fasth3_i2v`, `video/fasth3_omniref_r2v`, `video/pika_h3_flex_t2v`, `video/pika_h3_flex_fl2va`, `video/pika_h3_flex_ref2va`
- **World Model, Hunyuan, Kandinsky & Wan General:** `video/fastpan2_world_model`, `video/hunyuan_video_1_5_720p_t2v`, `video/hunyuan_video_1_5_720p_i2v`, `video/kandinsky5_lite_t2v`, `video/kandinsky5_lite_i2v`, `video/wan_2_2_5b_ti2v`, `video/wan_2_2_14b_distilled_t2v`, `video/wan_2_2_14b_distilled_i2v`, `video/wan_2_2_14b_distilled_flf2v`
- **Specialty Video (Motion Transfer, Character Swap, Video Edit, Inpaint, Audio-Driven):** `video/wan_animate_2_distilled`, `video/scail_2_character_replacement`, `video/bernini_r_video_edit`, `video/void_video_inpainting`, `video/infinitetalk_audio_dubbing`, `video/wan_2_2_14b_s2v`

### Audio: Music, TTS, ASR, SFX, Foley & Stem Separation (`workflows/audio/` — 24)
- **Music Generation (`audio/music/` — 7):** `audio/music/ace_music_v1_flash`, `audio/music/yue2_text_to_music`, `audio/music/yue2_music_cover`, `audio/music/minimax_music_3`, `audio/music/stable_audio_3_medium`, `audio/music/ace_step_1_5_xl_turbo`, `audio/music/ace_step_1_5_xl_sft`
- **TTS, Voice Cloning & Voice Design (`audio/tts/` — 9):** `audio/tts/qwen3_custom_voice`, `audio/tts/qwen3_voice_clone`, `audio/tts/qwen3_voice_design`, `audio/tts/chatterbox_23lang`, `audio/tts/indextts_2_5`, `audio/tts/f5_v1`, `audio/tts/omnivoice`, `audio/tts/voxcpm2`, `audio/tts/fish_audio_s2_pro`
- **STT / ASR Transcription (`audio/asr/` — 3):** `audio/asr/qwen3`, `audio/asr/granite_speech`, `audio/asr/whisper_large_v3_turbo`
- **SFX & Ambience (`audio/sfx/` — 2):** `audio/sfx/moss_soundeffect_v2`, `audio/sfx/tangoflux`
- **Video-to-Audio Foley (`audio/v2a/` — 2):** `audio/v2a/mmaudio_44k`, `audio/v2a/hunyuanvideo_foley`
- **Stem Separation (`audio/stems/` — 1):** `audio/stems/htdemucs`

### 3D Meshes & Gaussian Splats (`workflows/3d/` — 10)
- `3d/pixal3d_trellis2_image_to_3d`, `3d/pixal3d_multiview_to_3d`, `3d/direct3d_v3_1_1`, `3d/ultratex_texture_3d`, `3d/idol_image_to_splat`, `3d/triposplat_image_to_splat`, `3d/sam3d_body_video_to_mesh`, `3d/moge_perspective_to_mesh`, `3d/moge_panorama_to_mesh`, `3d/hunyuan3d_2_1_image_to_3d`

### PBR Materials (`workflows/pbr/` — 2)
- `pbr/comfy_tatami_i2mat`, `pbr/comfy_tatami_t2mat`

### Utilities & Vision (`workflows/utilities/` — 28)
- **Super-Resolution, Restoration & Face Detailing:** `utilities/seedvr2_7b_image_upscale`, `utilities/seedvr2_3b_image_upscale`, `utilities/seedvr2_3b_video_upscale`, `utilities/relayvsr_2x_video_upscale`, `utilities/relayvsr_4x_video_upscale`, `utilities/kandinsky_imagesr_2_0`, `utilities/pid_latent_upscale`, `utilities/iris_3b_upscale_4x`, `utilities/face_detailer`
- **Frame Interpolation:** `utilities/film_frame_interpolation`
- **Background Removal:** `utilities/birefnet`, `utilities/birefnet_hr`, `utilities/birefnet_hr_matting`, `utilities/birefnet_v2`, `utilities/birefnet_v2_lite`, `utilities/birefnet_v2_hrsod`, `utilities/rmbg3_remove_background`
- **Segmentation, Geometry, Pose & Decomposition:** `utilities/sam3_image_segment`, `utilities/sam3_video_segment`, `utilities/wevisone_vl_image_segment`, `utilities/moge3_geometry_estimation`, `utilities/iris_3b_depth`, `utilities/sdpose_image_pose`, `utilities/sdpose_video_pose`, `utilities/marigold_v2_depth`, `utilities/marigold_v2_normal`, `utilities/marigold_v2_albedo`, `utilities/qwen_image_layered`

### Vision-LLM & Text Generation (`workflows/llm/` — 4)
- `llm/qwen3vl_text_gen`, `llm/gemma4_text_gen`, `llm/qwen3_5_text_gen`, `llm/qwen3_text_gen`

## License

[MIT](LICENSE)
