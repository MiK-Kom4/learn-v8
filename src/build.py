#!/usr/bin/env python3
"""src/pages/ の各ページを、テンプレートに流し込んで単一の HTML にする。

使い方: python3 src/build.py            全ページを作る
        python3 src/build.py ch1-cpu    指定したページだけ作る

ページは src/pages/<名前>/ に置く。
  page.json     out（出力先）、title、brand（ロゴの2語）、kicker、nav（前後の章へのリンクに出す名前）、tabs（節ごとのタブにするか）
  content.html  <main> の中身。<!--FIG:名前--> は figs.py の図に置き換わる
  figs.js       そのページの動く図の定義（無くてもよい）
"""
import json
import os
import sys

SRC = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(SRC)
sys.path.insert(0, SRC)
from figs import FIGS  # noqa: E402

# 章の並び。前後の章へのリンクはこの順で作る
ORDER = ["index", "ch0-setup", "ch1-cpu", "ch2-memory", "ch3-function-call", "ch4-cpp", "ch5-asm", "ch6-v8-reading", "ch7-contribution", "ch8-exam"]
FIG = '<div class="figure bp-ui anno-ui" style="padding:18px 16px 14px">{}</div>'


def read(*p):
    return open(os.path.join(SRC, *p), encoding="utf-8").read()


def find(seq, pred, start=0):
    return next(i for i, l in enumerate(seq) if i >= start and pred(l))


def swap(seq, needle, new):
    hits = [i for i, l in enumerate(seq) if needle in l]
    assert len(hits) == 1, (needle, hits)
    seq[hits[0]] = new


def load(name):
    meta = json.loads(read("pages", name, "page.json"))
    meta["name"] = name
    return meta


def href(frm, to):
    """出力ファイル frm から to へ向かう相対リンク。index.html は末尾の / で表す。"""
    rel = os.path.relpath(os.path.join(ROOT, to), os.path.dirname(os.path.join(ROOT, frm)))
    if rel.endswith("index.html"):
        rel = rel[: -len("index.html")] or "./"
    return rel


def build(name, metas):
    meta = metas[name]
    main = read("pages", name, "content.html")
    for key, fn in FIGS.items():
        mark = f"<!--FIG:{key}-->"
        if mark in main:
            assert main.count(mark) == 1, (name, key)
            main = main.replace(mark, FIG.format(fn()))
    assert "<!--FIG:" not in main, name

    lines = read("template-blueprint.html").split("\n")
    # <main> と </main> の行を探し、その間だけを差し替える
    a = find(lines, lambda l: l.strip() == "<main>")
    b = find(lines, lambda l: l.strip() == "</main>")
    head, tail = lines[: a + 1], lines[b:]

    home = href(meta["out"], metas["index"]["out"])
    kicker = meta["kicker"] if name == "index" else f'<a href="{home}">Day 1</a>｜{meta["kicker"]}'
    swap(head, "<title>__TITLE__</title>", f'<title>{meta["title"]}</title>')
    swap(head, "<h1>__SHORT__ <em>__NAME__</em></h1>", f'      <h1>{meta["brand"][0]} <em>{meta["brand"][1]}</em></h1>')
    swap(head, "<p>__調査名や分類をここに__</p>", f"      <p>{kicker}</p>")
    h = find(head, lambda l: l.strip() == "</head>")
    head[h:h] = ["<style>", read("shared.css").rstrip("\n"), "</style>"]

    # 前後の章
    k = ORDER.index(name)
    nav = {}
    for key, j in (("prev", k - 1), ("next", k + 1)):
        if 0 <= j < len(ORDER):
            o = metas[ORDER[j]]
            nav[key] = {"href": href(meta["out"], o["out"]), "label": o["nav"]}
    js = [f"  const NAV = {json.dumps(nav, ensure_ascii=False)}", read("lib.js").rstrip("\n")]
    figs = os.path.join(SRC, "pages", name, "figs.js")
    if os.path.exists(figs):
        js.append(open(figs, encoding="utf-8").read().rstrip("\n"))

    e = find(tail, lambda l: l.strip() == "})()", find(tail, lambda l: "動く図の例" in l))
    if meta.get("tabs", True):
        # h2 から目次を作る部分を、タブ用のものに差し替える
        s = find(tail, lambda l: "目次: 本文の h2 から作る" in l)
        js.append(read("tabs.js").rstrip("\n"))
    else:
        # 目次はテンプレートのまま使い、図の例だけを外す
        s = find(tail, lambda l: "動く図の例" in l)
    tail = tail[:s] + js + tail[e:]

    out = os.path.join(ROOT, meta["out"])
    os.makedirs(os.path.dirname(out), exist_ok=True)
    open(out, "w", encoding="utf-8").write("\n".join(head + [main] + tail))
    print("wrote", meta["out"])


def main():
    metas = {n: load(n) for n in ORDER if os.path.exists(os.path.join(SRC, "pages", n, "page.json"))}
    missing = [n for n in ORDER if n not in metas]
    if missing:
        sys.exit(f"page.json が無い: {missing}")
    for n in sys.argv[1:] or ORDER:
        build(n, metas)


if __name__ == "__main__":
    main()
