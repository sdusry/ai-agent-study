"""The section IDs and figure coordinates refer to this exact edition."""
import hashlib
import os
from pathlib import Path

BOOK = Path(os.environ.get("PDF", "book/AI-Agents-in-Depth-zh-CN.pdf"))
BOOK_SHA256 = "f049b291a569e7e47955a756507a2866b73d5fac2cbf2ce64849335873ada850"
OUTPUT = Path("深入理解 AI Agent · 学习版.html")


def check_edition():
    if hashlib.sha256(BOOK.read_bytes()).hexdigest() != BOOK_SHA256:
        raise SystemExit("PDF 版本不匹配。请使用仓库 book/ 下的中文 v3.0 原书。")
