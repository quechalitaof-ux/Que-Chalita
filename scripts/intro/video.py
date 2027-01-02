"""Intro de la landing, paso 3: fotogramas → video sin sonido para la web.
Uso: python scripts/intro/video.py FFMPEG CARPETA h|v"""
import os, subprocess as sp, sys
ff, d, m = sys.argv[1:]; src = ['-framerate', '30', '-i', f'{d}/{m}/%04d.jpg']; out = f'public/brand/landing/intro-{m}'
jobs = [['-c:v', 'libvpx-vp9', '-crf', '44', '-b:v', '0', '-row-mt', '1', '-cpu-used', '2', '-pix_fmt', 'yuv420p', out + '.webm'],
        ['-c:v', 'libx264', '-crf', '29', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out + '.mp4']]
ps = [sp.Popen([ff, '-y', '-loglevel', 'error', *src, '-an', *j]) for j in jobs]
if any(p.wait() for p in ps): sys.exit(1)
for j in jobs: print(j[-1], os.path.getsize(j[-1]) // 1024, 'KB')
