#!/usr/bin/env python3
"""Deterministic authored vector artwork. No image APIs or gameplay changes."""
import base64, csv, hashlib, html, io, json, math, re, subprocess, sys, xml.etree.ElementTree as ET
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
import cairosvg
ROOT=Path(__file__).resolve().parent
RUNTIME=ROOT/'dist/assets/items'; MASTER=ROOT/'art-source/items'; RUNTIME.mkdir(parents=True,exist_ok=True); MASTER.mkdir(parents=True,exist_ok=True)
P={
 'jade':('#cff5cb','#68bd96','#235e4b'), 'wood':('#edca87','#ae7846','#563727'), 'steel':('#ecf7fa','#9aafbc','#3c516b'), 'copper':('#ffe0ac','#d7874f','#803938'), 'gold':('#fff0ab','#d6ac50','#815728'), 'ice':('#e7ffff','#8bd6ef','#285f9a'), 'sea':('#c7fff7','#59b5c3','#205873'), 'dark':('#cad1e7','#69778e','#282a48'), 'blood':('#ffc4a5','#c44e57','#6b243b'), 'leather':('#f3cc8f','#b47a4e','#603929'), 'linen':('#ffedbf','#d5b77c','#8b6843'), 'stone':('#d4dac4','#a4af9d','#505d56'), 'ivory':('#fff7df','#d9e0d2','#8b9996'), 'amber':('#ffedaa','#e3a45a','#9a542c'), 'violet':('#f7d3ff','#b38ade','#654581')}
DARK='#142c32'; GOLD='#e6be75'; PALE='#fff3cf'
F='url(#m)'; H='url(#h)'; B='url(#b)'; L='url(#l)'
def path(d,fill=F,stroke=DARK,w=1.7,extra=''):
 return f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{w}" {extra}/>'
def line(d,stroke=PALE,w=1.7,extra=''): return path(d,'none',stroke,w,extra)
def ell(x,y,rx,ry,fill=F,stroke=DARK,w=1.7):return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{fill}" stroke="{stroke}" stroke-width="{w}"/>'
def circ(x,y,r,fill=F,stroke=DARK,w=1.7):return ell(x,y,r,r,fill,stroke,w)
def rect(x,y,w,h,r=2,fill=F,stroke=DARK,sw=1.7):return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>'
def g(s,t):return f'<g transform="{t}">{s}</g>'
def poly(pts,fill=F,stroke=DARK,w=1.7):return path('M'+' L'.join(f'{x:.2f} {y:.2f}' for x,y in pts)+' Z',fill,stroke,w)
def star(x,y,r=4,fill=PALE):return poly([(x+math.cos(-math.pi/2+i*math.pi/4)*r*(1 if i%2==0 else .28),y+math.sin(-math.pi/2+i*math.pi/4)*r*(1 if i%2==0 else .28)) for i in range(8)],fill,'none',0)
def radial(n,r=15,x=32,y=32,start=-90):return [(round(x+math.cos(math.radians(start+i*360/n))*r,2),round(y+math.sin(math.radians(start+i*360/n))*r,2)) for i in range(n)]
def motif(k,x=32,y=32,s=1,c=PALE):
 # 24 x 24 authored engraving symbols, not font glyphs.
 defs={
 'ridge':'M-9 6 L-4 -6 L2 5 L7 -8 L10 3','ridges':'M-8 9 V-8 M-2 8 V-10 M4 8 V-10 M10 7 V-8','cloud':'M-11 3 Q-12 -3 -5 -3 Q-2 -11 5 -5 Q12 -5 11 2 Q11 6 3 6 H-6 Q-10 6 -8 2','wave':'M-12 -5 Q-6 -12 0 -5 T12 -5 M-12 2 Q-6 -5 0 2 T12 2 M-11 9 Q-5 2 1 9 T12 9','flame':'M0 10 C-12 9 -10 -1 -5 -6 Q-7 2 -1 0 Q4 -4 1 -12 Q15 1 6 8 Q4 10 0 10 Z','bolt':'M2 -12 L-8 2 H-1 L-4 12 L9 -3 H2 Z','mountain':'M-12 8 L-5 -3 L-1 2 L5 -10 L13 8 Z M0 1 L5 -3 L9 2','snow':'M0 -12 V12 M-10 -6 L10 6 M-10 6 L10 -6 M-4 -9 L0 -5 L4 -9 M-4 9 L0 5 L4 9','star':'M0 -11 L2 -3 L11 0 L2 3 L0 11 L-2 3 L-11 0 L-2 -3 Z','sun':'M0 -7 A7 7 0 1 1 0 7 A7 7 0 1 1 0 -7 M0 -12 V-9 M0 9 V12 M-12 0 H-9 M9 0 H12 M-8 -8 L-6 -6 M8 -8 L6 -6 M-8 8 L-6 6 M8 8 L6 6','moon':'M4 -11 A11 11 0 1 0 8 9 Q-5 5 4 -11Z','vortex':'M-10 0 C-11 -10 9 -13 10 0 C11 10 -6 12 -6 2 C-6 -5 4 -6 4 1 Q4 5 0 4','drop':'M0 -12 C-4 -4 -10 0 -9 5 A9 9 0 0 0 9 5 C10 0 4 -4 0 -12Z M-5 2 Q-6 6 -2 8','leaf':'M-10 10 Q-14 -8 11 -11 Q12 10 -10 10 Z M-10 10 L8 -8 M-2 1 L-5 -5 M2 -2 L8 1','root':'M0 -12 V-2 Q-8 0 -9 11 M0 -2 Q9 2 10 10 M0 -2 V12 M-5 5 L-11 4 M5 5 L11 4','wind':'M-12 -5 H5 Q12 -5 10 -10 Q8 -13 4 -10 M-12 1 H11 M-12 7 H2 Q9 7 7 12','shield':'M-9 -8 L0 -12 L9 -8 V2 Q6 9 0 12 Q-6 9 -9 2 Z M0 -7 V6','eye':'M-12 0 Q0 -15 12 0 Q0 15 -12 0Z M0 -5 A5 5 0 1 0 0 5 A5 5 0 1 0 0 -5','diamond':'M0 -12 L10 0 L0 12 L-10 0 Z M0 -12 V12 M-10 0 H10','seal':'M-10 -10 H10 V10 H-10 Z M-6 -6 H3 V0 H-2 V5 H6 V-6','gate':'M-11 11 V-5 H11 V11 M-13 -5 L0 -12 L13 -5 M-5 11 V0 H5 V11','channel':'M0 -12 V12 M-10 -6 L0 -1 L10 -6 M-10 6 L0 1 L10 6 M-4 -10 V-4 M4 4 V10','lotus':'M0 10 Q-17 7 -12 -4 Q-7 -4 -3 5 Q-8 -5 0 -12 Q8 -5 3 5 Q7 -4 12 -4 Q17 7 0 10Z','crack':'M-5 -12 L1 -5 L-4 1 L4 6 L0 12 M1 -5 L10 -7 M-4 1 L-10 4','grain':'M-8 -11 Q-12 -3 -8 11 M0 -11 Q6 -3 0 11 M7 -10 Q12 -1 7 10','weave':'M-10 -5 H10 M-10 5 H10 M-5 -10 V10 M5 -10 V10','stitch':'M-9 -10 L9 10 M-9 -3 L-3 -9 M-3 3 L3 -3 M3 9 L9 3','fur':'M-12 -5 L-8 4 L-4 -7 L0 3 L4 -7 L8 4 L12 -5','bands':'M-10 -7 H10 M-10 0 H10 M-10 7 H10','vein':'M-10 11 L9 -11 M-2 1 L-9 -2 M2 -3 L9 1 M-6 6 L1 9','scale':'M-12 -5 Q-6 5 0 -5 Q6 5 12 -5 M-9 2 Q-3 12 3 2 Q9 12 13 2','shell':'M-10 8 Q-13 -7 0 -11 Q13 -7 10 8Z M0 -11 V8 M-9 -4 L9 -4 M-10 4 H10 M-5 -9 L-5 8 M5 -9 V8','feather':'M-10 11 Q-10 -7 10 -11 Q11 8 -10 11Z M-10 11 L8 -9 M-3 3 L-5 -5 M1 0 L9 2','bone':'M-8 -7 Q-12 -13 -5 -11 L7 6 Q13 3 12 10 Q8 15 4 9 L-7 -6Z','paw':'M-7 6 Q-2 -3 3 -2 Q8 0 9 6 Q4 12 -1 8 Q-7 11 -7 6Z M-10 -5 L-9 -1 M-4 -10 V-5 M3 -10 V-5 M10 -6 L9 -1','pollen':'M0 -8 V8 M-8 -4 L8 4 M-8 4 L8 -4','sword':'M-10 10 L7 -10 L11 -11 L10 -6 L-8 12 Z M-10 2 L-1 11','fang':'M-9 -10 Q14 -7 6 7 L-3 12 Q3 0 -9 -10Z','magnet':'M-10 -9 V2 Q-10 12 0 12 Q10 12 10 2 V-9 H5 V2 Q5 7 0 7 Q-5 7 -5 2 V-9Z','unity':'M-6 -10 A9 9 0 1 1 -6 8 A9 9 0 1 1 -6 -10 M6 -8 A9 9 0 1 1 6 10 A9 9 0 1 1 6 -8','tree':'M0 -12 L-7 -3 H-3 L-12 6 H-2 V12 H2 V6 H12 L3 -3 H7Z','stone':'M-12 4 L-7 -9 L6 -11 L12 2 L4 10 L-7 9 Z M-7 -9 L0 2 L12 2 M0 2 L4 10','seed':'M-6 9 Q-13 -6 8 -11 Q13 6 -6 9Z M-6 9 L7 -8','butterfly':'M0 10 V-4 Q-15 -16 -11 -2 Q-10 4 -1 2 Q-12 14 0 10 Q12 14 1 2 Q10 4 11 -2 Q15 -16 0 -4','elephant':'M-11 1 Q-13 -10 -3 -9 H5 Q12 -9 12 2 L9 9 Q4 12 4 6 V-1 H0 V8 H-8 V2Z','compass':'M0 -12 L5 0 L0 12 L-5 0Z M-12 0 L0 -5 L12 0 L0 5Z','rings':'M-10 0 Q-10 -10 0 -10 Q10 -10 10 0 Q10 10 0 10 Q-10 10 -10 0Z M-5 0 A5 5 0 1 0 5 0 A5 5 0 1 0 -5 0Z'}
 if k in ['pentad','seven','nine']:
  n={'pentad':5,'seven':7,'nine':9}[k]; ps=radial(n,9,0,0); r=''.join(circ(a,b,1.9, c,'none',0) for a,b in ps)+circ(0,0,4,'none',c,1.5)
  if k=='pentad':r+=poly(ps,'none',c,1)
 else:r=line(defs.get(k,defs['diamond']),c,1.75)
 return g(r,f'translate({x} {y}) scale({s})')

def blade(v,kind='sword'):
 if kind=='saber':
  blades=['M29 40 L26 22 Q36 12 49 6 L55 10 Q52 26 35 43Z','M28 41 Q22 22 45 7 L57 6 Q50 25 35 43Z','M24 39 L22 19 L47 7 L57 9 L48 31 L34 45Z']; d=blades[v%3]
 else:
  blades=['M26 39 L42 10 L55 6 L54 20 L33 44Z','M24 40 L37 16 L56 6 L51 25 L34 43Z','M27 40 L41 7 L50 5 L57 12 L35 43Z','M23 40 Q33 17 56 7 Q49 28 32 45Z','M25 40 Q34 13 57 5 L46 27 L48 31 L33 45Z'];d=blades[v%5]
 return path(d)+line('M30 39 L49 12',PALE,2.1)+path('M19 35 Q25 38 38 46 L34 50 L16 40Z',B)+path('M24 43 L29 47 L14 59 L9 54Z',H)+line('M13 53 L19 55 M16 49 L22 51 M19 46 L25 48',GOLD,1.5)+circ(10,55,3,B)
def leaf(x,y,a=0,s=1):return g(path('M0 13 Q-16 -5 10 -16 Q17 4 0 13Z')+line('M0 12 L9 -11 M3 5 L-4 -1',PALE,1.4),f'translate({x} {y}) rotate({a}) scale({s})')
def gem(x,y,s=1,rot=0):return g(path('M0 -15 L11 -7 L10 8 L0 16 L-11 8 L-12 -6Z')+path('M0 -15 L0 16 L-11 8 L-12 -6Z',H,'none')+line('M0 -15 L0 16 M-12 -6 L11 -7',PALE,1.1),f'translate({x} {y}) rotate({rot}) scale({s})')
def petal(x,y,rot,s=1):return g(path('M0 0 Q-11 -11 -1 -24 Q12 -11 0 0Z')+line('M0 -3 L-1 -19',PALE,1.2),f'translate({x} {y}) rotate({rot}) scale({s})')
def ink_motif(k,x,y,s=1):return motif(k,x,y,s,'#82432f')

def art(shape,k,v):
 m=lambda x=32,y=32,s=1:motif(k,x,y,s)
 if shape in ('sword','saber','flying','dagger'):
  if shape=='dagger':
   s=g(blade(v),'translate(5 9) scale(.78)');return s+(g(blade(1),'translate(47 -1) rotate(75) scale(.65)') if v else motif(k,43,19,.38))
  s=blade(v,shape)
  if shape=='flying':s=line('M8 39 Q-1 19 32 10 M15 54 Q40 61 56 32',GOLD,1.6)+s+star(52,34,4)
  return s+motif(k,40,24,.5)
 if shape=='spear':
  return path('M11 59 L6 55 L43 14 L47 18Z',B)+path('M43 25 L36 20 L44 8 L56 5 L53 19 L46 30Z' if v==1 else 'M38 23 L40 11 L57 4 L54 21 L46 29Z')+line('M43 23 L53 9',PALE,2)+m(47,18,.48)+g(rect(0,0,13,5,1,H),'translate(31 28) rotate(-48)')
 if shape=='staff':
  s=g(rect(0,0,11,64,5,F)+line('M3 8 V54',PALE,1.8),'translate(48 4) rotate(43) scale(.78)')
  for a,b in [(49,11),(13,50)]:s+=g(rect(-7,-4,14,8,2,B),'translate(%d %d) rotate(42)'%(a,b))
  return s+m(31,31,.64)
 if shape=='bow':
  d='M13 8 Q52 9 49 31 Q50 51 13 56 Q24 43 25 31 Q23 16 13 8Z' if v==1 else 'M11 7 Q28 15 41 13 L53 31 L41 51 Q28 47 11 57 L26 31Z'
  return path(d)+line('M13 8 L13 56',GOLD,1.7)+path('M9 29 L52 29 L59 33 L52 37 L9 34Z',H)+m(40,31,.5)+star(50,10,3)
 if shape=='wand':
  return path('M10 56 L6 51 Q18 39 28 28 L39 15 L45 22 L33 37 L17 59Z',B)+path('M32 29 Q19 16 33 9 L38 3 L43 10 L54 7 L59 16 L53 30 L43 35Z')+gem(44,17,.65)+m(44,17,.52)+line('M12 52 L35 30',GOLD,1.8)
 if shape in ('fist','glove'):
  fingers='M11 30 L11 20 Q12 13 19 17 L20 11 Q25 6 30 14 L31 9 Q37 6 41 15 L43 12 Q50 13 50 22 L52 34 L43 48 L43 57 H20 L20 45 L11 40Z' if shape=='glove' else 'M10 27 L12 16 L20 12 L27 15 L32 10 L40 13 L46 11 L54 20 L54 34 L44 45 L44 57 H18 L18 43 L10 36Z'
  return path(fingers)+path('M18 44 L45 44 L44 57 L18 57Z',B)+path('M14 30 Q21 23 28 28 L34 38 L27 45 L13 36Z',H)+line('M22 17 V25 M32 16 V25 M42 17 V25',PALE,2)+m(36,34,.72)+line('M22 51 H40',GOLD,2)
 if shape=='fan':
  s=path('M32 53 L7 16 Q32 -5 57 16 L32 53Z')+path('M7 16 Q32 -5 57 16 L53 23 Q32 4 11 23Z',B)
  for x,y in [(13,21),(22,15),(32,13),(42,15),(51,21)]:s+=line(f'M32 51 L{x} {y}',GOLD,1.5)
  return s+circ(32,53,4,H)+m(32,27,.63)
 if shape=='brush':return g(path('M-4 -27 L4 -27 L5 12 L-5 12Z',B)+rect(-5,9,10,8,1,F)+path('M-5 17 Q-12 22 0 30 Q12 22 5 17Z',H)+line('M0 -24 V7',GOLD,1.8),'translate(32 30) rotate(39)')+m(45,17,.45)
 if shape in ('compass','mirror','plate','array'):
  if shape=='plate':
   outlines=['M8 15 L51 10 L58 38 L16 53 L6 38Z','M32 5 L57 22 L53 49 L32 59 L11 49 L7 22Z','M8 9 L55 16 L49 55 L12 48Z','M10 10 L53 6 L58 34 L40 56 L9 48 L16 30Z'];return path(outlines[v%4])+path('M14 20 L47 16 L51 35 L20 45Z',B)+m(33,30,1.15)+line('M13 41 L20 46 L51 37',GOLD,2)
  if shape=='array':
   # Distinct topology is based on formation description, not random ornament.
   n=[3,4,4,8,5,5,4,6,7,4,6,4,6,5,5,8][v]; p=radial(n,21,32,32);s=ell(32,34,26,22,B)+ell(32,31,25,23,F)+poly(p,'none',GOLD,1.8)+circ(32,31,13,B,GOLD,1.7)+m(32,31,.78)
   for i,(x,y) in enumerate(p):
    if v in [0,4,14]:s+=g(path('M-2 7 V-9 L8 -6 L-2 -2Z',H,GOLD,1.2),f'translate({x} {y}) rotate({i*360/n}) scale(.64)')
    elif v in [2,3,9,15]:s+=g(rect(-4,-5,8,10,1,B,GOLD,1.2),f'translate({x} {y}) rotate({i*360/n})')
    elif v==5:s+=g(path('M-4 4 L0 -7 L4 4Z',H,GOLD,1),f'translate({x} {y})')
    else:s+=circ(x,y,3.2,H,GOLD,1)
   if v in [12,13]:s+=ell(32,31,18,18,'none',PALE,1.3)
   return s
  s=circ(32,30,25,B,GOLD,2)+circ(32,30,20,F,GOLD,2)+m(32,30,1.25)
  if shape=='compass':s+=poly(radial(8,23,32,30),'none',GOLD,1.2)+path('M32 8 L36 30 L32 52 L28 30Z',H)
  else:
   for x,y in radial(4 if v==0 else 6,23,32,30):s+=circ(x,y,2.4,H,GOLD,1)
   s+=path('M27 53 H37 L41 59 H23Z',B)
  return s
 if shape=='hat':
  ds=['M11 44 L16 15 L32 8 L48 15 L53 44 Q32 55 11 44Z','M10 45 L17 20 L22 12 L32 4 L43 14 L48 26 L54 45Z','M7 40 Q7 13 32 8 Q57 13 57 40 L46 50 L18 50Z','M8 46 L12 13 L20 23 L32 5 L44 23 L52 13 L56 46Z'];s=path(ds[v])+path('M8 43 Q32 48 56 43 L53 53 Q32 60 11 53Z',B)+m(32,33,1)
  if v==0:
   for x in range(20,46,6):s+=line(f'M{x} 19 L{x-3} 43',GOLD,1.2)
  if v==2:s+=line('M13 34 Q32 4 51 34 M17 40 Q32 17 47 40',PALE,2)
  if v==3:s+=''.join(star(x,y,2.5) for x,y in radial(7,15,32,33))
  return s
 if shape=='armor':
  ds=['M18 9 L27 13 L37 13 L46 9 L58 22 L48 30 L45 24 L47 56 H17 L19 24 L16 30 L6 22Z','M17 8 L26 15 H38 L47 8 L57 22 L48 35 L44 29 L49 53 L32 58 L15 53 L20 29 L16 35 L7 22Z','', 'M19 8 L28 15 L36 15 L45 8 L55 17 L48 33 L42 26 L55 55 L33 59 L9 55 L22 26 L16 33 L9 17Z','M15 10 L25 15 H39 L49 10 L58 23 L46 30 L50 51 L32 59 L14 51 L18 30 L6 23Z'];s=path(ds[v])+path('M24 13 L32 23 L40 13 L43 21 L32 34 L21 21Z',H)+path('M17 43 L47 43 L48 48 H16Z',B)+m(32,37,.77)
  if v==1:s+=line('M13 20 L21 26 L18 33 M51 20 L43 26 L46 33',GOLD,2)
  if v==4:s+=line('M18 30 H25 L32 36 L39 30 H46 M20 51 H44',PALE,2)
  return s
 if shape=='boots':
  def shoe(a):
   top=10 if v==2 else 23 if v==0 else 15;d=f'M-9 {top} L8 {top-3} L10 35 Q23 34 23 44 Q16 49 -10 47 L-14 42Z';return g(path(d)+path('M-14 41 Q2 45 23 42 V48 Q7 54 -13 48Z',B)+line(f'M-7 {top+4} H7',GOLD,2)+motif(k,2,34,.61),f'translate({a} 4) scale(.76)')
  return shoe(16)+g(shoe(16),'translate(23 10)')
 if shape=='neck':
  s=line('M12 9 Q8 32 32 41 Q56 32 52 9',GOLD if v else '#d2a779',3.6)
  if v>=3:
   for x,y in [(12,15),(15,26),(22,34),(32,38),(42,34),(49,26),(52,15)]:s+=circ(x,y,3.7,F)
  s+=gem(32,45,.8) if v in [1,2] else ell(32,45,9,12,F)
  return s+m(32,45,.55)+star(40,40,3)
 if shape in ('ring','thumb','bracelet'):
  if shape=='bracelet':
   if v==0:return ''.join(circ(x,y,5.6,F) for x,y in radial(11,20,32,32))+m(32,32,.8)
   return ell(32,32,24,20,F)+ell(32,32,14,11,B)+ell(32,32,12,9,'#132c35',DARK,1.5)+m(32,13,.48)+m(32,51,.48)
  s=ell(32,36,23,20,F)+ell(32,36,14 if shape=='ring' else 12,11,'#132c35',DARK,2)+line('M12 34 Q12 15 33 16',PALE,2)
  if shape=='thumb':s+=path('M11 24 Q32 15 53 24 L51 35 Q32 24 13 35Z',H)+m(32,26,.65)
  elif v==0:s+=path('M20 14 Q32 5 44 14 L45 27 Q32 33 19 27Z',B)+m(32,20,.57)
  elif v==1:s+=path('M22 20 L17 8 L28 13 L32 4 L38 13 L48 8 L43 21 L32 27Z')+m(32,16,.65)
  else:s+=gem(32,17,.85)+m(32,17,.61)
  return s
 if shape in ('jadepend','token','talisman','paper','tablet'):
  if shape=='jadepend':
   ds=['M32 10 Q48 10 49 28 L43 48 L32 54 L18 48 L15 26Z','M32 9 L50 25 L44 48 L32 54 L20 48 L14 25Z','M32 9 L50 17 L52 37 L32 55 L12 37 L14 17Z','M32 10 A22 22 0 1 1 31.9 10Z','M32 7 L53 28 L43 49 L32 57 L21 49 L11 28Z'];s=path(ds[v%5])+circ(32,13,3.2,B,GOLD,1.3)+m(32,33,1.25)+line('M32 10 V4',GOLD,2.2);return s
  if shape=='token':return path('M22 8 L42 8 L51 17 V50 L43 58 H21 L13 50 V17Z')+path('M20 17 H44 V48 H20Z',B,GOLD,1.5)+m(32,32,.87)+circ(32,12,2.5,PALE)+line('M29 6 Q32 0 35 6',GOLD,2)
  if shape=='tablet':
   ds=['M12 11 L51 7 L54 30 L45 55 L15 52 L8 29Z','M14 7 L49 7 L56 21 L50 55 L14 58 L8 39Z','M8 12 L46 5 L57 27 L41 55 L26 49 L11 57Z','M12 7 L51 8 L54 34 L44 41 L40 55 L12 49Z'];return path(ds[v%4])+m(32,30,1.35)+line('M14 44 L29 48 M40 14 L49 17',GOLD,2)
  if shape=='paper':
   ds=['M11 11 Q28 7 50 12 L54 48 Q35 46 13 56Z','M12 8 L53 12 L48 27 L52 44 L38 55 L30 49 L12 57 L15 31Z','M10 12 L45 7 L53 26 L45 45 L51 54 L13 57Z','M13 9 L51 7 L53 44 L41 57 L15 51Z'];return path(ds[v%4])+ink_motif(k,32,30,1.1)+line('M17 14 L42 11 M20 48 L37 45','#85613f',1.5)
  # Paper seals: deliberate folds, varying seal geometry and actual talisman motif.
  d=['M15 9 L49 9 L51 53 L32 58 L13 53Z','M17 7 L48 13 L47 55 L30 52 L13 57Z','M12 13 L32 5 L52 13 L46 58 L18 54Z','M18 6 H46 L53 23 L47 55 L32 51 L17 55 L11 23Z'][v%4]
  return path(d)+path('M20 13 H44 L43 50 H21Z','none','#9b633d',1.4)+ink_motif(k,32,32,1.24)+line('M23 18 H41 M25 46 H39','#b35c3f',1.6)+circ(32,12,2.6,B,GOLD,1)
 if shape=='orb':
  s=ell(32,33,23,23,F,GOLD,1.5)+ell(25,24,9,5,H,'none',0)+m(32,33,1.4)
  if v%3==0:s+=ell(32,33,27,12,'none',GOLD,1.8)
  elif v%3==1:s+=line('M12 40 Q2 24 16 13 M49 13 Q61 26 52 44',GOLD,2.2)
  else:s+=poly(radial(6,25,32,33),'none',GOLD,1.2)
  return s+star(46,14,3.5)
 if shape=='bell':
  return path('M23 10 Q32 3 41 10 V17 Q49 20 49 35 L55 48 Q32 58 9 48 L15 35 Q15 20 23 17Z')+ell(32,49,23,7,B)+circ(32,54,5,H)+line('M16 38 Q32 45 48 38 M19 25 Q32 30 45 25',GOLD,2)+m(32,32,.7)
 if shape=='sealblock':
  s=path('M9 31 L35 22 L55 33 L31 44Z',H)+path('M9 31 L31 44 V57 L9 44Z')+path('M31 44 L55 33 V46 L31 57Z',B)
  if v==0:s+=path('M21 28 L32 6 L45 26 L35 35Z')
  elif v==1:s+=path('M18 30 L25 16 L30 21 L38 7 L47 28 L35 35Z')
  else:s+=path('M18 30 Q13 14 25 14 L32 5 L39 14 Q51 14 46 30 L32 37Z')
  return s+m(32,25,.7)+line('M14 41 L25 47',GOLD,2)
 if shape=='banner':
  return path('M12 7 L17 7 L17 58 H12Z',B)+path('M16 10 Q32 3 53 14 L48 25 L54 40 Q32 35 16 44Z')+path('M20 14 Q36 9 49 16 L44 25 L48 35 Q32 32 20 39Z','none',GOLD,1.7)+m(33,25,.94)+circ(14,6,3,H)
 if shape=='cauldron':
  return path('M10 24 Q10 12 17 12 L21 25 M43 25 L47 12 Q54 12 54 24 L49 31',B)+path('M10 26 Q10 44 22 50 L18 57 H26 L32 50 L38 57 H46 L42 50 Q54 44 54 26Z')+ell(32,26,22,8,B,GOLD,2)+m(32,39,1)+line('M24 16 Q17 7 28 6 M39 16 Q48 8 37 5',GOLD,1.7)
 if shape=='mask':
  s=path('M9 20 L19 7 L32 10 L45 7 L55 20 L50 45 L32 57 L14 45Z' if v==0 else 'M10 12 Q32 1 54 12 L50 36 Q47 51 32 57 Q17 51 14 36Z')+path('M13 22 L27 26 L23 34 L15 31Z',DARK)+path('M51 22 L37 26 L41 34 L49 31Z',DARK)+path('M32 22 L26 39 L32 45 L38 39Z',H)+m(32,17,.58)+line('M22 47 Q32 52 42 47',GOLD,2)
  return s
 if shape=='shoulder':return path('M7 32 Q12 13 26 10 L39 15 L48 11 L57 28 L47 45 L30 38 L17 52Z')+path('M10 30 L25 19 L42 26 L53 27 L46 37 L28 30 L15 43Z',H)+m(34,31,.7)+line('M17 45 L30 35 L45 41',GOLD,2)
 if shape=='cloak':return path('M20 9 L44 9 L50 23 Q42 38 59 53 L37 58 L28 51 L6 57 Q19 38 14 24Z')+path('M20 9 L32 16 L44 9 L40 25 L32 29 L24 25Z',B)+line('M26 25 Q17 39 15 50 M39 25 Q40 43 50 52',PALE,2)+m(32,39,1)
 if shape in ('bracer','greaves'):
  def one(x,y,angle):
   d='M-11 -18 L11 -18 L9 12 L5 20 L-5 20 L-9 12Z' if shape=='bracer' else 'M-9 -22 Q0 -27 9 -22 L13 -6 L7 21 L-7 21 L-13 -6Z'
   return g(path(d)+path('M-10 -15 H10 L9 -9 H-9Z',B)+path('M-8 11 H8 L7 17 H-7Z',B)+motif(k,0,0,.73),f'translate({x} {y}) rotate({angle}) scale(.85)')
  return one(22,28,-17)+one(44,35,17)
 if shape=='belt':return path('M7 20 Q32 14 57 20 L57 44 Q32 50 7 44Z',B)+rect(23,15,18,34,4,F,GOLD,2)+m(32,32,.79)+rect(10,25,8,14,2,H)+rect(46,25,8,14,2,H)
 if shape=='earrings':
  def e(x,y):return g(ell(0,-14,6,8,'none',GOLD,2.8)+line('M0 -6 V0',GOLD,2)+ (path('M0 0 Q-15 4 0 23 Q15 4 0 0Z') if v==0 else ''.join(petal(0,7,a,.42) for a in [0,90,180,270])+circ(0,7,4,H))+motif(k,0,8,.48),f'translate({x} {y})')
  return e(20,28)+e(44,31)
 if shape=='hairpin':return path('M11 57 L7 53 L42 10 L47 14Z',B)+path('M35 18 Q28 8 40 7 L46 5 L55 10 L58 21 L49 28 L41 24Z')+m(46,16,.76)+line('M49 27 L51 38 L55 42',GOLD,1.8)+circ(55,43,3,H)
 if shape=='sachet':return path('M23 16 L19 7 L45 7 L41 16 Q53 27 52 45 Q50 57 32 58 Q14 57 12 45 Q11 27 23 16Z')+path('M20 15 H44 L43 22 H21Z',B)+m(32,37,1.25)+line('M23 22 Q14 35 18 46 M41 22 Q50 35 46 46',PALE,1.7)+line('M19 17 L7 29 L14 35 M45 17 L57 29 L50 35',GOLD,2)
 # Botanical, stone and artisan materials.
 if shape=='vine':
  s=line('M17 56 Q48 39 32 24 Q24 13 43 6',GOLD,3)
  if v==0:positions=[(20,42,-60,.85),(37,36,40,.85),(29,22,-75,.74),(43,12,40,.69)]
  elif v==1:positions=[(21,42,-80,.87),(39,34,30,.91),(24,22,-72,.84),(42,11,25,.7)]
  else:positions=[(22,38,-62,1.05),(39,20,38,1.12)]
  return s+''.join(leaf(*p) for p in positions)+m(37,31,.42)
 if shape=='root':
  d=['M26 11 Q17 21 23 35 L17 53 L25 56 L32 44 L36 55 L44 51 L40 33 Q48 16 35 11Z','M25 10 Q14 24 23 39 L12 54 L19 58 L30 42 L35 58 L43 54 L39 39 Q49 23 38 10Z','M23 8 L17 24 L24 33 L13 45 L19 55 L30 41 L34 58 L44 56 L42 36 L50 24 L39 9Z'][v%3]
  return path(d)+leaf(25,10,-45,.5)+leaf(38,10,40,.52)+m(31,29,.8)+line('M23 39 L18 46 M38 39 L45 48',GOLD,1.8)
 if shape=='flower':
  n=[6,5,6,8,5,4,7,6,8][v%9];s=line('M32 36 Q30 47 34 59',GOLD,2.5)+leaf(22,47,-75,.55)+leaf(44,49,60,.53)
  s+=''.join(petal(32,29,a+v*7, .93 if v in [0,3,6,8] else .84) for a in range(0,360,360//n)) if 360%n==0 else ''.join(petal(32,29,i*360/n+v*5,.91) for i in range(n))
  return s+circ(32,29,7,H,GOLD,1.5)+m(32,29,.48)
 if shape=='fungus':
  def cap(x,y,s=1,typ=0):
   d=['M-19 0 Q-21 -13 -6 -17 Q10 -22 20 -8 Q23 1 14 5 L-14 5Z','M-17 2 Q-18 -10 -8 -15 Q6 -26 17 -7 L19 2Z','M-20 1 Q-20 -13 -6 -12 Q3 -25 15 -11 L21 0Z','M-20 -1 Q-20 -17 -6 -13 Q0 -24 8 -12 Q23 -17 20 -1 L12 9 L-12 9Z'][typ%4]
   return g(path('M-5 1 L-7 25 Q0 29 7 25 L5 1Z',H)+path(d)+line('M-14 0 Q0 -10 14 0 M-10 5 Q0 1 10 5',GOLD,1.6)+motif(k,0,-7,.48),f'translate({x} {y}) scale({s})')
  if v==4:
   s=path('M27 57 L34 57 Q30 36 35 14 L29 10 Q21 33 27 57Z',B)
   for i in range(9):
    y=12+i*4.6;x=32+(-1 if i%2 else 1)*(5+i*.4);s+=ell(round(x,1),round(y,1),8+i*.6,3.8,F,GOLD,1.1)
   return s+line('M30 51 L33 16',PALE,1.5)
  if v==3:return path('M8 31 Q2 11 21 12 Q31 3 38 16 Q53 10 54 27 Q67 37 49 48 Q43 61 28 50 Q8 58 8 31Z')+path('M17 31 Q12 20 26 19 Q42 15 46 30 Q53 39 38 43 Q27 51 19 40Z',B)+line('M21 24 Q31 16 42 30 M21 39 Q29 47 40 38',PALE,1.8)+m(32,32,.63)
  if v in (2,3):return cap(19,27,.76,v)+cap(41,33,.82,v)
  return cap(32,30,1.12,v)
 if shape=='bamboo':
  s='';n=2 if v in [1,2] else 3
  for i in range(n):
   x=19+i*12; y=12+i*4; s+=g(rect(-5,-1,10,43-i*3,2,F)+''.join(rect(-6,j,12,4,1,B,GOLD,1) for j in [8,22,35] if j<40-i*3)+line('M-2 2 V40',PALE,1.2),f'translate({x} {y}) rotate({-15+i*16})')
  return s+leaf(42,14,45,.62)+leaf(19,14,-45,.54)+m(34,28,.46)
 if shape=='fruit':
  ds=['M32 18 Q49 9 54 28 Q61 45 43 55 Q26 64 12 47 Q2 33 14 21 Q24 13 32 18Z','M32 11 Q40 4 45 16 Q61 17 53 31 Q65 45 47 48 Q40 62 32 52 Q18 63 14 48 Q0 41 12 30 Q5 14 22 17Z','M32 11 Q52 11 55 29 Q60 45 43 55 Q25 61 12 47 Q4 26 16 16Z','M32 15 Q43 4 55 24 L52 45 Q32 65 12 45 L9 24 Q20 4 32 15Z'];return path(ds[v%4])+leaf(36,12,45,.59)+line('M32 17 L31 6',GOLD,2)+m(32,35,1.2)+ell(21,26,5,3,H,'none',0)
 if shape=='coral':
  s=path('M27 55 L28 36 L18 26 L17 11 L23 9 L26 23 L31 28 L31 9 L37 5 L40 12 L37 26 L44 18 L49 7 L54 11 L51 26 L39 38 L38 55Z')+line('M33 53 V32 L21 19 M35 29 L35 12 M36 36 L48 19',PALE,2.2)+path('M18 54 Q32 49 47 54 L50 58 H14Z',B)
  for (x,y),c in zip([(21,11),(36,9),(51,11),(18,25),(47,26)],['#f4b3a1','#d9b1f1','#f6d98a','#8fe6db','#c9e5a6']):s+=circ(x,y,3.3,c,DARK,.9)
  return s
 if shape in ('grass','seaweed'):
  count=5 if shape=='grass' else 4 if shape=='seaweed' else 6; s=''
  for i in range(count):
   a=(i-(count-1)/2)*(18 if shape!='coral' else 15); y=6+abs(i-(count-1)/2)*7;d=f'M32 57 Q{22-i} 34 32 {y:.1f} Q{43+i} 32 32 57Z' if shape!='seaweed' else f'M32 57 Q18 40 32 30 Q42 18 29 {y:.1f} Q46 18 38 34 Q25 44 32 57Z';s+=g(path(d)+line(f'M32 52 Q29 30 32 {y+4:.1f}',PALE,1.2),f'rotate({a:.1f} 32 57)')
  return s+m(32,39,.65)
 if shape=='seeds':
  s=ell(32,39,25,17,B,GOLD,1.4)
  for i,(x,y) in enumerate([(20,35),(32,31),(43,36),(27,46),(40,46)] if v!=2 else [(22,31),(38,30),(30,43)]):s+=g(ell(0,0,6,10,F)+line('M-2 -6 Q-4 0 0 5',PALE,1.4),f'translate({x} {y}) rotate({(i-2)*18})')
  return s+leaf(32,16,20,.5)+m(32,38,.42)
 if shape in ('rock','crystal','sand','stalactite'):
  if shape=='rock':
   n=[6,7,5,8,6,7,5][v%7]; ps=[]
   for i,(x,y) in enumerate(radial(n,23,32,32,start=-96+(v%5)*7)):
    # purposeful shape variation within rough mineral family; motif is catalog-specific.
    dx=(x-32)*(1+((i+v)%3-1)*.16);dy=(y-32)*(1+((i*2+v)%3-1)*.12);ps.append((32+dx,32+dy))
   s=poly(ps); center=(26+(v%4)*3,29+(v%3)*4)
   for i in range(n):s+=poly([ps[i],ps[(i+1)%n],center],H if i%3==0 else B if i%3==1 else F,DARK,.85)
   return s+m(32,32,.94)+star(46,16,3)
  if shape=='crystal':
   positions=[(32,29,1.25,-9),(15,43,.65,-30),(49,42,.71,26)] if v%3==0 else [(24,29,1.2,-18),(44,36,1,20),(33,49,.58,0)] if v%3==1 else [(32,28,1.34,0),(12,43,.55,-25),(50,43,.66,25)]
   return ''.join(gem(*p) for p in positions)+m(32,30,.78)+star(47,12,3.4)
  if shape=='sand':
   s=path('M8 48 Q11 39 20 39 L26 21 Q30 12 37 23 L43 36 Q52 38 56 48 Q32 60 8 48Z'); coords=[(19,44),(25,38),(31,28),(35,43),(46,46),(30,51),(43,39),(20,50)]
   return s+''.join(poly(radial(4,2.7+(i+v)%3,x,y,20),H if i%2 else B,GOLD,.7) for i,(x,y) in enumerate(coords))+m(33,35,.59)
  return path('M9 9 L55 9 L52 22 L46 27 L43 42 L38 29 L32 56 L26 36 L21 43 L16 27Z')+line('M15 16 H49 M20 22 L27 31 M35 22 L32 46',PALE,2)+m(32,21,.62)+g(path('M0 -6 Q-8 5 0 9 Q8 5 0 -6Z',H),'translate(44 50) scale(.6)')
 if shape in ('ingot','frame'):
  if shape=='frame':return path('M7 15 L57 15 L53 52 H11Z')+path('M16 21 H48 L45 43 H19Z',B)+path('M21 26 H43 L40 38 H24Z','#162d35')+m(32,48,.55)+line('M13 18 L17 47 M51 18 L47 47',GOLD,2)
  w=42 if v%2 else 38;return path(f'M{32-w/2} 20 L{43+v%4} 12 L57 29 L48 49 L12 49 L7 34Z')+path(f'M{32-w/2} 20 L{43+v%4} 12 L57 29 L21 37 L7 34Z',H)+path('M21 37 L57 29 L48 49 L12 49Z',B)+m(32,27,.75)+line('M19 40 L44 36',GOLD,1.8)
 if shape in ('vial','jar','inkwell','powder','inkstick','incense'):
  if shape=='inkstick':return g(rect(-10,-26,20,52,3,F)+rect(-7,-20,14,40,2,B,GOLD,1.5)+motif(k,0,0,1), 'translate(32 32) rotate(25)')
  if shape=='incense':return path('M9 45 H55 L49 54 H15Z',B)+ell(32,45,23,7,F)+g(rect(-2,-28,4,32,1,H),'translate(32 42) rotate(10)')+line('M28 12 Q15 5 25 2 M36 13 Q50 7 42 3',GOLD,2)+m(32,49,.42)
  if shape=='powder':return path('M7 41 Q22 35 28 18 L36 15 Q43 34 57 41 L53 51 Q32 61 11 51Z')+ell(32,46,23,8,B)+''.join(circ(x,y,1.8,H,'none',0) for x,y in [(21,34),(29,28),(37,34),(43,39),(26,38)])+m(32,36,.7)
  if shape=='inkwell':return path('M12 22 L22 13 H42 L52 22 L53 46 L45 54 H19 L11 46Z')+ell(32,23,20,9,B,GOLD,1.5)+ell(32,22,12,5,'#192538',GOLD,1)+m(32,41,.75)
  if shape=='jar':return path('M15 19 Q7 34 13 48 L20 56 H44 L51 48 Q57 34 49 19Z')+rect(12,11,40,12,4,B,GOLD,2)+m(32,38,1.1)+line('M17 29 Q12 39 18 47',PALE,2)
  ds=['M24 15 H40 V25 Q52 30 50 45 Q48 58 32 58 Q16 58 14 45 Q12 30 24 25Z','M24 14 H40 L41 26 L50 31 L51 49 L42 57 H22 L13 49 L14 31 L23 26Z','M22 16 H42 V25 L54 37 L48 56 H16 L10 37 L22 25Z','M26 16 H38 L42 30 Q57 49 39 57 H25 Q7 49 22 30Z']
  return path(ds[v%4])+rect(22,7,20,10,3,B,GOLD,1.5)+path('M17 36 Q32 30 47 36 L47 47 Q45 53 32 54 Q19 53 17 47Z',H,'none')+m(32,42,.81)+line('M19 34 Q15 43 20 48',PALE,2)
 if shape=='coil':
  s=ell(32,34,25,20,B,GOLD,1.5)
  for j in range(5):s+=ell(32,33,22-j*3,16-j*2,'none',PALE if j%2 else GOLD,2)
  return s+line('M48 45 Q58 50 57 57 L48 57',GOLD,2.7)+m(32,33,.51)
 if shape=='needle':return path('M6 50 L49 9 L57 6 L54 15 L11 56Z')+line('M12 49 L50 12',PALE,2)+path('M13 16 Q2 27 16 33 Q24 37 30 25 L24 22 Q18 30 13 25Z',B)+m(18,23,.46)
 if shape=='bark':return path('M9 14 L23 8 L31 15 L49 8 L55 20 L47 48 L33 56 L24 50 L13 57 L7 43Z')+path('M12 15 L26 17 L25 49 L13 57Z',B)+path('M32 16 L47 12 L45 45 L33 55Z',H)+m(32,32,1.05)
 if shape=='amber':return path('M32 7 Q52 6 56 27 Q61 48 41 56 Q20 61 8 43 Q2 20 22 10Z')+ell(24,22,8,4,H,'none',0)+circ(32,34,15,B,GOLD,1.3)+m(32,34,1.12)
 if shape=='bone':return g(path('M-7 -20 Q-17 -29 -22 -19 Q-24 -9 -12 -8 L-7 8 Q-20 17 -10 24 Q-2 29 2 18 Q12 28 20 17 Q21 9 9 6 L6 -10 Q19 -20 8 -24 Q0 -28 -3 -17Z')+motif(k,0,0,.95),'translate(32 32) rotate(-30)')
 if shape=='hide':return path('M13 8 L25 16 L39 13 L51 6 L53 20 L48 32 L57 45 L46 54 L35 49 L25 57 L13 52 L7 40 L15 30 L8 18Z')+m(32,32,1.3)+line('M18 18 L22 25 M42 18 L38 25 M19 45 L24 40 M43 44 L38 40',GOLD,2)
 if shape=='fang':return path('M12 8 Q46 2 54 26 Q58 46 31 58 Q38 39 28 29 Q19 19 12 8Z')+path('M12 8 Q37 6 46 20 Q28 16 22 20Z',B)+m(37,31,.65)+line('M44 23 Q49 36 38 48',PALE,2)
 if shape=='scales':return ''.join(g(path('M0 -13 Q18 -11 12 4 L0 17 L-12 4 Q-18 -11 0 -13Z')+line('M0 -8 V12',GOLD,1.4),f'translate({x} {y}) scale(.83)') for x,y in [(32,17),(18,34),(46,34),(32,46)])+m(32,33,.62)
 if shape=='feather':return path('M10 56 Q7 21 47 7 L55 7 Q58 33 38 45Z')+line('M8 59 L50 11 M18 47 L15 28 M26 39 L24 20 M34 30 L49 25 M27 40 L41 36',GOLD,2)+m(36,26,.67)
 if shape=='egg':
  # Eggs depict species-specific shell markings, not unverified creature anatomy.
  s=path('M32 6 C46 6 55 30 54 41 C53 55 44 59 32 59 C20 59 11 55 10 41 C9 30 18 6 32 6Z')+ell(24,22,6,9,H,'none',0)
  if v in [1,5]:s+=line('M14 34 L24 30 L32 38 L42 30 L50 36 M20 51 L32 38 L44 52',GOLD,1.9)
  elif v in [2,7]:s+=line('M14 40 L23 30 L19 21 M50 41 L43 30 L48 20',GOLD,1.8)
  elif v in [3,6]:s+=line('M13 44 Q20 28 32 35 Q44 28 51 44',GOLD,1.8)
  else:s+=line('M14 45 Q32 52 50 45',GOLD,1.8)
  return s+m(32,37,1.17)
 if shape in ('pill','cult_fixed','cult_time','cult_crit'):
  # Pill families retain circular pill form. Unique seals encode function; cultivation bands encode realm.
  if shape=='pill':
   r=20+(v%3); x=32;y=33;s=circ(x,y,r,F,GOLD,1.5)+ell(25,24,8,4,H,'none',0)
   # ring variants are packaging/engraving, not changes to in-game effects
   casing=v%6
   if casing==0:s+=ell(32,33,25,11,'none',GOLD,1.6)
   elif casing==1:s+=circ(32,33,17,'none',GOLD,1.6)
   elif casing==2:s+=line('M13 43 Q32 51 51 43 M14 23 Q32 14 50 23',GOLD,1.6)
   elif casing==3:s+=poly(radial(6,18,32,33),'none',GOLD,1.4)
   elif casing==4:s+=line('M15 18 Q7 30 14 45 M50 18 Q57 30 50 45',GOLD,2)
   else:s+=poly(radial(4,22,32,33),'none',GOLD,1.5)
   s+=m(32,33,1.17)
   if v==26:s=poly(radial(6,24,32,33),F,GOLD,1.8)+circ(32,33,17,B,GOLD,1.5)+m(32,33,1.05)+path('M15 44 L32 57 L49 44 L32 49Z',H,GOLD,1.5)
   if v==38:s+=line('M18 51 Q32 58 46 51',PALE,1.5)
   if v==29:s=path('M32 7 L47 16 L57 32 L47 49 L32 58 L17 49 L7 32 L17 16Z',F,GOLD,1.5)+circ(32,32,17,B,GOLD,1.3)+''.join(g(path('M0 0 Q-9 -5 0 -15 Q9 -5 0 0Z',H,GOLD,1),f'translate(32 32) rotate({a})') for a in [0,72,144,216,288])+circ(32,32,4,H)
   return s+star(47,13,3.2)
  # Cultivation pills: fixed XP faceted shell, time-rate ring orbit, crit-rate pointed crown.
  realm=v
  if shape=='cult_fixed':s=poly(radial(6+realm%4,23,32,32,realm*9))+circ(32,32,18,B,GOLD,1.3)
  elif shape=='cult_time':s=ell(32,32,21,24)+ell(32,32,26,11,'none',GOLD,2)+circ(32,32,17,B,GOLD,1.4)
  else:s=poly([(32+math.cos(math.radians(i*45-90))*(24 if i%2==0 else 19),32+math.sin(math.radians(i*45-90))*(24 if i%2==0 else 19)) for i in range(8)])+circ(32,32,17,B,GOLD,1.3)
  # Ten ranks have explicit different symbols rather than random seeds or color-only edits.
  s+=m(32,32,1.05)
  for x,y in radial(1+realm%5,22,32,32, -90+realm*7):s+=circ(x,y,1.9,H,GOLD,.8)
  if realm>=5:s+=line('M15 47 Q32 58 49 47',GOLD,1.6)
  return s+star(47,11,3)
 raise ValueError('Unhandled shape '+shape)

# Cultivation pill catalogue (master/pill-catalog.js, verified source SHA).
realms='luyen_the luyen_khi truc_co kim_dan nguyen_anh hoa_than luyen_hu hop_the dai_thua do_kiep'.split()
name_sets=[['Tụ Khí Tán','Dẫn Linh Đan','Bồi Nguyên Đan','Tụ Nguyên Đan','Uẩn Anh Đan','Ngưng Thần Đan','Thái Hư Đan','Hỗn Nguyên Đan','Vạn Pháp Đan','Tạo Hóa Tiên Đan'],['Hoạt Huyết Hoàn','Thanh Linh Đan','Tụ Linh Đan','Thiên Nguyên Đan','Tử Phủ Đan','Tụ Thần Ngộ Đạo Đan','Động Hư Đan','Quy Nhất Đan','Vô Cực Đan','Cửu Chuyển Linh Đan'],['Khai Khiếu Đan','Linh Giác Đan','Thông Mạch Đan','Kim Tủy Đan','Linh Hồn Đan','Thần Niệm Đan','Phá Vọng Đan','Thiên Tâm Đan','Đại Đạo Đan','Hồng Mông Đan']]
materials=['wood','jade','stone','gold','sea','ivory','dark','amber','violet','gold']
motifs=[['wind','leaf','mountain','sun','seed','moon','vortex','unity','pentad','lotus'],['drop','leaf','vortex','sun','gate','eye','moon','unity','rings','nine'],['eye','star','channel','bone','moon','compass','crack','lotus','seal','pentad']]
def rows():
 result=[]
 for line_ in (ROOT/'design.tsv').read_text().splitlines():
  if not line_.strip() or line_.strip().startswith('#'):continue
  id_,name,shape,mat,mot,v,fallback=line_.strip().split('|');result.append(dict(id=id_,name=name,shape=shape,material=mat,motif=mot,variant=int(v),fallbackIcon=fallback))
 for j,(typ,shape) in enumerate([('fixed_exp','cult_fixed'),('time_rate','cult_time'),('crit_rate','cult_crit')]):
  for i,realm in enumerate(realms):
   if j==0 and i==0:continue
   result.append(dict(id=f'pill_{typ}_{realm}',name=name_sets[j][i],shape=shape,material=materials[i],motif=motifs[j][i],variant=i,fallbackIcon='flame'))
 return result

def batch(id_,r):
 if id_.startswith('herb04_'):return '003-herbs'
 if id_.startswith('ore04_') or id_.startswith('ref04_'):return '004-ores-refined'
 if id_.startswith(('tre04_','egg_pet04_','wild04_')) or id_ in ['seed04','feed04','lens04','ink04']:return '005-treasures-eggs-wild'
 if id_.startswith(('form04_','charm04_')):return '007-formations-talismans'
 if id_.startswith('pill_') or id_.endswith('Pill') or id_ in ['antidote','essence']:return '006-pills'
 if id_ in GEAR_IDS:return '002-gear'
 return '008-resources'
GEAR_IDS=set(json.loads((ROOT/'inventory-expected.json').read_text())['gearIDs'])

def svg(row):
 hi,mid,lo=P[row['material']];sh=art(row['shape'],row['motif'],row['variant']);sh=g(sh,'translate(2 2) scale(.9375)')
 return f'<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64" stroke-linecap="round" stroke-linejoin="round"><defs><linearGradient id="m" x1="0" y1="0" x2=".9" y2="1"><stop stop-color="{hi}"/><stop offset=".49" stop-color="{mid}"/><stop offset="1" stop-color="{lo}"/></linearGradient><linearGradient id="h" x2="1" y2="1"><stop stop-color="{hi}"/><stop offset="1" stop-color="{mid}"/></linearGradient><linearGradient id="b" x2="0" y2="1"><stop stop-color="{mid}"/><stop offset="1" stop-color="{lo}"/></linearGradient></defs>{sh}</svg>'

def safe_check(data):
 root=ET.fromstring(data); allowed={'svg','defs','linearGradient','radialGradient','stop','g','path','ellipse','circle','rect','polygon','polyline','line'}
 assert root.attrib.get('viewBox')=='0 0 64 64'
 for e in root.iter():
  assert e.tag.split('}')[-1] in allowed, e.tag
  for a,b in e.attrib.items():
   assert not a.lower().startswith('on') and 'href' not in a.lower() and not re.search(r'url\((?!#)',b,re.I), (a,b)

def main():
 old=json.loads((ROOT/'source-lot001.json').read_text())['items']; new=rows(); assert len(new)==353,(len(new)); assert len(set(x['id'] for x in new+old))==377
 all_rows=[]
 for x in old:
  data=base64.b64decode(x['dataUri'].split(',',1)[1]);assert hashlib.sha256(data).hexdigest()==x['sha256']; (MASTER/(x['id']+'.svg')).write_bytes(data);(RUNTIME/(x['id']+'.svg')).write_bytes(data);all_rows.append(dict(id=x['id'],name=x['name'],shape='recovered_original',material='approved_lot001',motif=x['motif'],variant=0,fallbackIcon=x['fallbackIcon'],batch='001-approved',source='gallery-runtime-recovered',description=x['description']))
 for x in new:
  data=svg(x); master=data.replace('><','>\n<')+'\n'; (MASTER/(x['id']+'.svg')).write_text(master); (RUNTIME/(x['id']+'.svg')).write_text(re.sub(r' +/>','/>',data)+'\n'); x['batch']=batch(x['id'],x);x['source']='authored-vector-construction';all_rows.append(x)
 # Structural and raster checks. Each visual derivative is rendered at true UI size, with no external dependencies.
 qa=[]; thumbs={}; hashes=set(); pixelhashes=set(); bad=[]
 for x in all_rows:
  p=RUNTIME/(x['id']+'.svg');data=p.read_bytes();master=(MASTER/p.name).read_bytes(); sha=hashlib.sha256(data).hexdigest();safe_check(data);assert sha not in hashes, x['id'];hashes.add(sha)
  renders={};bounds={}
  for size in [28,40,64]:
   im=Image.open(io.BytesIO(cairosvg.svg2png(bytestring=data,output_width=size,output_height=size))).convert('RGBA');renders[size]=im;bb=im.getchannel('A').getbbox();bounds[str(size)]=bb
   if not bb or bb[0]<=0 or bb[1]<=0 or bb[2]>=size or bb[3]>=size:bad.append((x['id'],size,bb))
  master_im=Image.open(io.BytesIO(cairosvg.svg2png(bytestring=master,output_width=64,output_height=64))).convert('RGBA');assert master_im.tobytes()==renders[64].tobytes(),x['id'];ph=hashlib.sha256(renders[64].tobytes()).hexdigest();
  if ph in pixelhashes:bad.append((x['id'],'duplicate pixels'))
  pixelhashes.add(ph);thumbs[x['id']]=renders
  x.update(path=str(p.relative_to(ROOT)),master=str((MASTER/p.name).relative_to(ROOT)),sha256=sha,bytes=len(data),pixelHash=ph)
  qa.append(dict(id=x['id'],bounds=bounds,sha256=sha,pixelHash=ph,masterPixelEqual=True,safeSvg=True))
 print('ROWS',len(all_rows),'bytes',sum(x['bytes'] for x in all_rows),'max',max(x['bytes'] for x in all_rows),'issues',bad)
 (ROOT/'catalog-mapping.json').write_text(json.dumps({'sourceSha':'1c2f783a4cec6cb71323d844a5d62fb5d5848069','rows':all_rows},ensure_ascii=False,indent=2));(ROOT/'render-qa.json').write_text(json.dumps({'renderCount':len(qa)*3,'issues':bad,'rows':qa},ensure_ascii=False,indent=2));
 # Sheets organized by batch; names and IDs visible, actual 40 px sample at right.
 font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11); head=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',20)
 sheets=ROOT/'contact-sheets';sheets.mkdir(exist_ok=True)
 for b in sorted(set(x['batch'] for x in all_rows)):
  group=[x for x in all_rows if x['batch']==b]
  for page in range(0,len(group),48):
   chunk=group[page:page+48]; w=8*150; h=50+math.ceil(len(chunk)/8)*112;im=Image.new('RGB',(w,h),'#091b1b');d=ImageDraw.Draw(im);d.text((15,12),f'TTPT | {b} | {page+1}-{page+len(chunk)}/{len(group)}',font=head,fill='#e5d3a3')
   for i,x in enumerate(chunk):
    xx=(i%8)*150;yy=50+(i//8)*112;d.rounded_rectangle((xx+3,yy+2,xx+146,yy+108),radius=6,fill='#172e2e',outline='#365451');im.paste(thumbs[x['id']][64],(xx+10,yy+7),thumbs[x['id']][64]);im.paste(thumbs[x['id']][40],(xx+91,yy+20),thumbs[x['id']][40]); name=x['name'];
    if d.textlength(name,font=font)>140:
     while d.textlength(name+'…',font=font)>140:name=name[:-1]
     name+='…'
    d.text((xx+7,yy+76),name,font=font,fill='#f1e8d3'); id_=x['id'];
    if d.textlength(id_,font=font)>140:
     while d.textlength(id_+'…',font=font)>140:id_=id_[:-1]
     id_+='…'
    d.text((xx+7,yy+91),id_,font=font,fill='#95b8aa')
   im.save(sheets/f'{b}-{page//48+1}.png')
 print('BATCHES',[(b,sum(x['batch']==b for x in all_rows)) for b in sorted(set(x['batch'] for x in all_rows))]); print('sheets',len(list(sheets.glob('*.png'))))
if __name__=='__main__':main()
