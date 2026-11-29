#!/usr/bin/env python3
"""构建 UniPat Interactive Knowledge Atlas 单文件离线版。

把 CSS、JS、数据（atlas.json）与全部研究文档（research/*.md）内联进一个
自包含 HTML（UniPat_Atlas_Offline.html），可通过 file:// 直接打开，
无需任何本地服务。构建脚本依赖 js/app.js 中的 window.ATLAS_DATA /
window.RESEARCH_DOCS 内嵌数据支持。

用法：python3 tools/build_standalone.py
"""
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent

def main():
    index = (ROOT / "index.html").read_text(encoding="utf-8")
    theme = (ROOT / "assets/shuamone-theme.css").read_text(encoding="utf-8")
    appcss = (ROOT / "assets/app.css").read_text(encoding="utf-8")
    marked = (ROOT / "assets/marked.min.js").read_text(encoding="utf-8")
    appjs = (ROOT / "js/app.js").read_text(encoding="utf-8")
    atlas = (ROOT / "data/atlas.json").read_text(encoding="utf-8")

    docs = {}
    meta = json.loads(atlas)
    for entry in meta["meta"]["docIndex"]:
        f = entry["file"]
        docs[f] = (ROOT / "research" / f).read_text(encoding="utf-8")
    assert len(docs) == len(meta["meta"]["docIndex"]), "docIndex 与 research/ 文件不一致"

    # JSON 字符串安全嵌入 <script>：转义 </script> 防止提前闭合
    def js_safe(s: str) -> str:
        return s.replace("</", "<\\/")

    docs_js = json.dumps(docs, ensure_ascii=False).replace("</", "<\\/")
    atlas_js = atlas.strip().replace("</", "<\\/")

    # 用内联样式替换 <link>，用内联脚本替换 <script src>
    html = index
    html = html.replace(
        '<link rel="stylesheet" href="assets/shuamone-theme.css?v=1">',
        f"<style>\n{theme}\n</style>")
    html = html.replace(
        '<link rel="stylesheet" href="assets/app.css?v=1">',
        f"<style>\n{appcss}\n</style>")
    html = html.replace(
        '<script src="assets/marked.min.js"></script>',
        f"<script>\n{marked}\n</script>")
    html = html.replace(
        '<script src="js/app.js"></script>',
        "<script>\n"
        f"window.ATLAS_DATA = {atlas_js};\n"
        f"window.RESEARCH_DOCS = {docs_js};\n"
        "</script>\n"
        f"<script>\n{appjs}\n</script>")

    # 校验：不再依赖外部本地资源（剔除注释后只检查真实 link/script 标签）
    stripped = re.sub(r"/\*.*?\*/", "", html, flags=re.S)  # CSS 注释
    stripped = re.sub(r"^\s*//.*$", "", stripped, flags=re.M)  # 行注释
    leftover = re.findall(r'<(?:link|script)\b[^>]*?(?:href|src)="(?!data:|https?:)[^"]*"', stripped)
    assert not leftover, f"仍存在外部资源引用: {leftover}"

    out = ROOT / "UniPat_Atlas_Offline.html"
    out.write_text(html, encoding="utf-8")
    print(f"OK  {out}  ({out.stat().st_size/1024:.0f} KB, docs={len(docs)})")

if __name__ == "__main__":
    main()
