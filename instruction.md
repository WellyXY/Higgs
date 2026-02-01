# 圖片與視頻生成 API

## 圖片生成

**端點：** `POST /api/v1/generate/direct`

```bash
curl -X POST "http://localhost:8000/api/v1/generate/direct" \
  -H "Content-Type: application/json" \
  -d '{
    "character_id": "your-character-id",
    "prompt": "a beautiful woman in a coffee shop, warm lighting",
    "aspect_ratio": "9:16"
  }'
```

**長寬比：**
- `9:16` → 1024 x 1820
- `1:1` → 1024 x 1024
- `16:9` → 1820 x 1024

---

## 視頻生成

**端點：** `POST /api/v1/animate/generate`

```bash
curl -X POST "http://localhost:8000/api/v1/animate/generate" \
  -H "Content-Type: application/json" \
  -d '{
    "image_id": "your-image-id",
    "image_url": "/uploads/abc123",
    "character_id": "your-character-id",
    "prompt": "the woman slowly turns her head and smiles"
  }'
```

---

## 環境變數

```bash
# 圖片生成 (Seedream)
SEEDREAM_API_KEY=your-key
SEEDREAM_SERVER_URL=https://ark.ap-southeast.bytepluses.com/api/v3
SEEDREAM_MODEL=seedream-4-5-251128

# 視頻生成 (Parrot)
PARROT_API_KEY=your-key
PARROT_API_URL=https://parrot.pika.art/api/v1/generate/v0
```
