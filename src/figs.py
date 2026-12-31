"""動かない図（SVG）。content.html の <!--FIG:名前--> に差し込まれる。色はテンプレートの CSS 変数を使う。"""


def t(x, y, s, size=13, fill="--ink-strong", anchor="start", weight=500):
    return (f'<text x="{x}" y="{y}" text-anchor="{anchor}" '
            f'style="font-size:{size}px;font-weight:{weight};fill:var({fill})">{s}</text>')


def rect(x, y, w, h, fill="--hover", stroke="--line", dash=False, sw=1.5):
    d = "stroke-dasharray:5 4;" if dash else ""
    f = f"var({fill})" if fill else "none"
    return (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="2" '
            f'style="fill:{f};stroke:var({stroke});stroke-width:{sw};{d}"/>')


def arrow_defs(pfx):
    def m(name, var):
        return (f'<marker id="{pfx}-{name}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">'
                f'<path d="M0,1 L10,5 L0,9 Z" style="fill:var({var})"/></marker>')
    return "<defs>" + m("bad", "--red-line") + m("ok", "--green") + m("ink", "--line") + m("teal", "--teal") + "</defs>"


def line(d, var="--line", marker=None, sw=2, dash=False):
    me = f' marker-end="url(#{marker})"' if marker else ""
    ds = "stroke-dasharray:5 4;" if dash else ""
    return f'<path d="{d}"{me} style="fill:none;stroke:var({var});stroke-width:{sw};{ds}"/>'


def svg(w, h, label, body):
    return (f'<svg viewBox="0 0 {w} {h}" role="img" aria-label="{label}" '
            f'style="display:block;width:100%;max-width:{w}px;margin:0 auto">' + "".join(body) + "</svg>")


def memmap():
    X, W = 210, 220
    regions = [
        (".text", 34, "実行するコード", "seg"),
        (".rodata", 34, "書き換えない定数", "seg"),
        (".data", 34, "初期値のあるグローバル変数", "seg"),
        (".bss", 34, "初期値が0のグローバル変数", "seg"),
        ("heap", 46, "mallocやnewで確保する領域", "seg"),
        ("▼ 高位へ伸びる", 44, "", "gap"),
        ("mmap領域", 38, "共有ライブラリなど", "seg"),
        ("▲ 低位へ伸びる", 44, "", "gap"),
        ("stack", 60, "ローカル変数、戻り先", "stack"),
    ]
    y = 28
    out = [t(X - 14, y + 5, "低位アドレス 0x0000…", 12, "--ink-sub", "end")]
    for name, h, desc, kind in regions:
        mid = y + h / 2 + 4.5
        if kind == "gap":
            out.append(rect(X, y, W, h, None, "--line-ctl", dash=True, sw=1))
            out.append(t(X + W / 2, mid, name, 12, "--ink-muted", "middle"))
        elif kind == "stack":
            out.append(rect(X, y, W, h, "--selected", "--solid", sw=2))
            out.append(t(X + W / 2, mid, name, 14, "--ink", "middle", 800))
            out.append(f'<path d="M{X - 62} {y} H{X - 8}" style="stroke:var(--teal);stroke-width:2;fill:none"/>')
            out.append(f'<path d="M{X - 4} {y} l-9 -5 v10 z" style="fill:var(--teal)"/>')
            out.append(t(X - 68, y + 4.5, "rsp", 13, "--teal", "end", 800))
        else:
            out.append(rect(X, y, W, h))
            out.append(t(X + W / 2, mid, name, 13, "--ink-strong", "middle", 800))
        if desc:
            out.append(t(X + W + 14, mid, desc, 12, "--ink-sub"))
        y += h
    out.append(t(X - 14, y + 2, "高位アドレス 0x7fff…", 12, "--ink-sub", "end"))
    return svg(660, y + 24, "プロセスのメモリ配置", out)


def gomove():
    """スタックを単純コピーした状態と、ポインタを補正した状態。"""
    CW, CH, PW = 122, 36, 400
    out = [arrow_defs("go")]
    for k, (title, pval, ok) in enumerate([("単純にコピーしただけ", "0x1000", False), ("ポインタを補正したあと", "0x5000", True)]):
        ox = k * PW
        oldx, newx, y0 = ox + 54, ox + 222, 66
        mid = (oldx + newx + CW) / 2
        out.append(t(mid, 20, title, 13, "--ink", "middle", 800))
        out.append(t(oldx + CW / 2, y0 - 12, "古いスタック（解放される）", 11.5, "--ink-muted", "middle"))
        out.append(t(newx + CW / 2, y0 - 12, "新しいスタック", 11.5, "--ink-sub", "middle"))
        for j, (addr, txt) in enumerate([("0x1000", "x = 42"), ("0x1008", "p = 0x1000")]):
            y = y0 + j * CH
            out.append(t(oldx - 8, y + CH / 2 + 4, addr, 11.5, "--ink-muted", "end"))
            out.append(rect(oldx, y, CW, CH, None, "--line-ctl", dash=True, sw=1))
            out.append(t(oldx + CW / 2, y + CH / 2 + 4, txt, 12, "--ink-muted", "middle"))
        for j, (addr, txt) in enumerate([("0x5000", "x = 42"), ("0x5008", f"p = {pval}")]):
            y = y0 + j * CH
            out.append(t(newx + CW + 8, y + CH / 2 + 4, addr, 11.5, "--ink-sub", "start"))
            out.append(rect(newx, y, CW, CH, "--selected", "--line"))
            out.append(t(newx + CW / 2, y + CH / 2 + 4, txt, 12, "--ink-strong", "middle", 700))
        py, xy = y0 + CH + CH / 2, y0 + CH / 2
        if ok:
            out.append(line(f"M{newx - 2},{py} C{newx - 30},{py} {newx - 30},{xy} {newx - 6},{xy}", "--green", "go-ok"))
            out.append(t(mid, y0 + 2 * CH + 24, "pは新しいスタックのxを指す", 12, "--green-ink", "middle", 700))
        else:
            ex = oldx + CW + 6
            out.append(line(f"M{newx - 2},{py} C{newx - 26},{py} {ex + 26},{xy} {ex},{xy}", "--red-line", "go-bad"))
            out.append(t(mid, y0 + 2 * CH + 24, "pは古いスタックのxを指したまま", 12, "--red-line", "middle", 700))
    return svg(2 * PW, 178, "スタックのコピーとポインタの補正", out)


def cache():
    """配列は連続、連結リストは飛び飛び。"""
    out = [arrow_defs("ca")]
    # 配列
    out.append(t(20, 24, "配列", 13, "--ink", "start", 800))
    x0, y0, cw, ch = 20, 40, 62, 36
    for i in range(8):
        out.append(rect(x0 + i * cw, y0, cw, ch, "--selected", "--line"))
        out.append(t(x0 + i * cw + cw / 2, y0 + ch / 2 + 4, f"a[{i}]", 12, "--ink-strong", "middle", 700))
    out.append(line(f"M{x0},{y0 + ch + 10} H{x0 + 8 * cw}", "--teal", sw=2))
    out.append(t(x0 + 4 * cw, y0 + ch + 28, "隣り合っているので、1回の読み込みで続きの要素もキャッシュに載る", 12, "--teal", "middle", 700))
    # 連結リスト
    ly = 140
    out.append(t(20, ly, "連結リスト", 13, "--ink", "start", 800))
    # メモリ上の位置（左ほど低位）に並べ、たどる順 1→2→3→4 を矢印で示す
    nw, nh, ny = 112, 34, ly + 62
    nodes = [(20, "0x1040", "1番目", False), (190, "0x2f80", "3番目", False), (360, "0x6c20", "4番目", False), (530, "0x8a10", "2番目", True)]
    for x, addr, order, below in nodes:
        out.append(rect(x, ny, nw, nh, "--hover", "--line"))
        out.append(line(f"M{x + 62},{ny} V{ny + nh}", "--line-mid", sw=1))
        out.append(t(x + 31, ny + nh / 2 + 4, "value", 12, "--ink-strong", "middle", 700))
        out.append(t(x + 87, ny + nh / 2 + 4, "next", 12, "--ink-sub", "middle"))
        out.append(t(x, ny + nh + 14 if below else ny - 6, f"{addr}（{order}）", 11, "--ink-muted"))
    a_, c_, d_, b_ = [n[0] for n in nodes]
    out.append(line(f"M{a_ + 102},{ny} C{a_ + 102},{ny - 62} {b_ + 60},{ny - 62} {b_ + 60},{ny - 4}", "--line", "ca-ink", sw=1.6))
    out.append(line(f"M{b_ + 102},{ny + nh} C{b_ + 102},{ny + nh + 58} {c_ + 31},{ny + nh + 58} {c_ + 31},{ny + nh + 4}", "--line", "ca-ink", sw=1.6))
    out.append(line(f"M{c_ + nw},{ny + nh / 2} H{d_ - 4}", "--line", "ca-ink", sw=1.6))
    out.append(t(330, ly + 158, "次の番地は、いまのノードを読むまで分からない", 12, "--ink-sub", "middle", 700))
    return svg(660, ly + 172, "配列と連結リストのメモリ上の並び", out)


def vm():
    """2つのプロセスの同じ仮想アドレスが、別々の物理ページに対応する。"""
    out = [arrow_defs("vm")]
    cols = [(20, 190, "プロセスから見える番地"), (260, 150, "ページテーブル"), (470, 170, "物理メモリ")]
    for x, w, title in cols:
        out.append(t(x + w / 2, 20, title, 12, "--ink-label", "middle", 800))
    rows = [(44, "Process A", "仮想アドレス 0x1000", "ページテーブル A", "物理ページ X"),
            (118, "Process B", "仮想アドレス 0x1000", "ページテーブル B", "物理ページ Y")]
    for y, name, va, pt, pp in rows:
        out.append(rect(20, y, 190, 50, "--hover", "--line"))
        out.append(t(115, y + 21, name, 12.5, "--ink-strong", "middle", 800))
        out.append(t(115, y + 39, va, 12, "--ink-body", "middle"))
        out.append(rect(260, y + 6, 150, 38, None, "--line-ctl", sw=1.2))
        out.append(t(335, y + 30, pt, 12, "--ink-sub", "middle", 700))
        out.append(rect(470, y + 6, 170, 38, "--selected", "--line"))
        out.append(t(555, y + 30, pp, 12.5, "--ink-strong", "middle", 800))
        out.append(line(f"M212,{y + 25} H254", "--line", "vm-ink", sw=1.6))
        out.append(line(f"M412,{y + 25} H464", "--line", "vm-ink", sw=1.6))
    out.append(t(330, 196, "番地の数字は同じでも、変換の表が別なので、行き着く物理メモリは別になる", 12, "--ink-sub", "middle", 700))
    return svg(660, 208, "仮想アドレスから物理ページへの対応", out)


def align():
    """構造体のバイト配置。"""
    out = []
    bw, bh = 44, 38

    def row(y, title, parts, total):
        out.append(t(20, y - 10, title, 13, "--ink", "start", 800))
        x = 20
        off = 0
        for name, n, pad in parts:
            w = bw * n
            if pad:
                out.append(rect(x, y, w, bh, None, "--line-ctl", dash=True, sw=1))
                out.append(t(x + w / 2, y + bh / 2 + 4, "padding", 11.5, "--ink-muted", "middle"))
            else:
                out.append(rect(x, y, w, bh, "--selected", "--line"))
                out.append(t(x + w / 2, y + bh / 2 + 4, name, 13, "--ink-strong", "middle", 800))
            for k in range(n):
                out.append(t(x + k * bw + bw / 2, y + bh + 15, str(off + k), 11, "--ink-muted", "middle"))
            x += w
            off += n
        out.append(t(x + 14, y + bh / 2 + 4, f"{total}バイト", 12.5, "--ink-sub", "start", 700))

    row(34, "struct Example { char a; int b; char c; }", [("a", 1, False), ("", 3, True), ("b（int）", 4, False), ("c", 1, False), ("", 3, True)], 12)
    row(138, "struct Optimized { int b; char a; char c; }", [("b（int）", 4, False), ("a", 1, False), ("c", 1, False), ("", 2, True)], 8)
    out.append(t(20, 216, "下の数字は、構造体の先頭からのオフセット（バイト）", 11.5, "--ink-muted"))
    return svg(660, 226, "構造体のフィールド順とパディング", out)


def ptr():
    """変数 x、ポインタ p、参照 r。"""
    out = [arrow_defs("pt")]
    cw, ch = 150, 44
    # x
    xx, xy = 380, 40
    out.append(t(xx, xy - 8, "0x1000番地", 11.5, "--ink-sub"))
    out.append(rect(xx, xy, cw, ch, "--selected", "--line"))
    out.append(t(xx + cw / 2, xy + ch / 2 + 5, "42", 15, "--ink-strong", "middle", 800))
    out.append(t(xx + cw + 12, xy + 18, "x", 14, "--ink", "start", 800))
    out.append(t(xx + cw + 12, xy + 36, "r（xの別名）", 12, "--ink-sub", "start", 700))
    # p
    px, py = 60, 40
    out.append(t(px, py - 8, "0x1008番地", 11.5, "--ink-sub"))
    out.append(rect(px, py, cw, ch, "--hover", "--line"))
    out.append(t(px + cw / 2, py + ch / 2 + 5, "0x1000", 15, "--ink-strong", "middle", 800))
    out.append(t(px - 12, py + ch / 2 + 5, "p", 14, "--ink", "end", 800))
    out.append(line(f"M{px + cw + 4},{py + ch / 2} H{xx - 8}", "--teal", "pt-teal", sw=2))
    out.append(t((px + cw + xx) / 2, py + ch / 2 - 10, "pの中身はxの番地", 12, "--teal", "middle", 700))
    out.append(t(330, 118, "pは別の箱で、中に番地が入っている。rは新しい箱を作らず、xの箱に付けたもう1つの名前", 12, "--ink-sub", "middle", 700))
    return svg(660, 130, "変数とポインタと参照", out)


FIGS = {"memmap": memmap, "gomove": gomove, "cache": cache, "vm": vm, "align": align, "ptr": ptr}
