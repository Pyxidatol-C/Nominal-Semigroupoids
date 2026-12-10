"""Overlap check for margin notes in a tufte-handout PDF.
Usage: python3 overlapcheck.py file.pdf
Flags pairs of margin words (xMin >= 400) whose boxes intersect by more than 1pt each way:
the sign of two notes drawn over each other (layoutcheck.py does not see this)."""
import subprocess, sys, re
pdf = sys.argv[1]
n = int(re.search(r'Pages:\s+(\d+)', subprocess.run(['pdfinfo', pdf], capture_output=True, text=True).stdout).group(1))
bad = 0
for p in range(1, n + 1):
    xml = subprocess.run(['pdftotext', '-bbox', '-f', str(p), '-l', str(p), pdf, '-'], capture_output=True, text=True).stdout
    w = [(float(a), float(b), float(c), float(d), t) for a, b, c, d, t in
         re.findall(r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">([^<]*)</word>', xml)
         if float(a) >= 400 and float(b) > 60]
    hits = []
    for i in range(len(w)):
        for j in range(i + 1, len(w)):
            a, b = w[i], w[j]
            ox = min(a[2], b[2]) - max(a[0], b[0]); oy = min(a[3], b[3]) - max(a[1], b[1])
            # composed glyphs (∉ = ∈ + /, vector arrows, arrow labels, dots) overlap legitimately
            if min(len(a[4]), len(b[4])) < 2 or '−' in a[4] + b[4] or '⃗' in a[4] + b[4]: continue
            if ox > 1 and oy > 1: hits.append((a[4], b[4], round(a[1])))
    if hits:
        bad += 1; print(f'p{p}: {len(hits)} overlaps, e.g. {hits[:3]}')
print('pages with overlaps:', bad)
