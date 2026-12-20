# ComfyUI API Client

A Node.js CLI for running batches of text-to-image, image-editing, seamless texture, and utility workflows against a local or remote [ComfyUI](https://github.com/comfyanonymous/ComfyUI) server. It includes ready-to-run workflow templates organized by task category, tracks generation progress over WebSocket, and saves images in the format named by each input record.

## Requirements

- Node.js 18 or later
- A running ComfyUI server (`v0.49.0+` for native `--tiling` seamless tiling) with the models required by the selected workflow

By default, the client connects to `http://127.0.0.1:8188`.

## Install

```bash
npm install
```

## Run a Workflow

Workflows are organized under `workflows/` by task category (`t2i/`, `image_edit/`, `utilities/`) and selected with `--workflow <category>/<name>`:

```bash
npm start -- \
  --workflow t2i/z_image_turbo \
  --input input.json \
  --width 1024 \
  --height 1024 \
  --steps 8 \
  --cfg 1.0 \
  --image-quality 95
```

### Seamless Repeating Textures (`--tiling`)

Pass `--tiling` (or `--tiling both|x|y|none`) to splice ComfyUI `v0.49.0`'s native `SeamlessTiling` and `SeamlessTilingVAE` nodes into any supported `t2i/*` or `image_edit/*` workflow (zero custom nodes required):

```bash
# 2D repeating texture (both X and Y axes; bare --tiling equals --tiling both)
npm start -- \
  --workflow t2i/flux3_klein_distilled \
  --input textures.json \
  --tiling both \
  --steps 16 \
  --cfg 1.0

# Horizontal-only seamless wrap (trim sheet / horizon)
npm start -- \
  --workflow image_edit/qwen_image_2_1_turbo_edit \
  --input edit_textures.json \
  --tiling x
```

Requesting `--tiling` on a workflow whose model does not support native seamless tiling fails fast with a list of supported workflows.

Generated files are written to `output/` by default. Existing output files are skipped, so the same batch can be resumed safely after an interruption.

## Input Format

Pass a JSON file containing an array of records. Either `name` or `filename` must be provided (or `image` basename is used for image-input workflows).

### Text-to-Image (`t2i/*`)

`prompt` is required. `negative_prompt`, `width`, `height`, `cfg`, `steps`, and `tiling` (`"both"`, `"x"`, `"y"`, `"none"`) are optional per-record overrides:

```json
[
  {
    "filename": "cobblestone.png",
    "prompt": "Seamless tileable texture, flat top-down orthographic view of weathered cobblestone pavement with moss in the crevices, even soft diffused lighting, no vignette",
    "tiling": "both",
    "cfg": 1.0,
    "steps": 8
  },
  {
    "name": "Forest trail",
    "prompt": "A forest trail in the morning mist"
  }
]
```

When `filename` is omitted, text-to-image and image-edit workflows create a `.jpg` filename from `name` (or input image basename). Use a `.png`, `.jpg`, `.jpeg`, `.webp`, or `.gif` filename to select the output format. JPG and WebP output use `--image-quality`; PNG output is saved directly from ComfyUI.

### Image Editing (`image_edit/*`)

Each record requires both `image` (path to a local image file, resolved relative to the input JSON file's directory with a fallback to the current working directory) and `prompt`. `negative_prompt`, `filename`, `name`, `width`, `height`, `steps`, `cfg`, and `tiling` are optional:

```json
[
  {
    "image": "photos/brick-wall.jpg",
    "filename": "brick-wall-seamless.png",
    "prompt": "Turn this into a clean flat top-down seamless repeating brick texture with even diffused lighting",
    "tiling": "both"
  }
]
```

### Background Removal (`utilities/birefnet*`)

Each record requires `image`. `filename`, `name`, `resolution`, and `expand` are optional:

```json
[
  {
    "image": "photos/portrait.jpg"
  },
  {
    "image": "photos/product.png",
    "filename": "product-cutout.webp",
    "resolution": 2048,
    "expand": -1
  }
]
```

Each input image is uploaded to ComfyUI (`input/comfyui-api-client/`, overwrite enabled). When `filename` and `name` are omitted, `utilities/birefnet*` workflows default to `<input-basename>.png` to preserve RGBA transparency.

## Available Workflows

Workflows marked with **`[seamless]`** natively support `--tiling both|x|y|none` via ComfyUI `v0.49.0`'s built-in `SeamlessTiling` + `SeamlessTilingVAE` nodes.

### Text-to-Image (`workflows/t2i/`)

- `t2i/anima_base_v1` (Anima-Base 1.0 `bf16`)
- `t2i/anima_turbo_v1` (Anima-Base 1.0 + Turbo LoRA v0.2)
- `t2i/boogu_image_0_1_turbo` (Boogu-Image 0.1 Turbo `int8_convrot`)
- `t2i/ernie_image` (ERNIE-Image Base `bf16`)
- `t2i/ernie_image_turbo` (ERNIE-Image Turbo 8-Step `bf16`)
- `t2i/fibo2_dev` (Bria Fibo 2.0 Dev `int8_convrot`)
- `t2i/fibo2_turbo` (Bria Fibo 2.0 + 4-Step Turbo LoRA `int8_convrot`)
- `t2i/flux1_dev` (FLUX.1 Dev) **`[seamless]`**
- `t2i/flux1_schnell` (FLUX.1 Schnell 4-Step) **`[seamless]`**
- `t2i/flux2_dev` (FLUX.2 Dev Base) **`[seamless]`**
- `t2i/flux2_dev_turbo` (FLUX.2 Dev + Flux2TurboComfyv2 LoRA) **`[seamless]`**
- `t2i/flux2_klein_4b` (FLUX.2 Klein 4B Distilled) **`[seamless]`**
- `t2i/flux2_klein_4b_base` (FLUX.2 Klein 4B Base) **`[seamless]`**
- `t2i/flux2_klein_9b` (FLUX.2 Klein 9B Distilled) **`[seamless]`**
- `t2i/flux2_klein_9b_base` (FLUX.2 Klein 9B Base) **`[seamless]`**
- `t2i/flux3_klein` (FLUX.3 Image Klein Base `int8_convrot`) **`[seamless]`**
- `t2i/flux3_klein_distilled` (FLUX.3 Image Klein Distilled `int8_convrot`) **`[seamless]`**
- `t2i/hidream_o1` (HiDream-O1-Image Full)
- `t2i/hidream_o1_dev` (HiDream-O1-Image Dev `fp8_scaled`)
- `t2i/ideogram4` (Ideogram 4.0 `int8_convrot`) **`[seamless]`**
- `t2i/krea2_turbo` (Krea 2 Turbo `int8_convrot`) **`[seamless]`**
- `t2i/lens` (Lens Base `bf16`)
- `t2i/lens_turbo` (Lens Turbo 4-Step `bf16`)
- `t2i/longcat_image` (LongCat-Image `bf16`) **`[seamless]`**
- `t2i/mage_flow` (Mage-Flow Base `int8_convrot`)
- `t2i/mage_flow_turbo` (Mage-Flow Turbo `int8_convrot`)
- `t2i/ming_image_0_1_design` (Ming-Image-0.1-Design `int8_convrot`)
- `t2i/moss_image` (MOSS-Image SFT `int8_convrot`) **`[seamless]`**
- `t2i/moss_image_8steps_dmd` (MOSS-Image SFT + 8-Steps DMD LoRA) **`[seamless]`**
- `t2i/qwen_image_2_1` (Qwen-Image-2.1 Base `int8_convrot`) **`[seamless]`**
- `t2i/qwen_image_2_1_turbo` (Qwen-Image-2.1 Turbo 4-Step `int8_convrot`) **`[seamless]`**
- `t2i/qwen_image_2512` (Qwen-Image-2512 Base) **`[seamless]`**
- `t2i/qwen_image_2512_lightning` (Qwen-Image-2512 + 4-Step Lightning LoRA) **`[seamless]`**
- `t2i/sd3_5_large_distilled` (Stable Diffusion 3.5 Large)
- `t2i/sensenova_u1_5` (SenseNova-U1.5-8B-MoT `int8_convrot`)
- `t2i/sensenova_u1_5_turbo` (SenseNova-U1.5-8B-MoT + 8-Step LoRA `int8_convrot`)
- `t2i/z_image` (Z-Image Base `int8_convrot`) **`[seamless]`**
- `t2i/z_image_turbo` (Z-Image-Turbo `int8_convrot`) **`[seamless]`**

### Image Editing & Style Reference (`workflows/image_edit/`)

All 15 single-image edit workflows support both normal editing and seamless tiling via `--tiling`:

- `image_edit/firered_image_edit_1_1` (FireRed-Image-Edit 1.1 + 8-Step Lightning LoRA) **`[seamless]`**
- `image_edit/flux2_dev_edit` (FLUX.2 Dev Base Image Edit) **`[seamless]`**
- `image_edit/flux2_dev_turbo_edit` (FLUX.2 Dev + Turbo v2 LoRA Image Edit) **`[seamless]`**
- `image_edit/flux2_klein_4b_base_edit` (FLUX.2 Klein 4B Base Image Edit) **`[seamless]`**
- `image_edit/flux2_klein_4b_edit` (FLUX.2 Klein 4B Distilled Image Edit) **`[seamless]`**
- `image_edit/flux2_klein_9b_base_edit` (FLUX.2 Klein 9B Base Image Edit) **`[seamless]`**
- `image_edit/flux2_klein_9b_edit` (FLUX.2 Klein 9B Distilled Image Edit) **`[seamless]`**
- `image_edit/flux3_klein_distilled_edit` (FLUX.3 Image Klein Distilled Edit `int8_convrot`) **`[seamless]`**
- `image_edit/flux3_klein_edit` (FLUX.3 Image Klein Base Edit `int8_convrot`) **`[seamless]`**
- `image_edit/krea2_turbo_style_ref` (Krea 2 Turbo + Style Reference LoRA) **`[seamless]`**
- `image_edit/longcat_image_edit` (LongCat-Image Edit `bf16`) **`[seamless]`**
- `image_edit/moss_image_edit` (MOSS-Image SFT + Edit LoRA `int8_convrot`) **`[seamless]`**
- `image_edit/qwen_image_2_1_edit` (Qwen-Image-2.1 Base Edit `int8_convrot`) **`[seamless]`**
- `image_edit/qwen_image_2_1_turbo_edit` (Qwen-Image-2.1 Turbo 4-Step Edit `int8_convrot`) **`[seamless]`**
- `image_edit/qwen_image_edit_2511` (Qwen-Image-Edit-2511 + 4-Step Lightning LoRA `int8_convrot`) **`[seamless]`**

### Utilities — Background Removal (`workflows/utilities/`)

- `utilities/birefnet` (BiRefNet v1 General, 1024px — MIT)
- `utilities/birefnet_hr` (BiRefNet v1 HR, 2048px — MIT)
- `utilities/birefnet_hr_matting` (BiRefNet v1 HR-Matting, 2048px — MIT)
- `utilities/birefnet_v2` (BiRefNet v2 DIS5K `bf16`, 1024px — `dinov3-license`)
- `utilities/birefnet_v2_lite` (BiRefNet v2 Lite DIS5K `bf16`, 1024px — `dinov3-license`)
- `utilities/birefnet_v2_hrsod` (BiRefNet v2 HRSOD `bf16`, 2048px — `dinov3-license`)

Each workflow has a matching `.json` template alongside its `.js` module in `workflows/<category>/`. Ensure its model dependencies are installed in your ComfyUI instance before running it.

## Options

| Option | Default | Description |
| --- | --- | --- |
| `--workflow <category/name>` | Required | Workflow module path under `workflows/`, without `.js` (e.g., `t2i/z_image_turbo`, `image_edit/qwen_image_2_1_turbo_edit`, `utilities/birefnet`). |
| `--input <file>` | Required | JSON array of prompt/edit/image records. |
| `--tiling [both\|x\|y\|none]` | `none` | Native ComfyUI `v0.49.0` seamless tiling mode (bare `--tiling` = `both`). Can be overridden per record with `"tiling"`. Fails fast if the selected workflow does not support native seamless tiling. |
| `--api <url>` | `http://127.0.0.1:8188` | ComfyUI HTTP endpoint. Overrides `COMFY_URL`. |
| `--api-key <key>` | `COMFY_API_KEY` | Bearer token sent to the ComfyUI HTTP and WebSocket APIs. |
| `--output <directory>` | `output/` | Directory for generated images. |
| `--width <number>` | `1024` | Generated image width. |
| `--height <number>` | `1024` | Generated image height. |
| `--steps <number>` | Workflow default or `30` | Default sampling steps; individual records can override it. |
| `--cfg <number>` | Workflow default or `4.0` | Default CFG / guidance scale; individual records can override it. |
| `--resolution <number>` | Workflow default (`1024` / `2048`) | Background-removal inference resolution (multiple of 32 in `256..4096`); individual records can override it. |
| `--expand <number>` | `0` | Mask grow (`+`) / shrink (`-`) in pixels for background-removal workflows; individual records can override it. |
| `--image-quality <number>` | `95` | JPG and WebP quality. |

## Remote ComfyUI Example

```bash
COMFY_URL="https://comfy.example.com" \
COMFY_API_KEY="your-api-token" \
npm start -- --workflow t2i/z_image_turbo --input prompts.json --tiling both --output generated
```

## License

[MIT](LICENSE)
