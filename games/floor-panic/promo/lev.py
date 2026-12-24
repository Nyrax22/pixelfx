# lev.py <wav> <beat>...: how loud every part of a mix is (K-weighted), part by part
import sys, subprocess, re
f = sys.argv[1]; L = [float(x) for x in sys.argv[2:]]
for a, z in zip(L, L[1:]):
    o = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-ss', str(a * .4), '-t', str((z - a) * .4), '-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    i = re.findall(r'I:\s+(-?[\d.]+) LUFS', o)[-1]; p = re.findall(r'Peak:\s+(-?[\d.]+) dBFS', o)[-1]; print(f'{a:g}-{z:g}: {i} LUFS peak {p}')
