#!/usr/bin/env python3
import json
import os
import re

with open("scripts/en.json", "r", encoding="utf-8") as f:
    en = json.load(f)

# Helper function to validate lengths
def validate_meta(loc: str, title: str, desc: str):
    assert len(title) <= 60, f"[{loc}] seoTitle too long: {len(title)} chars: {title}"
    assert len(desc) <= 155, f"[{loc}] seoDescription too long: {len(desc)} chars: {desc}"

print("Script template ready.")
