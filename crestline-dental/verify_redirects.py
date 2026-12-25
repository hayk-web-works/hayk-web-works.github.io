"""W1-01: Verify all 88 legacy URLs (44 on A + 44 on B) return strictly 1 hop (301 -> 200)."""
import argparse, pathlib, urllib.request, urllib.error

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None

def check_site(base_url: str, redirects_file: pathlib.Path):
    opener = urllib.request.build_opener(NoRedirect)
    results = []
    passed = 0
    for line in redirects_file.read_text(encoding="utf-8").splitlines():
        s = line.strip()
        if not s or s.startswith("#"):
            continue
        parts = s.split()
        if len(parts) < 3 or parts[2] != "301":
            continue
        old_path, expected_target = parts[0], parts[1]
        url = base_url.rstrip("/") + old_path
        try:
            opener.open(url, timeout=12)
            results.append((old_path, "FAIL: expected 301, got 200"))
        except urllib.error.HTTPError as e:
            if e.code != 301:
                results.append((old_path, f"FAIL: status {e.code}"))
                continue
            loc = e.headers.get("Location", "")
            dest_url = loc if loc.startswith("http") else base_url.rstrip("/") + loc
            try:
                resp2 = opener.open(dest_url, timeout=12)
                if resp2.status == 200:
                    passed += 1
                    results.append((old_path, f"PASS 301 -> {loc} (200)"))
                else:
                    results.append((old_path, f"FAIL hop2 status {resp2.status}"))
            except urllib.error.HTTPError as e2:
                results.append((old_path, f"FAIL hop2 status {e2.code} ({dest_url})"))
    return passed, len(results), results

if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--url-a", required=True)
    p.add_argument("--url-b", required=True)
    args = p.parse_args()
    root = pathlib.Path(__file__).resolve().parent
    pa, ta, ra = check_site(args.url_a, root / "_cf_build/crestline-concept-a/_redirects")
    pb, tb, rb = check_site(args.url_b, root / "_cf_build/crestline-concept-b/_redirects")
    log = [f"A: {pa}/{ta} PASS", f"B: {pb}/{tb} PASS", ""] + [f"[A] {x}: {y}" for x, y in ra] + [f"[B] {x}: {y}" for x, y in rb]
    out = root.parent / "proof" / "redirects-check.txt"
    out.write_text("\n".join(log) + "\n", encoding="utf-8")
    print(f"TOTAL: {pa+pb}/{ta+tb} PASS -> {out}")
