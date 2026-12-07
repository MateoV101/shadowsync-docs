import html, re, sys
src, out, title = sys.argv[1], sys.argv[2], sys.argv[3]
subs = [(a, b) for a, b in (p.split("=>", 1) for p in sys.argv[4:])]
raw = open(src, encoding="utf-8", errors="replace").read()
raw = re.sub(r"^\^D\x08\x08", "", raw).replace("\x04\x08\x08", "")
for a, b in subs:
    raw = raw.replace(a, b)
raw = re.sub(r"\x1b\[\?25[lh]", "", raw).replace("\r\n", "\n").replace("\r", "")
def c256(n):
    base = ["#000000","#cd3131","#0dbc79","#e5e510","#2472c8","#bc3fbc","#11a8cd","#e5e5e5",
            "#666666","#f14c4c","#23d18b","#f5f543","#3b8eea","#d670d6","#29b8db","#ffffff"]
    if n < 16: return base[n]
    if n < 232:
        n -= 16; r, g, b = n // 36, (n // 6) % 6, n % 6
        f = lambda v: 0 if v == 0 else 55 + v * 40
        return "#%02x%02x%02x" % (f(r), f(g), f(b))
    v = 8 + (n - 232) * 10
    return "#%02x%02x%02x" % (v, v, v)
fg, bold, dim = None, False, False
parts = []
for tok in re.split(r"(\x1b\[[0-9;]*m)", raw):
    m = re.fullmatch(r"\x1b\[([0-9;]*)m", tok)
    if not m:
        if tok:
            st = []
            if fg: st.append("color:" + fg)
            if bold: st.append("font-weight:700")
            if dim: st.append("opacity:.55")
            t = html.escape(tok)
            parts.append(f'<span style="{";".join(st)}">{t}</span>' if st else t)
        continue
    codes = [int(x) for x in m.group(1).split(";") if x] or [0]
    i = 0
    while i < len(codes):
        c = codes[i]
        if c == 0: fg, bold, dim = None, False, False
        elif c == 1: bold = True
        elif c == 2: dim = True
        elif c == 22: bold = dim = False
        elif c == 39: fg = None
        elif 30 <= c <= 37: fg = c256(c - 30)
        elif 90 <= c <= 97: fg = c256(c - 82)
        elif c == 38 and i + 2 < len(codes) and codes[i + 1] == 5: fg = c256(codes[i + 2]); i += 2
        i += 1
body = "".join(parts).rstrip("\n")
open(out, "w").write(f"""<!doctype html><meta charset="utf-8"><style>
body{{margin:0;background:transparent;font-family:"SF Mono",Menlo,monospace}}
.win{{display:inline-block;margin:24px;border-radius:10px;background:#16181d;box-shadow:0 12px 40px rgba(0,0,0,.35);overflow:hidden;border:1px solid #2a2d34}}
.bar{{height:30px;background:#22252b;display:flex;align-items:center;padding:0 12px;gap:8px;color:#9aa0a6;font-size:12px}}
.dot{{width:12px;height:12px;border-radius:50%}}
.t{{flex:1;text-align:center;margin-right:52px}}
pre{{margin:0;padding:16px 20px 18px;color:#d4d4d4;font-size:13px;line-height:1.35;font-family:inherit}}
</style><div class="win" id="win"><div class="bar"><span class="dot" style="background:#ff5f57"></span><span class="dot" style="background:#febc2e"></span><span class="dot" style="background:#28c840"></span><span class="t">{html.escape(title)}</span></div><pre>{body}</pre></div>""")
