#!/usr/bin/env python3
"""构建 THE_UNKNOWN_WORLD.html 单文件离线版。

内联 world/learn/guide 样式与脚本、marked、atlas.json、learning.json 与 11 份研究文档；file:// 直接打开即可运行。
"""
import json
import pathlib

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent

def main():
    html = (HERE / "index.html").read_text(encoding="utf-8")
    css = (HERE / "world.css").read_text(encoding="utf-8")
    lcss = (HERE / "learn.css").read_text(encoding="utf-8")
    gcss = (HERE / "guide.css").read_text(encoding="utf-8")
    jslib = (ROOT / "assets/marked.min.js").read_text(encoding="utf-8")
    learn = (HERE / "learn.js").read_text(encoding="utf-8")
    guide = (HERE / "guide.js").read_text(encoding="utf-8")
    app = (HERE / "world.js").read_text(encoding="utf-8")
    atlas = (ROOT / "data/atlas.json").read_text(encoding="utf-8").strip()
    meta = json.loads(atlas)
    ldata = (HERE / "learning.json").read_text(encoding="utf-8").strip()
    docs = {e["file"]: (ROOT / "research" / e["file"]).read_text(encoding="utf-8")
            for e in meta["meta"]["docIndex"]}
    assert len(docs) == len(meta["meta"]["docIndex"])

    def safe(s):
        return s.replace("</", "<\\/")

    html = html.replace('<link rel="stylesheet" href="world.css?v=1">', f"<style>\n{css}\n</style>")
    html = html.replace('<link rel="stylesheet" href="learn.css?v=1">', f"<style>\n{lcss}\n</style>")
    html = html.replace('<link rel="stylesheet" href="guide.css?v=1">', f"<style>\n{gcss}\n</style>")
    html = html.replace('<script src="../assets/marked.min.js"></script>', f"<script>\n{jslib}\n</script>")
    html = html.replace('<script src="learn.js"></script>', f"<script>\n{learn}\n</script>")
    html = html.replace('<script src="guide.js"></script>', f"<script>\n{guide}\n</script>")
    html = html.replace('<script src="world.js"></script>',
        "<script>\n"
        f"window.ATLAS_DATA = {safe(atlas)};\n"
        f"window.RESEARCH_DOCS = {safe(json.dumps(docs, ensure_ascii=False))};\n"
        f"window.LEARNING_DATA = {safe(ldata)};\n"
        "</script>\n"
        f"<script>\n{app}\n</script>")
    out = ROOT / "THE_UNKNOWN_WORLD.html"
    out.write_text(html, encoding="utf-8")
    print(f"OK {out} ({out.stat().st_size/1024:.0f} KB, docs={len(docs)})")

if __name__ == "__main__":
    main()
