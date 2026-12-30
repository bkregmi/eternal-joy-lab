# Ask Guru AWS Lambda

Zero-dependency Node.js Lambda handler (`index.mjs`) for the **Ask Guru** chat in `src/components/chakra/SadhanaChat.tsx`. Compatible with both **API Gateway HTTP API (v2)** and **Lambda Function URLs**.

## 1. Package the function

```bash
cd lambda/ask-guru
zip -j ask-guru.zip index.mjs package.json
```

## 2. Create the Lambda function

1. In AWS Lambda (`us-east-1`, matching your existing API), create a function named `ask-guru`.
2. Runtime: **Node.js 22.x** (or 24.x), Architecture: `arm64` or `x86_64`.
3. Upload `ask-guru.zip` (handler: `index.handler`).
4. Under **Configuration → General configuration**, set **Timeout** to `30 seconds`.
5. Under **Configuration → Environment variables**, set:
   - `GEMINI_API_KEY`: your Google AI Studio Gemini API key (keep it only in Lambda, never in `.env` or the React/S3 build)
   - `GEMINI_MODEL` *(optional)*: defaults to `gemini-helium`
   - `GEMINI_THINKING_LEVEL` *(optional)*: defaults to `MINIMAL` (`MINIMAL`, `LOW`, `MEDIUM`, `HIGH`, `XHIGH`)
   - `ALLOWED_ORIGINS` *(recommended)*: comma-separated origins, e.g. `https://your-domain.com,http://localhost:3000`
     - Leave unset only while initially testing with `curl`.
     - If you expose it strictly behind CloudFront on the same origin, set it to `https://your-domain.com` (plus `http://localhost:3000` if testing locally).
6. *(Recommended)* Set a low **Reserved concurrency** or API Gateway throttling limit to guard your Gemini API quota.

## 3. Expose it over HTTPS

Pick one:

- **Option A — Reuse your existing API Gateway HTTP API (simplest):**
  - Add a `POST /guru` route pointing to the `ask-guru` Lambda (payload format `2.0`).
  - Add an `OPTIONS /guru` route pointing to the same Lambda, **and leave API Gateway CORS disabled** so CORS headers come from one place (avoiding duplicate headers).
  - Endpoint URL: `https://<api-id>.execute-api.us-east-1.amazonaws.com/guru`
- **Option B — Lambda Function URL:**
  - Create a Function URL with Auth type `NONE`.
  - Leave Function URL CORS disabled so the Lambda handler's `ALLOWED_ORIGINS` logic handles CORS without duplicate headers.
- **Option C — Same-origin via CloudFront (best for production):**
  - Point a new CloudFront origin to Option A or B and add a behavior for path pattern `/api/guru` with:
    - Allowed HTTP methods: `GET, HEAD, OPTIONS, PUT, POST, PATCH, DELETE`
    - Cache policy: `CachingDisabled`
    - Origin request policy: `AllViewerExceptHostHeader`
  - Then set `GURU_API_URL` to `/api/guru` (no cross-origin requests at all).

## 4. Test the endpoint

```bash
curl -X POST "$GURU_API_URL" \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"role":"user","content":"What is the difference between Prana and mind?"}]}'
```

Expected response:

```json
{"content":"..."}
```

## 5. Wire it into the frontend

- **Local dev:** add to the repo root `.env` and restart `npm start`:
  ```env
  REACT_APP_GURU_API_URL=https://your-endpoint-url
  ```
- **Production (GitHub Actions → S3):** in GitHub → **Settings → Environments → `production` → Variables**, set `GURU_API_URL` to the endpoint URL (or `/api/guru` for Option C) and re-run the deploy workflow.
