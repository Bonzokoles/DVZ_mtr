# OpenAI DALL-E — Integration Guide

## Autentykacja

- **Zmienna**: `OPENAI_API_KEY`
- **Nagłówek**: `Authorization: Bearer $OPENAI_API_KEY`
- **Źródło klucza**: https://platform.openai.com/api-keys

## Endpoint

```
POST https://api.openai.com/v1/images/generations
```

### Generacja

```bash
curl -X POST https://api.openai.com/v1/images/generations \
  -H "Authorization: Bearer $OPENAI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "dall-e-3",
    "prompt": "a red apple on white background",
    "n": 1,
    "size": "1024x1024",
    "response_format": "b64_json"
  }'
# -> { "data": [{ "b64_json": "..." }] }
```

## Modele

| Model | Outputy | Seed | Negative prompt | Uwaga |
|---|---|---|---|---|
| `gpt-image-1.5` | do 4 | ❌ | ❌ | flagowy — najlepszy realizm |
| `gpt-image-1` | do 4 | ❌ | ❌ | mocny realizm |
| `gpt-image-1-mini` | do 4 | ❌ | ❌ | najtaniej (~$0.01) |
| `gpt-image-2.5-sunburst` | do 4 | ❌ | ❌ | najnowszy |
| `gpt-image-2.5-flare` | do 4 | ❌ | ❌ | najnowszy |
| `chatgpt-image-latest` | do 4 | ❌ | ❌ | alias „latest" |
| `dall-e-3` | 1 | ❌ | ❌ | legacy |
| `dall-e-2` | do 4 | ❌ | ❌ | legacy |

### Parametry różnią się między rodzinami

- **`gpt-image-*` / `chatgpt-image-*`** — zwracają **zawsze `b64_json`**. **Nie wolno** wysyłać
  `response_format` (→ 400) ani rozmiarów DALL·E. Rozmiary: `1024x1024`, `1536x1024` (landscape),
  `1024x1536` (portrait). Opcjonalnie `quality`: `low | medium | high`.
- **`dall-e-3` / `dall-e-2`** — wymagają `response_format: "b64_json"` (albo `url`). Rozmiary:
  `1024x1024`, `1792x1024`, `1024x1792`. `dall-e-3` → tylko `n=1`.

```bash
# gpt-image — bez response_format
curl -X POST https://api.openai.com/v1/images/generations \
  -H "Authorization: Bearer $OPENAI_API_KEY" -H "Content-Type: application/json" \
  -d '{"model":"gpt-image-1.5","prompt":"photo of a red apple","size":"1024x1024","quality":"low","n":1}'
```

Implementacja: `services/providerEngine.ts`, gałąź `provider === 'openai'`.

## Lokalne modele

OpenAI nie ma self-host. Lokalnie użyj A1111/ComfyUI — patrz `../local/README.md`.

## Verified endpoints

| Komenda | Status |
|---|---|
| klucz `OPENAI_API_KEY` obecny w `.env.local` | potwierdzony (164 znaki, `sk-proj…`) |
| `GET /v1/models` — dostęp do modeli obrazu | 200 (gpt-image-1 / 1.5 / mini / 2.5 / chatgpt-image-latest) |
| `POST /v1/images/generations` · `gpt-image-1-mini` 1024×1024 `quality=low` | 200, fotorealistyczny PNG (b64_json, ~1,79 MB, 9,7 s) |
