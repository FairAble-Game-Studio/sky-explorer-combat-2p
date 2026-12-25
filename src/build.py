#!/usr/bin/env python3
# Bundles src/ into one standalone index.html (no CDN, works from file://)
import os, re, glob
D = os.path.dirname(os.path.abspath(__file__)) + '/'
rd = lambda f: open(D + f, encoding='utf-8').read()
t = rd('00_three.r160.js'); assert t.startswith('0,\n')
js = ''.join(rd(os.path.basename(f)) for f in sorted(glob.glob(D + '*.js')) if not f.endswith('00_three.r160.js')) + rd('13_main.html') + rd('17_ride.js')
open(D + '../index.html', 'w', encoding='utf-8').write(rd('head.html') + '<script>\n' + t + '\n</script>\n<script>' + js)
print('index.html', os.path.getsize(D + '../index.html'), 'bytes')
