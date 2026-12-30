#!/usr/bin/env python3
"""Extract clean Unicode Devanagari/English text from PDF pages using Gemini multimodal OCR.

Uses only PyPDF2 (already installed) and Python standard library.
Reads GEMINI_API_KEY from the environment or the repo root .env file.
"""

import argparse
import base64
import io
import json
import os
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

from PyPDF2 import PdfReader, PdfWriter

DEFAULT_MODEL = "gemini-helium"
DEFAULT_THINKING_LEVEL = "MINIMAL"
TIMEOUT_SECONDS = 120


def load_env_key(key_name: str) -> str:
    value = os.environ.get(key_name, "").strip()
    if value:
        return value

    env_path = Path(__file__).resolve().parent.parent / ".env"
    if env_path.exists():
        for raw_line in env_path.read_text(encoding="utf-8").splitlines():
            line = raw_line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, v = line.split("=", 1)
            if k.strip() == key_name:
                return v.strip().strip('"').strip("'")
    return ""


def slice_pdf_bytes(reader: PdfReader, start_page: int, end_page: int) -> bytes:
    """Slice 1-indexed inclusive page range into an in-memory PDF."""
    writer = PdfWriter()
    for page_num in range(start_page, end_page + 1):
        writer.add_page(reader.pages[page_num - 1])
    buf = io.BytesIO()
    writer.write(buf)
    return buf.getvalue()


def extract_batch(
    pdf_bytes: bytes,
    start_page: int,
    end_page: int,
    book_title: str,
    api_key: str,
    model: str,
) -> list[dict]:
    page_count = end_page - start_page + 1
    prompt = (
        f"You are transcribing pages from the scripture PDF '{book_title}'. "
        f"This PDF chunk contains exactly {page_count} page(s), corresponding to PDF page numbers "
        f"{start_page} through {end_page} in order.\n\n"
        "Transcribe EVERY word accurately into clean Unicode Devanagari (for Nepali/Hindi/Sanskrit) "
        "and/or English/IAST transliteration. Do NOT summarize, translate, or omit verses, headings, "
        "or footnotes. Ignore decorative watermarks and repeated page headers/footers if empty.\n\n"
        "Return ONLY a valid JSON array with one object per page in order:\n"
        '[{"page": <pdf_page_number>, "printed_page": "<printed page number or null>", "text": "<full clean Unicode text>"}]'
    )

    payload = {
        "contents": [
            {
                "parts": [
                    {
                        "inlineData": {
                            "mimeType": "application/pdf",
                            "data": base64.b64encode(pdf_bytes).decode("ascii"),
                        }
                    },
                    {"text": prompt},
                ]
            }
        ],
        "generationConfig": {
            "temperature": 0.1,
            "maxOutputTokens": 16384,
            "responseMimeType": "application/json",
            "thinkingConfig": {
                "thinkingLevel": os.environ.get("GEMINI_THINKING_LEVEL", DEFAULT_THINKING_LEVEL),
            },
        },
    }

    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "x-goog-api-key": api_key,
        },
        method="POST",
    )

    last_error = None
    for attempt in range(1, 5):
        try:
            with urllib.request.urlopen(req, timeout=TIMEOUT_SECONDS) as resp:
                body = json.loads(resp.read().decode("utf-8"))
                break
        except urllib.error.HTTPError as err:
            detail = err.read().decode("utf-8", errors="replace")
            if err.code in (429, 500, 502, 503, 504) and attempt < 4:
                wait = attempt * 5
                print(f"  HTTP {err.code}, retrying in {wait}s (attempt {attempt}/4)...", flush=True)
                time.sleep(wait)
                last_error = RuntimeError(f"Gemini API HTTP {err.code}: {detail}")
                continue
            raise RuntimeError(f"Gemini API HTTP {err.code}: {detail}") from err
    else:
        raise last_error

    parts = body.get("candidates", [{}])[0].get("content", {}).get("parts", [])
    text = "".join(
        p.get("text", "") for p in parts if isinstance(p.get("text"), str) and not p.get("thought")
    ).strip()
    if not text:
        raise RuntimeError(f"Gemini returned empty text: {json.dumps(body)[:500]}")

    parsed = json.loads(text)
    if not isinstance(parsed, list):
        raise RuntimeError(f"Expected JSON array from Gemini, got: {type(parsed).__name__}")

    results = []
    for idx, item in enumerate(parsed):
        expected_page = start_page + idx
        results.append(
            {
                "book": book_title,
                "page": item.get("page", expected_page),
                "printed_page": item.get("printed_page"),
                "text": str(item.get("text", "")).strip(),
            }
        )
    return results


def main() -> int:
    parser = argparse.ArgumentParser(description="Extract clean Unicode text from PDF pages via Gemini.")
    parser.add_argument("--pdf", required=True, help="Path to the PDF file")
    parser.add_argument("--book", required=True, help="Book title stored on each chunk")
    parser.add_argument("--start", type=int, default=1, help="First PDF page (1-indexed, inclusive)")
    parser.add_argument("--end", type=int, default=None, help="Last PDF page (1-indexed, inclusive)")
    parser.add_argument("--batch-size", type=int, default=3, help="Pages per Gemini API call (default: 3)")
    parser.add_argument("--model", default=os.environ.get("GEMINI_MODEL", DEFAULT_MODEL))
    parser.add_argument("--out", required=True, help="Output JSON file path")
    parser.add_argument("--dry-run", action="store_true", help="Slice PDF and report sizes without calling Gemini")
    args = parser.parse_args()

    pdf_path = Path(args.pdf)
    if not pdf_path.exists():
        print(f"Error: PDF not found: {pdf_path}", file=sys.stderr)
        return 1

    reader = PdfReader(str(pdf_path))
    total_pages = len(reader.pages)
    start_page = max(1, args.start)
    end_page = min(total_pages, args.end if args.end is not None else total_pages)
    if start_page > end_page:
        print(f"Error: Invalid page range {start_page}..{end_page} (total {total_pages})", file=sys.stderr)
        return 1

    out_path = Path(args.out)
    out_path.parent.mkdir(parents=True, exist_ok=True)

    existing: dict[int, dict] = {}
    if out_path.exists():
        for entry in json.loads(out_path.read_text(encoding="utf-8")):
            if isinstance(entry, dict) and isinstance(entry.get("page"), int):
                existing[entry["page"]] = entry

    if args.dry_run:
        pdf_bytes = slice_pdf_bytes(reader, start_page, end_page)
        print(
            f"Dry run OK: {pdf_path.name} ({total_pages} total pages), "
            f"range {start_page}-{end_page} -> {len(pdf_bytes)} bytes"
        )
        return 0

    api_key = load_env_key("GEMINI_API_KEY")
    if not api_key:
        print("Error: GEMINI_API_KEY not found in environment or .env", file=sys.stderr)
        return 1

    page = start_page
    while page <= end_page:
        batch_end = min(page + args.batch_size - 1, end_page)
        needed = [p for p in range(page, batch_end + 1) if p not in existing]
        if not needed:
            print(f"Skipping pages {page}-{batch_end} (already extracted)")
            page = batch_end + 1
            continue

        print(f"Extracting {args.book}: pages {page}-{batch_end}...", flush=True)
        t0 = time.time()
        pdf_bytes = slice_pdf_bytes(reader, page, batch_end)
        batch_results = extract_batch(pdf_bytes, page, batch_end, args.book, api_key, args.model)
        for item in batch_results:
            existing[item["page"]] = item

        ordered = [existing[k] for k in sorted(existing)]
        out_path.write_text(json.dumps(ordered, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(f"  Saved {len(batch_results)} page(s) in {time.time() - t0:.1f}s -> {out_path}", flush=True)
        page = batch_end + 1

    print(f"Done! Total pages in {out_path}: {len(existing)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
