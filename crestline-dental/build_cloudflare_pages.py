"""W1-01: Build clean Cloudflare Pages copies of Crestline A & B with 1-hop 301 redirects (no .html)."""
import pathlib, re, shutil

ROOT = pathlib.Path(__file__).resolve().parent
OUT = ROOT / "_cf_build"
HUB_URL = "https://hayk-web-works.github.io/crestline-dental/"

def build_one(style: str, project_name: str):
    src = ROOT / style
    dst = OUT / project_name
    if dst.exists():
        shutil.rmtree(dst)
    shutil.copytree(src, dst)

    # 1. Strip .html from RHS of _redirects so Cloudflare Pages does strictly 1 hop (301 -> 200)
    red_p = dst / "_redirects"
    if red_p.exists():
        new_lines = []
        for line in red_p.read_text(encoding="utf-8").splitlines():
            s = line.strip()
            if not s or s.startswith("#"):
                new_lines.append(line)
                continue
            parts = s.split()
            if len(parts) >= 2:
                rhs = parts[1]
                if rhs.endswith("/index.html"):
                    rhs = rhs[:-len("index.html")]
                elif rhs.endswith(".html"):
                    rhs = rhs[:-5]
                parts[1] = rhs
                new_lines.append("  ".join(parts))
            else:
                new_lines.append(line)
        red_p.write_text("\n".join(new_lines) + "\n", encoding="utf-8")

    # 2. Rewrite internal .html links and ../index.html -> HUB_URL in CF copy only
    for hp in dst.rglob("*.html"):
        t = hp.read_text(encoding="utf-8")
        t = t.replace('href="../index.html"', f'href="{HUB_URL}"')
        t = t.replace('href="../../index.html"', f'href="{HUB_URL}"')
        # Clean relative .html hrefs to extensionless paths for Cloudflare Pretty URLs
        def _clean_href(m):
            val = m.group(1)
            if val.startswith(("http://", "https://", "#", "mailto:", "tel:", "data:")):
                return m.group(0)
            path, *rest = val.split("#", 1)
            frag = ("#" + rest[0]) if rest else ""
            if path == "index.html":
                path = "/"
            elif path.endswith("/index.html"):
                path = path[:-len("index.html")]
            elif path.endswith(".html"):
                path = path[:-5]
            return f'href="{path}{frag}"'
        t = re.sub(r'href="([^"]+)"', _clean_href, t)
        hp.write_text(t, encoding="utf-8")

    print(f"[CF BUILD READY] {dst} ({len(list(dst.rglob('*.html')))} HTML files)")

if __name__ == "__main__":
    build_one("a", "crestline-concept-a")
    build_one("b", "crestline-concept-b")
