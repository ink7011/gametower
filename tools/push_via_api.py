#!/usr/bin/env python3
"""通过 GitHub Git Data API 推送仓库（绕过被阻断的 github.com:443）。

blob → tree → commit → update ref，全程只用 api.github.com。
用法：python3 tools/push_via_api.py <owner/repo> <branch> <commit-message>
"""
import base64
import json
import os
import pathlib
import subprocess
import sys

import requests

def gh(method, url, **kw):
    token = subprocess.check_output(["gh", "auth", "token"], text=True).strip()
    r = requests.request(method, f"https://api.github.com{url}",
                         headers={"Authorization": f"Bearer {token}",
                                  "Accept": "application/vnd.github+json"},
                         timeout=120, **kw)
    if r.status_code >= 300:
        sys.exit(f"API {method} {url} -> {r.status_code}: {r.text[:500]}")
    return r.json() if r.text else {}

def main():
    repo, branch, message = sys.argv[1], sys.argv[2], sys.argv[3]
    root = pathlib.Path(__file__).resolve().parent.parent
    ignore = {".git", "__pycache__", ".DS_Store"}
    files = sorted(p for p in root.rglob("*")
                   if p.is_file() and not any(part in ignore for part in p.parts))

    # 现有分支：取最新 commit 作为 parent，其 tree 作为 base_tree
    branches = gh("GET", f"/repos/{repo}/branches")
    parent_sha = next((b["commit"]["sha"] for b in branches if b["name"] == branch), None)
    base_tree = None
    parents = []
    if parent_sha:
        pc = gh("GET", f"/repos/{repo}/git/commits/{parent_sha}")
        base_tree = pc["tree"]["sha"]
        parents = [parent_sha]
        print(f"base: {parent_sha[:10]} (tree {base_tree[:10]})")
    else:
        print("empty repo: creating root commit")

    # 1. blobs
    tree_items = []
    for i, p in enumerate(files):
        data = p.read_bytes()
        blob = gh("POST", f"/repos/{repo}/git/blobs",
                  json={"content": base64.b64encode(data).decode(), "encoding": "base64"})
        tree_items.append({"path": p.relative_to(root).as_posix(),
                           "mode": "100644", "type": "blob", "sha": blob["sha"]})
        print(f"  blob {i+1}/{len(files)}  {p.relative_to(root)}  ({len(data)/1024:.0f} KB)")

    # 2. tree
    tree_payload = {"tree": tree_items}
    if base_tree:
        tree_payload["base_tree"] = base_tree
    tree = gh("POST", f"/repos/{repo}/git/trees", json=tree_payload)
    print(f"tree: {tree['sha']}")

    # 3. commit
    commit = gh("POST", f"/repos/{repo}/git/commits",
                json={"message": message, "tree": tree["sha"], "parents": parents})
    print(f"commit: {commit['sha'][:10]}")

    # 4. ref
    if parent_sha:
        gh("PATCH", f"/repos/{repo}/git/refs/heads/{branch}",
           json={"sha": commit["sha"], "force": False})
    else:
        gh("POST", f"/repos/{repo}/git/refs",
           json={"ref": f"refs/heads/{branch}", "sha": commit["sha"]})
    print(f"ref: refs/heads/{branch} -> {commit['sha'][:10]}  ✔")
    print(f"done: https://github.com/{repo}/commit/{commit['sha'][:10]}")

if __name__ == "__main__":
    main()
