#!/usr/bin/env python3
import json
import os

with open("scripts/en.json", "r", encoding="utf-8") as f:
    en = json.load(f)

# Helper to format TS file
def format_ts_file(loc_code: str, data: dict) -> str:
    content = f'import type {{ FreelanceLocaleBundle }} from "./types";\n\n'
    content += f'export const {loc_code}: FreelanceLocaleBundle = '
    content += json.dumps(data, ensure_ascii=False, indent=2)
    content += ';\n'
    return content

print("Helper ready.")
