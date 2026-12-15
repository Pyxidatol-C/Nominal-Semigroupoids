#!/usr/bin/env python3
"""print the job lines of a climb job file whose output file has no final summary line"""
import sys, os
for line in open(sys.argv[1]):
    line = line.strip()
    if not line or line.startswith('#'):
        continue
    a = line.split()
    sfx = '_' + os.path.basename(a[7].split(':')[0])[:-len('.jsonl')] if len(a) > 7 else ''
    out = 'out/climb_%s_%s_%s_%s%s.txt' % (a[0].replace(',', ''), a[1].replace(',', ''), a[4], a[3], sfx)
    done = os.path.exists(out) and any(l.startswith('climb [') for l in open(out))
    if not done:
        print(line)
