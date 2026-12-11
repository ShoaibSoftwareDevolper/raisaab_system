#!/usr/bin/env python3
"""Builds report.html (Mahliv house style, visual-first) and renders the PDF.
Usage: python3 clients/coachtaf/strategy-review/build.py   (from the repo root)"""
import os, re, subprocess, pathlib

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[2]
LOGOS = ROOT / 'public/assets/clients/coachtaf/images/logos'
OUT_PDF = ROOT / 'public/assets/clients/coachtaf/docs/Coach-Taf-Strategy-Review-v1.pdf'

A = '../assets/'            # clients/coachtaf/assets -> public/assets/clients/coachtaf
PH = A + 'web/coach-photos/'
G, INK, MUTE, SOFT, LINE, GT, RED = '#2E6B3A', '#16161C', '#77767E', '#A3A2A8', '#DEDDDA', '#EEF2EC', '#B04A3F'
BRAND = {'linkedin': '#0A66C2', 'instagram': '#E4405F', 'facebook': '#0866FF', 'tiktok': '#16161C', 'amazon': '#FF9900',
         'substack': '#FF6719', 'eventbrite': '#F05537', 'gmail': '#EA4335', 'youtube': '#FF0000', 'x': '#16161C'}

def logo(name, size=6, color=None):
    s = (LOGOS / f'{name}.svg').read_text()
    s = re.sub(r'<title>.*?</title>', '', s)
    c = color or BRAND.get(name, INK)
    return s.replace('<svg ', f'<svg style="width:{size}mm;height:{size}mm;fill:{c};display:inline-block;vertical-align:middle;flex:none" ', 1)

I = {
 'eye': '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 'usercheck': '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6"/><path d="M16 11l2 2 4-4"/>',
 'award': '<circle cx="12" cy="9" r="6"/><path d="M8.5 14 7 22l5-3 5 3-1.5-8"/>',
 'shield': '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
 'arrowur': '<path d="M7 17 17 7"/><path d="M8 7h9v9"/>',
 'book': '<path d="M4 4h11a3 3 0 0 1 3 3v13H7a3 3 0 0 1-3-3z"/><path d="M4 17a3 3 0 0 1 3-3h11"/>',
 'chat': '<path d="M4 5h16v11H9l-5 4z"/>',
 'compass': '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5 13.5 13.5 8.5 15.5 10.5 10.5z"/>',
 'search': '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
 'pen': '<path d="M4 20h4L20 8l-4-4L4 16z"/>',
 'video': '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3"/>',
 'scissors': '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.5 8 20 19M8.5 16 20 5"/>',
 'layers': '<path d="M12 3 2 8l10 5 10-5z"/><path d="M2 13l10 5 10-5"/>',
 'chart': '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
 'palette': '<circle cx="12" cy="12" r="9"/><circle cx="8.5" cy="10" r="1"/><circle cx="12" cy="7.5" r="1"/><circle cx="15.5" cy="10" r="1"/>',
 'trophy': '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
 'star': '<path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9z"/>',
 'plus': '<path d="M12 5v14M5 12h14"/>',
 'trend': '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
 'user': '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
 'ab': '<rect x="3" y="5" width="7" height="14" rx="1.5"/><rect x="14" y="5" width="7" height="14" rx="1.5"/>',
 'calendar': '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
 'moon': '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
 'flag': '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
 'gear': '<circle cx="12" cy="12" r="3.2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
 'mic': '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
 'lock': '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
 'mail': '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
 'send': '<path d="M22 2 11 13"/><path d="M22 2l-7 20-4-9-9-4z"/>',
 'film': '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4"/>',
 'bulb': '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
 'doc': '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5"/>',
 'check': '<path d="M5 12l5 5 9-10"/>',
 'x': '<path d="M6 6l12 12M18 6 6 18"/>',
 'qr': '<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM18 18h3v3h-3z"/>',
 'camera': '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
 'people': '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.5 3-5.5 7-5.5s7 2 7 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5c2.4.5 4 2.2 4 5.5"/>',
 'heart': '<path d="M12 20s-7-4.4-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.6-9 9-9 9z"/>',
 'cup': '<path d="M4 8h13v5a6 6 0 0 1-12 0z"/><path d="M17 9h2a2 2 0 0 1 0 4h-2M8 3v2M12 3v2"/>',
 'hand': '<path d="M3 12l4-4 4 3 4-3 6 5-6 5-4-3-4 3z"/>',
 'id': '<rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M8 17h8"/>',
 'hash': '<path d="M5 9h14M5 15h14M10 3 8 21M16 3l-2 18"/>',
 'image': '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5L5 20"/>',
 'clock': '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 'warn': '<path d="M12 3 2 21h20z"/><path d="M12 10v5M12 18h.01"/>',
 'type': '<path d="M4 7V4h16v3M9 20h6M12 4v16"/>',
 'repeat': '<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>',
}

def ic(name, size=6, color=INK, sw=1.5):
    return (f'<svg viewBox="0 0 24 24" style="width:{size}mm;height:{size}mm;fill:none;stroke:{color};stroke-width:{sw};'
            f'stroke-linecap:round;stroke-linejoin:round;display:inline-block;vertical-align:middle;flex:none">{I[name]}</svg>')

def circ(name, d=14, color=INK, fill='var(--bg)', inner=None):
    return (f'<div style="width:{d}mm;height:{d}mm;border:.3mm solid {color};border-radius:50%;display:flex;align-items:center;'
            f'justify-content:center;background:{fill};flex:none">{inner or ic(name, d*0.42, color)}</div>')

def phone(img, w=42, hook='', label='', pos='50% 30%', ui=True, extra='', shade=True):
    h = w * 574 / 278
    s = f'<div class="phone" style="width:{w}mm;height:{h:.1f}mm"><div class="scr"><img src="{img}" style="object-position:{pos}">'
    if shade: s += '<div class="shade"></div>'
    if label: s += f'<div class="ph-lab">{label}</div>'
    if hook: s += f'<div class="ph-hook" style="font-size:{w*0.2:.1f}pt">{hook}</div>'
    if ui: s += ('<div class="ph-ui">' + ic('heart', 3.6, '#fff', 1.8) + ic('chat', 3.6, '#fff', 1.8) + ic('send', 3.6, '#fff', 1.8) + '</div>')
    return s + extra + f'</div><img class="frame" src="{A}images/phone-frame.png"></div>'

def foot(n): return f'<div class="foot"><span><span class="tri"></span>MAHLIV SOFTWARES</span><span>{n:02d}</span></div>'
def head(eye, h1, lead=''):
    return f'<div class="eye">{eye}</div><h1>{h1}</h1>' + (f'<p class="lead">{lead}</p>' if lead else '')

CSS = (HERE / 'style.css').read_text()

pages = []

# 01 COVER
pages.append(f'''<section class="page" style="padding:0">
<div style="position:absolute;inset:11mm;border:.25mm solid #E4E3E0"></div>
{''.join(f'<div style="position:absolute;{a}:10mm;{b}:10mm;width:4mm;height:4mm;border-{a}:.3mm solid #999;border-{b}:.3mm solid #999"></div>' for a in ('left','right') for b in ('top','bottom'))}
<div style="position:absolute;left:0;right:0;top:58mm;text-align:center">
 <div class="eye">Strategy review · Manual V2.1</div>
 <img src="../../mahliv/assets/logos/mahliv-software.png" style="width:120mm;margin:10mm auto 9mm;display:block">
 <div style="font:300 24pt P">Your Eight Questions, <b style="font-weight:700;font-style:italic">Answered</b></div>
 <p class="lead" style="margin:4mm auto 0;max-width:180mm;text-align:center">Shown, not just told: what we understood, what is strong, what is missing and the next 90 days.</p>
 <div style="display:flex;gap:5mm;justify-content:center;margin-top:9mm;opacity:.9">{logo('linkedin',6)}{logo('instagram',6)}{logo('facebook',6)}{logo('tiktok',6)}{logo('substack',6)}{logo('amazon',6)}</div>
</div>
<div style="position:absolute;left:24mm;bottom:22mm;display:flex;align-items:center;gap:5mm"><span class="lab">Prepared for</span>
 <div style="border:.3mm solid var(--line);padding:2mm 3mm;background:#fff"><img src="{A}logo-animation/05-full-logo-lockup.svg" style="height:7mm;display:block"></div></div>
<div style="position:absolute;right:24mm;bottom:22mm;text-align:right"><div style="font:400 11pt P;letter-spacing:.06em">mahlivsofts.com</div><div class="lab" style="margin-top:1.5mm">Mahliv Softwares · Lahore, Pakistan</div></div>
</section>''')

# 02 SHORT VERSION
def item(iconhtml, txt): return f'<div class="it">{iconhtml}<span>{txt}</span></div>'
pages.append(f'''<section class="page">{head('The short version','The Direction Is <b>Right</b>','Keep what works, sharpen four things, add four things.')}
<div class="row" style="margin-top:7mm;gap:8mm">
 <div class="col tile">{circ('shield',16,G)}<h3 style="text-align:center;margin-top:3mm">Keep</h3>
  {item(ic('award',5),'Authority over virality')}{item(ic('book',5),'Memoir as the engine')}{item(ic('shield',5),'Integrity rules, section 23')}{item(ic('doc',5),'Your four V2.1 proposals')}</div>
 <div class="col tile">{circ('trend',16)}<h3 style="text-align:center;margin-top:3mm">Sharpen</h3>
  {item(ic('book',5),'Book first, 90 days')}{item(ic('layers',5),'Three named series')}{item(ic('user',5),'One profile story')}{item(ic('ab',5),'Test "to him" vs "about him"')}</div>
 <div class="col tile">{circ('plus',16)}<h3 style="text-align:center;margin-top:3mm">Add</h3>
  {item(logo('linkedin',5),'A LinkedIn plan')}{item(logo('amazon',5),'Reader reviews drive')}{item(logo('eventbrite',5),'19 Dec launch shoot')}{item(ic('chart',5),'Weekly scorecard')}</div>
</div>
<div style="display:grid;grid-template-columns:repeat(8,1fr);border:.3mm solid var(--line);margin-top:8mm">
{''.join(f'<div style="padding:3mm;{"border-right:.3mm solid var(--line)" if i<7 else ""}"><div class="n">Q{i+1}</div><b style="font-size:8.6pt">{t}</b><div class="desc">p{p}</div></div>' for i,(t,p) in enumerate([('Direction',3),('Strengths',5),('Missing',6),('New ideas',8),('Challenges',12),('From you',13),('Efficiency',14),('Our role',15)]))}
</div>{foot(2)}</section>''')

# 03 Q1 DIRECTION: from/to illustration + funnel
fromto = f'''<svg viewBox="0 0 260 120" style="width:118mm">
 <g stroke="{INK}" stroke-width="1.6" fill="none" stroke-linecap="round">
  <rect x="10" y="78" width="80" height="4"/><path d="M20 82v26M80 82v26"/>
  <circle cx="45" cy="40" r="11"/><path d="M27 78c0-15 8-24 18-24s18 9 18 24"/>
  <rect x="64" y="62" width="18" height="16" fill="{INK}"/>
 </g>
 <text x="50" y="117" text-anchor="middle" font-family="P" font-size="8" fill="{MUTE}">A coach with a book</text>
 <path d="M112 60h30" stroke="{SOFT}" stroke-width="1.4"/><path d="M138 55l6 5-6 5" fill="none" stroke="{SOFT}" stroke-width="1.4"/>
 <path d="M200 6 L170 78 H232 Z" fill="{GT}"/>
 <g stroke="{G}" stroke-width="1.6" fill="none" stroke-linecap="round">
  <rect x="165" y="78" width="72" height="6"/>
  <circle cx="201" cy="38" r="10"/><path d="M185 78c0-14 7-22 16-22s16 8 16 22"/>
  <path d="M222 50v28M218 50h8"/>
 </g>
 {''.join(f'<circle cx="{x}" cy="{y}" r="3.2" fill="{SOFT}"/>' for y in (96,106) for x in range(160,246,11))}
 <text x="201" y="117" text-anchor="middle" font-family="P" font-size="8" fill="{G}">An author people invest in</text>
</svg>'''
layers = [('Attention',INK),('Recognition','#3A3A40'),('Authority','#5A5A61'),('Trust','#7E7D84'),('Opportunity',G)]
fun = '<svg viewBox="0 0 300 200" style="width:104mm">'
for i,(t,c) in enumerate(layers):
    y=i*40; w0=300-i*44; w1=300-(i+1)*44; x0=(300-w0)/2; x1=(300-w1)/2
    fun += f'<path d="M{x0} {y} H{x0+w0} L{x1+w1} {y+36} H{x1} Z" fill="{c}"/><text x="150" y="{y+23}" text-anchor="middle" font-family="P" font-weight="600" font-size="11" fill="#fff">{t}</text>'
fun += '</svg>'
outs = [('book','Book sales'),('mic','Speaking'),('hand','Coaching'),('cup','Tea For Two'),('doc','Journal')]
pages.append(f'''<section class="page">{head('Question 1 · The new direction','From A Coach To An <b>Author</b>','How we read V2.1, in one picture.')}
<div class="row" style="margin-top:6mm;gap:12mm;align-items:flex-start">
 <div style="flex:1">
  <div class="lab">The shift</div><div style="margin-top:3mm">{fromto}</div>
  <div class="q" style="margin-top:8mm;font-size:11.5pt">We do not need every follower to become a client. We need people who know, trust and recommend you.</div>
  <div class="desc" style="margin-top:1.5mm;padding-left:6.8mm">Your manual, section 2</div>
 </div>
 <div style="flex:1;text-align:center">
  <div class="lab" style="text-align:left">Your section 25 chain</div><div style="margin-top:3mm">{fun}</div>
  <div style="display:flex;justify-content:space-between;margin-top:4mm">{''.join(f'<div style="text-align:center;width:20mm">{circ(n,11,G if n=="book" else INK)}<div class="desc" style="margin-top:1.5mm;color:var(--ink)">{t}</div></div>' for n,t in outs)}</div>
 </div>
</div>{foot(3)}</section>''')

# 04 V2.1 proposals
def segbar(parts):
    return '<div style="display:flex;height:9mm;font:500 7pt P;color:#fff">' + ''.join(f'<div style="width:{w}%;background:{c};display:flex;align-items:center;justify-content:center">{t}</div>' for t,w,c in parts) + '</div>'
v20 = segbar([('Hook',5.45,INK),('Tension',9.09,'#3A3A40'),('Recognition',18.18,'#5A5A61'),('Reframe',21.82,'#7E7D84'),('Landing · 45s',27.27,'#A9A8AE')])
v21 = segbar([('Attention',9.09,INK),('Curiosity',7.27,'#3A3A40'),('Connection · new',20,G),('Recognition',23.64,'#5A5A61'),('Authority',12.73,'#7E7D84'),('Memorability · 55s',27.27,'#A9A8AE')])
mini_phones = ''.join(f'<div style="width:9mm;height:17mm;border:.4mm solid {G if k=="A" else INK};border-radius:1.6mm;display:flex;align-items:center;justify-content:center;font:700 9pt P;color:{G if k=="A" else INK};background:{GT if k=="A" else "#fff"}">{k}</div>' for k in 'ABC')
dots = lambda n,f: ''.join(f'<span style="display:inline-block;width:2.6mm;height:2.6mm;border-radius:50%;margin:.5mm;background:{G if i<f else "#E2E1DD"}"></span>' for i in range(n))
frames = ''.join(f'<div style="width:9mm;height:13mm;border:.3mm solid {G if i==1 else INK};background:{GT if i==1 else "#fff"};display:flex;flex-direction:column;align-items:center;justify-content:center;font:600 7pt P">0{i}{ic("check",3,G,2.2) if i==1 else ""}</div>' for i in range(1,6))
pages.append(f'''<section class="page">{head('Question 1 · What is new in V2.1','Four Proposals, <b>Tested In The Pilot</b>','We agree with the direction of all four. The five pilot reels will show what each one costs in time before it becomes a fixed rule.')}
<div class="box" style="margin-top:6mm;padding:5mm 7mm">
 <div style="display:flex;justify-content:space-between"><b style="font-size:10pt">Reel Structure, V2.0 vs V2.1</b><span class="tick">0 to 55 seconds</span></div>
 <div style="display:flex;align-items:center;gap:3mm;margin-top:4mm"><span class="tick" style="width:11mm">V2.0</span><div style="flex:1">{v20}</div></div>
 <div style="display:flex;align-items:center;gap:3mm;margin-top:2.5mm"><span class="tick" style="width:11mm">V2.1</span><div style="flex:1">{v21}</div></div>
</div>
<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5mm;margin-top:5mm">
 <div class="box vis"><div class="lab g">Agree</div><h3>Six Stages</h3><div class="ill">{ic('film',12,INK,1.2)}</div><div class="desc">A writing checklist for book stories, not a fixed formula. Hook in the first 3 seconds.</div></div>
 <div class="box vis"><div class="lab g">Agree</div><h3>Three Hooks</h3><div class="ill" style="gap:2mm">{mini_phones}</div><div class="desc">Three written openings per script. We film two.</div></div>
 <div class="box vis"><div class="lab g">Agree, phased</div><h3>24 Ideas A Month</h3><div class="ill" style="flex-direction:column;align-items:flex-start;gap:2mm"><div style="display:flex;align-items:center"><span class="tick" style="width:8mm">Dec</span><div style="width:40mm;line-height:0">{dots(24,12)}</div></div><div style="display:flex;align-items:center"><span class="tick" style="width:8mm">Jan</span><div style="width:40mm;line-height:0">{dots(24,24)}</div></div></div><div class="desc">12 in December. Rise to 24 only if quality and budget hold.</div></div>
 <div class="box vis"><div class="lab g">Agree</div><h3>Pilot Scripts</h3><div class="ill" style="gap:1.5mm">{frames}</div><div class="desc">01 done. 02, 04, 03, 05 also measure filming and approval time.</div></div>
</div>
<p class="desc" style="margin-top:3.5mm">One question: Reels 02 and 03 aim at coaching enquiries (2 of 5), while section 9 gives direct coaching promotion 5%. Intended for the pilot?</p>
{foot(4)}</section>''')

# 05 Q2 STRENGTHS
strengths = [('mic','Calm, credible<br>on camera'),('book','A published<br>memoir'),('user','A precise<br>paying client'),('shield','Integrity<br>built in'),('bulb','5 parts, 14 entries<br>of ideas'),('people','Victoria: a rare<br>couple voice')]
endorse = [('SY','Shahzad Younas','CEO, Muzz'),('IA','Shaykh Imran Al Azhari','Chaplain, HMPPS'),('RS','Prof. Rasjid Skinner','Clinical psychologist'),('MH','Prof. Musharraf Hussain','The Majestic Quran'),('SH','Dr Sadek Hamid','British Islam researcher')]
pages.append(f'''<section class="page">
<img src="{A}images/cutouts/taf-bw-portrait.png" style="position:absolute;right:2mm;bottom:0;height:168mm;display:block">
<div style="width:160mm">{head('Question 2 · Strongest aspects','A Story <b>No One Else</b> Can Tell','Six strengths few coaches have together.')}
<div style="display:grid;grid-template-columns:repeat(6,1fr);gap:3mm;margin-top:7mm;text-align:center">
{''.join(f'<div>{circ(n,17, G if i==1 else INK)}<div class="desc" style="margin-top:2mm;color:var(--ink)">{t}</div></div>' for i,(n,t) in enumerate(strengths))}
</div>
<div class="lab" style="margin-top:9mm">Endorsers, under-used</div>
<div style="display:flex;gap:3mm;margin-top:3mm">
{''.join(f'<div style="flex:1;text-align:center"><div style="width:18mm;height:18mm;border-radius:50%;background:{INK};color:#fff;font:600 11pt P;display:flex;align-items:center;justify-content:center;margin:0 auto">{a}</div><div style="font:700 7.6pt P;margin-top:2mm;line-height:1.25">{n}</div><div class="desc" style="font-size:7pt">{r}</div></div>' for a,n,r in endorse)}
</div>
<div class="q" style="margin-top:8mm;font-size:11.5pt">These voices belong in short proof clips, not only on the back cover.</div>
</div>{foot(5)}</section>''')

# 06 Q3 MISSING
bars = [('linkedin','LinkedIn',100,'9,543',BRAND['linkedin']),('facebook','Facebook',56.6,'5.4K','#5A5A61'),('instagram','Instagram',42.4,'4,045','#A9A8AE')]
cover = [('instagram',1,'Instagram'),('tiktok',1,'TikTok'),('linkedin',0,'LinkedIn'),('substack',0,'Substack'),('gmail',0,'Email'),('eventbrite',0,'Events'),('amazon',0,'Reviews')]
leak = f'''<svg viewBox="0 0 230 92" style="width:100%">
 <circle cx="46" cy="46" r="42" fill="{GT}" stroke="{G}" stroke-width="1.2"/>
 {''.join(f'<circle cx="{46+dx}" cy="{46+dy}" r="4" fill="{G}"/>' for dx,dy in [(-18,-14),(0,-20),(18,-14),(-22,4),(-4,-2),(14,2),(-12,20),(8,20),(26,14)])}
 <path d="M88 40 H170 V52 H88" fill="none" stroke="{INK}" stroke-width="1.2"/>
 <path d="M88 44 C120 44 140 46 170 46" stroke="{G}" stroke-width="2" fill="none" stroke-dasharray="3 3"/>
 <circle cx="195" cy="46" r="14" fill="#fff" stroke="{INK}" stroke-width="1.2"/><text x="195" y="50" text-anchor="middle" font-family="P" font-weight="700" font-size="11" fill="{INK}">+11</text>
 <text x="46" y="90" text-anchor="middle" font-family="P" font-size="7.5" fill="{MUTE}"></text>
</svg>'''
pages.append(f'''<section class="page">{head('Question 3 · What is missing','Your Largest Audience Is <b>Not In The Plan</b>')}
<div class="row" style="margin-top:6mm;gap:8mm">
 <div class="box" style="flex:1">
  <div style="display:flex;justify-content:space-between"><b style="font-size:10pt">Followers</b><span class="tick">4 Dec 2026</span></div>
  <div style="margin-top:5mm">{''.join(f'<div style="display:flex;align-items:center;gap:3mm;margin-bottom:3.5mm">{logo(k,7)}<span style="width:17mm;font-size:8.8pt">{t}</span><div style="flex:1"><div style="height:8mm;width:{w}%;background:{c}"></div></div><span style="width:15mm;text-align:right;font:700 12pt P">{v}</span></div>' for k,t,w,v,c in bars)}</div>
  <div class="lab" style="margin-top:5mm">In the manual?</div>
  <div style="display:flex;justify-content:space-between;margin-top:3mm">{''.join(f'<div style="text-align:center;width:15mm;position:relative;{"" if ok else "opacity:.55"}"><div style="width:12mm;height:12mm;border:.3mm solid var(--line);background:#fff;display:flex;align-items:center;justify-content:center;margin:0 auto">{logo(k,6)}</div><div style="position:absolute;top:-1.5mm;right:0;width:5mm;height:5mm;border-radius:50%;background:{G if ok else RED};display:flex;align-items:center;justify-content:center">{ic("check" if ok else "x",3.2,"#fff",2.6)}</div><div class="desc" style="font-size:7pt;margin-top:1mm">{t}</div></div>' for k,ok,t in cover)}</div>
 </div>
 <div class="box" style="flex:.95">
  <b style="font-size:10pt">Instagram: Liked, But Not Followed</b>
  <div style="margin-top:4mm">{leak}</div>
  <div style="display:flex;justify-content:space-between;margin-top:2mm">
   <div><div class="big" style="font-size:22pt">3.3<i>%</i></div><div class="desc">engage, over 2× the 1.5% median</div></div>
   <div style="text-align:right"><div class="big" style="font-size:22pt">+11</div><div class="desc">new followers in 30 days</div></div></div>
  <div class="desc" style="margin-top:4mm;color:var(--ink)"><b>People who see you engage. Too few new people see you.</b></div>
  <div class="desc" style="font-size:6.8pt;margin-top:1.5mm">CreatorDB estimate, 1 Dec 2026</div>
 </div>
</div>{foot(6)}</section>''')

# 07 Q3 PROFILE BEFORE/AFTER (real Instagram UI)
def pin(n, color=RED): return f'<span style="display:inline-flex;width:4.6mm;height:4.6mm;border-radius:50%;background:{color};color:#fff;font:700 7pt P;align-items:center;justify-content:center;flex:none;vertical-align:middle">{n}</span>'
def igs(p, s=4.2, c=INK, sw=1.8):
    return f'<svg viewBox="0 0 24 24" style="width:{s}mm;height:{s}mm;fill:none;stroke:{c};stroke-width:{sw};stroke-linecap:round;stroke-linejoin:round;flex:none">{p}</svg>'
IG_GRID = '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/>'
IG_REEL = '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M3 8h18M8 3l3 5M14 3l3 5"/><path d="M10 11.5v5l4.5-2.5z" fill="currentColor"/>'
IG_TAG = '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="12" cy="10" r="3"/><path d="M6.5 21c.8-3 3-4.5 5.5-4.5s4.7 1.5 5.5 4.5"/>'
IG_LINK = '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'
IG_ADD = '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6M19 8v6M16 11h6"/>'
IG_PIN = '<path d="M12 17v5M8 3h8l-1 6 3 3H6l3-3z"/>'
def hl(inner, label):
    return f'<div style="width:11.6mm;text-align:center;flex:none"><div style="width:11mm;height:11mm;border-radius:50%;border:.35mm solid #DBDBDB;padding:.6mm;margin:0 auto"><div style="width:100%;height:100%;border-radius:50%;overflow:hidden;background:#F2F1EE;display:flex;align-items:center;justify-content:center">{inner}</div></div><div style="font:500 5.6pt I;margin-top:.8mm;line-height:1.15">{label}</div></div>'
def hlimg(src, pos='50% 30%'): return f'<img src="{src}" style="width:100%;height:100%;object-fit:cover;object-position:{pos}">'
def tile(inner, bg='#000', icon=None):
    ico = f'<div style="position:absolute;right:1mm;top:1mm">{igs(IG_PIN if icon=="pin" else IG_REEL,3,"#fff",2)}</div>' if icon else ''
    return f'<div style="aspect-ratio:3/4;position:relative;overflow:hidden;background:{bg}">{inner}{ico}</div>'
def igprof(tag, tagc, name, bio, link, highlights, tiles):
    return f'''<div class="igp">
 <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:2.5mm"><span class="lab" style="color:{tagc}">{tag}</span>{logo('instagram',4.2)}</div>
 <div style="display:flex;align-items:center;gap:4.5mm">
  <div style="width:19mm;height:19mm;border-radius:50%;padding:.7mm;background:conic-gradient(from 200deg,#FEDA75,#FA7E1E,#D62976,#962FBF,#4F5BD5,#FEDA75);flex:none"><div style="width:100%;height:100%;border-radius:50%;padding:.6mm;background:#fff"><img src="{PH}coach-hand-on-head-closeup.png" style="width:100%;height:100%;border-radius:50%;object-fit:cover"></div></div>
  <div style="flex:1"><div style="font:700 9.5pt I">{name}</div>
   <div style="display:flex;gap:4mm;margin-top:1.2mm;font:400 7.4pt I;line-height:1.2"><div><b style="font-size:9pt">892</b><br>posts</div><div><b style="font-size:9pt">4,045</b><br>followers</div><div><b style="font-size:9pt">2,627</b><br>following</div></div></div>
 </div>
 <div style="font:400 7.6pt I;line-height:1.45;margin-top:2.5mm;min-height:17mm">{bio}{link}</div>
 <div style="display:flex;gap:1.5mm;margin-top:2mm">
  <div style="flex:1;background:#0095F6;color:#fff;font:600 7.6pt I;text-align:center;padding:1.8mm 0;border-radius:1.6mm">Follow</div>
  <div style="flex:1;background:#EFEFEF;font:600 7.6pt I;text-align:center;padding:1.8mm 0;border-radius:1.6mm">Message</div>
  <div style="width:8mm;background:#EFEFEF;border-radius:1.6mm;display:flex;align-items:center;justify-content:center">{igs(IG_ADD,3.6)}</div>
 </div>
 <div style="display:flex;gap:1.5mm;margin-top:3mm;padding-bottom:4mm;min-height:17mm">{''.join(highlights)}</div>
</div>'''
cream = lambda txt: tile(f'<div style="position:absolute;inset:0;background:#EFE7D6;padding:2mm;font:400 5pt Courier,monospace;color:#3b352b;line-height:1.4;display:flex;align-items:center">{txt}</div>')
dark = lambda txt, ic_='pin': tile(f'<div style="position:absolute;inset:0;background:#141210;padding:3mm 2mm;font:italic 600 5.4pt Georgia,serif;color:#D8B25A;line-height:1.3;display:flex;flex-direction:column;justify-content:center;text-align:center"><div>{txt}</div></div>', icon=ic_)
before_tiles = [dark('1. THE QUESTION<br><span style="font-weight:400">What if the strongest person you know is carrying a story you\'ve never heard?</span>'),
                dark('7 Signs You\'ve DRIFTED From the Man You Were Meant to Be'),
                tile(f'<img src="{A}web/book/book-cover-3d.png" style="width:100%;height:100%;object-fit:cover;object-position:50% 20%">', '#111', 'pin'),
                cream('Looking back, I can see easily how I used sabr to…'), cream('I\'ve come to realise that some of the things we admire in a man can have a history…'), dark('BEYOND SILENCE<br>UK BOOK TOUR', None)]
before_bio = f'Coach Taf | Muslim Men\'s Coach<br>Author | Award Winning Coach {pin(1)}<br>Specialist in Marriage, Divorce &amp; Life Transitions {pin(2)}'
B59 = '#59594B'
reelcov = lambda src, pos, t: tile(f'<img src="{src}" style="width:100%;height:100%;object-fit:cover;object-position:{pos}"><div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(89,89,75,.85),rgba(89,89,75,0) 55%)"></div><div style="position:absolute;left:1.4mm;right:1.4mm;top:2mm;font:800 5.4pt Montserrat,P;color:#fff;text-transform:uppercase;line-height:1.15">{t}</div>', '#000', 'reel')
pinned = lambda src, pos, t: tile(f'<img src="{src}" style="width:100%;height:100%;object-fit:cover;object-position:{pos}"><div style="position:absolute;left:0;right:0;bottom:0;background:{B59};color:#fff;font:600 5.4pt P;padding:1mm 1.4mm">{t}</div>', '#000', 'pin')
after_tiles = [pinned(PH+'coach-seated-scarf-2.jpg','50% 22%','Meet Coach Taf'), pinned(A+'web/book/book-cover-flat.png','50% 30%','The Book'), pinned(PH+'coach-navy-polo-table.jpeg','50% 20%','Work With Me'),
               reelcov(PH+'coach-bw-portrait.webp','50% 15%','From the Diary'), reelcov(A+'images/reel01-frame-75s.jpg','50% 30%','We tell boys not to cry'), reelcov(PH+'coach-seated-scarf-1.png','50% 25%','A conversation to try')]
after_bio = 'Clarity through marriage difficulties, divorce &amp; life beyond it.<br>For successful Muslim men.<br>Author: <i>Diary of a Divorced Muslim Man</i><br>Get the book ↓'
after_link = f'<div style="display:flex;align-items:center;gap:1mm;margin-top:1mm;font-weight:600;color:#00376B">{igs(IG_LINK,3.2,"#00376B")}coachtaf.com/diary</div>'
hl_before = [hl(hlimg(A+'web/book/book-cover-3d.png','50% 15%'),'Book')]
hcov = lambda n: f'<div style="width:100%;height:100%;background:{B59};display:flex;align-items:center;justify-content:center">{ic(n,4.6,"#F5F2EB",1.6)}</div>'
hl_after = [hl(hcov('book'),'The Book'), hl(hcov('user'),'About Taf'), hl(hcov('star'),'Reviews'), hl(hcov('mic'),'Speaking'), hl(hcov('hand'),'Work With Me')]
fixes = [('Award with no name','Name it, or drop it'),('Bio differs on each platform','One outcome-first bio, everywhere'),('"100+" and "500+" clients (website)','One verified number'),('"Diagnostic" next to Gottman','"Gottman Seven Principles Leader"'),('Gold serif, manual #59594B, our Inter','One look: #59594B + Montserrat'),('Cover "Loss", Amazon "Divorce"','One subtitle')]
pages.append(f'''<section class="page">{head('Question 3 · What could improve','Fix The Profile <b>First</b>')}
<div class="row" style="margin-top:12mm;gap:5mm;align-items:stretch">
 {igprof('Today', RED, 'Coach Taf', before_bio, '', hl_before, before_tiles)}
 <div style="align-self:center;font:300 18pt P;color:var(--soft)">→</div>
 {igprof('After · proposed', G, 'Coach Taf | Muslim Men\'s Coach', after_bio, after_link, hl_after, after_tiles)}
 <div style="flex:1;margin-left:1mm">
  <div class="lab">Six fixes</div>
  {''.join(f'<div style="display:flex;gap:2.5mm;padding:2.2mm 0;border-bottom:.25mm solid #E8E7E4;align-items:flex-start">{pin(i+1)}<div style="font-size:8pt;line-height:1.35"><span class="desc" style="font-size:7.4pt">{a}</span><br><b>{b}</b></div></div>' for i,(a,b) in enumerate(fixes))}
  <div style="border:.3mm solid var(--line);background:#fff;padding:3mm;margin-top:4mm"><div style="display:flex;align-items:center;gap:2mm">{logo('linkedin',4.5)}<span class="lab">Headline</span></div><div style="font:400 7.6pt I;line-height:1.4;margin-top:1.5mm">Helping successful Muslim men find clarity through marriage difficulties, divorce and life beyond it | Author of <i>Diary of a Divorced Muslim Man</i> | Relationship &amp; Life Coach</div></div>
  <div class="desc" style="font-size:7pt;margin-top:3mm">Today: as seen on 4 Dec 2026. After: proposed bio (145 of 150 characters), outcome first as your section 6 asks, ending on the book. We A/B test it against your section 18 line.</div>
 </div>
</div>{foot(7)}</section>''')

# 08 Q4 SERIES
def donut(parts, label):
    s = '<svg viewBox="0 0 42 42" style="width:30mm;transform:rotate(-90deg)">'
    off = 0
    for v,c in parts:
        s += f'<circle cx="21" cy="21" r="15.915" fill="none" stroke="{c}" stroke-width="6" stroke-dasharray="{v} {100-v}" stroke-dashoffset="{-off}"/>'
        off += v
    return f'<div style="text-align:center;position:relative">{s}</svg><div style="position:absolute;top:9.5mm;left:0;right:0;font:700 12pt P;color:{G}">{parts[0][0]}%</div><div class="desc" style="margin-top:1mm;color:var(--ink)">{label}</div></div>'
mix = lambda b,a: [(b,G),(a,'#3A3A40'),(20,'#7E7D84'),(10,'#A9A8AE'),(5,INK)]
series = [
 (A+'images/frames/reflective-45s.jpg','50% 0%','From The Diary','You may be 45, but some of your reactions were learnt at nine.','True scenes from the memoir','book'),
 (A+'images/frames/conversation-143s.jpg','50% 0%','A Conversation To Try','When she asks “what’s wrong?”, try this instead of “nothing”.','The exact words for a hard moment','chat'),
 (A+'images/frames/wide-laptop-3s.jpg','50% 0%','How Coaching Works','What actually happens in the first session.','Scope, process, consented proof','compass'),
]
pages.append(f'''<section class="page">{head('Question 4 · Creative approaches','Three Series People <b>Return To</b>','The 8 pillars stay as the map. The audience sees three named, recognisable series.')}
<div class="row" style="margin-top:6mm;gap:7mm;align-items:flex-start">
 {''.join(f'<div style="text-align:center">{phone(img,47,hook,lab,pos)}<div style="display:flex;gap:2mm;justify-content:center;align-items:center;margin-top:3mm">{ic(i,4.5,G)}<b style="font-size:9pt">{lab}</b></div><div class="desc">{d}</div></div>' for img,pos,lab,hook,d,i in series)}
 <div style="flex:1;border-left:.3mm solid var(--line);padding-left:7mm">
  <div class="lab">Content mix, next 90 days</div>
  <div style="display:flex;gap:5mm;margin-top:5mm">{donut(mix(30,35),'Manual')}{donut(mix(40,25),'Launch period')}</div>
  <div style="margin-top:5mm">{''.join(f'<div style="display:flex;align-items:center;gap:2mm;font-size:7.6pt;margin-bottom:1mm"><span style="width:3mm;height:3mm;background:{c};display:inline-block"></span>{t}</div>' for t,c in [('Book-led stories',G),('Authority insights','#3A3A40'),('Practical coaching','#7E7D84'),('Proof','#A9A8AE'),('Coaching offer',INK)])}</div>
  <div class="desc" style="margin-top:3mm">Book-led rises from 30% to 40% until 3 March.</div>
 </div>
</div>{foot(8)}</section>''')

# 09 Q4 A/B TEST
crowd = ''.join(f'<circle cx="{x}" cy="{y}" r="3" fill="{SOFT}"/>' for x in range(8,80,9) for y in (8,18,28))
pages.append(f'''<section class="page">{head('Question 4 · To him or about him?','Let The Audience <b>Decide</b>','No study settles this. We compare both framings on your own audience across three matched topics: a signal, not proof.')}
<div style="display:flex;align-items:center;gap:6mm;margin-top:8mm">
 <div style="text-align:center">{phone(A+'images/frames/looking-down-164s.jpg',48,'Why men go silent','About him','50% 0%')}<div class="lab" style="margin-top:2mm">Hook A</div></div>
 <div style="text-align:center">{phone(A+'images/frames/eye-contact-close-129s.jpg',48,'Why you struggle to open up','To him','50% 0%')}<div class="lab g" style="margin-top:2mm">Hook B</div></div>
 <div style="flex:1;display:flex;align-items:center;gap:4mm">
  <div style="font:300 18pt P;color:var(--soft)">→</div>
  <div class="box" style="flex:1;text-align:center;padding:5mm">{logo('instagram',7)}<div style="font:700 9.5pt P;margin-top:2mm">Trial Reels</div><svg viewBox="0 0 86 36" style="width:34mm;margin-top:2mm">{crowd}</svg><div class="desc">shown only to people who don't follow you yet</div></div>
  <div style="font:300 18pt P;color:var(--soft)">→</div>
  <div class="box" style="flex:1;text-align:center;padding:5mm">{circ('clock',12)}<div style="font:700 9.5pt P;margin-top:2mm">After 24–72 hours</div><div class="desc">compare sends, follows and watch time</div></div>
  <div style="font:300 18pt P;color:var(--soft)">→</div>
  <div class="box g" style="flex:1;text-align:center;padding:5mm">{circ('trophy',12,G)}<div style="font:700 9.5pt P;margin-top:2mm;color:var(--g)">Repeat × 3 topics</div><div class="desc">then choose the default framing</div></div>
 </div>
</div>
<div class="q" style="margin-top:9mm;font-size:11.5pt">Same topic, same body, only the opening changes. Repeated on three topics before we draw a conclusion. Women buy the book too, so we read both audiences.</div>
{foot(9)}</section>''')

# 10 Q4 LAUNCH radial
nodes = [(8,6,logo('instagram',6),'3 reels','before · day · after'),(8,48,ic('mic',6),'Victoria × Taf clips','Format C, ready-made'),
         (8,90,ic('camera',6),'Photos','media kit, website'),(178,6,logo('linkedin',6),'LinkedIn carousel','"What men asked me"'),
         (178,48,ic('star',6),'Review request','neutral card in signed copies'),(178,90,ic('people',6),'Reader reactions','written consent only')]
lines = ''.join(f'<line x1="130" y1="62" x2="{70 if x<100 else 190}" y2="{y+14}" stroke="{SOFT}" stroke-width=".6" stroke-dasharray="2 2"/>' for x,y,*_ in nodes)
pages.append(f'''<section class="page">{head('Question 4 · The 19 December launch','One Afternoon, <b>A Month Of Content</b>')}
<div style="position:relative;width:261mm;height:118mm;margin-top:3mm">
 <svg viewBox="0 0 261 126" style="position:absolute;inset:0;width:261mm;height:126mm">{lines}</svg>
 {''.join(f'<div style="position:absolute;left:{x}mm;top:{y}mm;width:72mm;display:flex;gap:3mm;align-items:center" class="box" >{circ("x",12,inner=lg)}<div><b style="font-size:9pt">{t}</b><div class="desc">{d}</div></div></div>' for x,y,lg,t,d in nodes)}
 <div style="position:absolute;left:90mm;top:22mm;width:81mm;height:82mm;border:.3mm solid {G};background:#fff;text-align:center;padding:4mm">
  <img src="{A}web/book/book-cover-3d.png" style="height:38mm;display:block;margin:0 auto">
  <div style="display:flex;justify-content:center;align-items:center;gap:2mm;margin-top:3mm">{logo('eventbrite',5)}<span class="lab g">Official book launch</span></div>
  <div class="big" style="font-size:24pt;margin-top:2mm">19 Dec</div>
  <div class="desc" style="color:var(--ink)">Khidmat Community Centre, Bradford · 1–3 PM</div>
 </div>
</div>
<div class="lab" style="margin-top:1mm">Launch countdown · who does what</div>
<div style="display:flex;margin-top:2.5mm;border-top:.4mm solid #16161C"><div style="flex:1;padding:2mm 2mm 0 0"><div style="font:700 8pt P;color:#16161C">7 Dec</div><div class="desc" style="font-size:7pt;line-height:1.3;color:var(--ink)">Filming owner, budget, venue permission</div><div class="tick" style="font-size:6.4pt;margin-top:.5mm">Taf</div></div><div style="flex:1;padding:2mm 2mm 0 0"><div style="font:700 8pt P;color:#16161C">9 Dec</div><div class="desc" style="font-size:7pt;line-height:1.3;color:var(--ink)">Links, wording, stock, promo assets</div><div class="tick" style="font-size:6.4pt;margin-top:.5mm">Shared</div></div><div style="flex:1;padding:2mm 2mm 0 0"><div style="font:700 8pt P;color:#16161C">14 Dec</div><div class="desc" style="font-size:7pt;line-height:1.3;color:var(--ink)">Shot list, questions, consent forms</div><div class="tick" style="font-size:6.4pt;margin-top:.5mm">Shared</div></div><div style="flex:1;padding:2mm 2mm 0 0"><div style="font:700 8pt P;color:#16161C">16 Dec</div><div class="desc" style="font-size:7pt;line-height:1.3;color:var(--ink)">Sound and camera test</div><div class="tick" style="font-size:6.4pt;margin-top:.5mm">UK operator</div></div><div style="flex:1;padding:2mm 2mm 0 0"><div style="font:700 8pt P;color:#2E6B3A">19 Dec</div><div class="desc" style="font-size:7pt;line-height:1.3;color:var(--ink)">Capture; count sales and attendance</div><div class="tick" style="font-size:6.4pt;margin-top:.5mm">UK operator</div></div><div style="flex:1;padding:2mm 2mm 0 0"><div style="font:700 8pt P;color:#16161C">20–21 Dec</div><div class="desc" style="font-size:7pt;line-height:1.3;color:var(--ink)">Footage checked, first edit</div><div class="tick" style="font-size:6.4pt;margin-top:.5mm">Mahliv</div></div></div>
<div class="desc" style="font-size:6.8pt;margin-top:2mm">Amazon ratings: 6 today; 25+ by 31 January is a stretch aim. We commit to the process: one neutral request, free copies allowed only if a review is never required (KDP).</div>
{foot(10)}</section>''')

# 11 EVIDENCE
emp = [('3s',11.7),('10s',24.7),('30s',6.6)]
empbars = ''.join(f'<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:30mm"><b style="font-size:8pt">+{v}%</b><div style="width:9mm;height:{v/24.7*24}mm;background:{G if k=="10s" else "#A9A8AE"}"></div><div class="tick" style="margin-top:1mm">{k}</div></div>' for k,v in emp)
crowded = f'<div style="width:22mm;height:40mm;border:.5mm solid {INK};border-radius:2.5mm;background:#2a2a2f;position:relative;overflow:hidden">' + ''.join(f'<div style="position:absolute;left:{l}mm;top:{t}mm;width:{w}mm;height:3mm;background:{c}"></div>' for l,t,w,c in [(2,3,17,'#F4D35E'),(3,9,14,'#fff'),(1.5,15,19,'#E4405F'),(4,21,12,'#fff'),(2,27,17,'#F4D35E'),(3,33,15,'#fff')]) + '</div>'
clean = f'<div style="width:22mm;height:40mm;border:.5mm solid {INK};border-radius:2.5mm;overflow:hidden;position:relative"><img src="{A}images/reel01-frame-75s.jpg" style="width:100%;height:100%;object-fit:cover;object-position:50% 30%"><div style="position:absolute;left:2mm;right:2mm;top:4mm;height:3mm;background:#fff"></div><div style="position:absolute;left:4mm;right:4mm;bottom:7mm;height:2.2mm;background:#fff"></div></div>'
lens = [('15–29s',-0.9),('30–59s',2.7),('60–89s',1.6),('90–179s',7.4)]
lenbars = ''.join(f'<div style="flex:1;text-align:center"><b style="font-size:7.5pt">{"+" if v>0 else ""}{v}</b><div style="height:20mm;display:flex;align-items:flex-end;justify-content:center"><div style="width:8mm;height:{max(abs(v)/7.4*19,1)}mm;background:{RED if v<0 else (G if v>7 else "#A9A8AE")}"></div></div><div class="tick">{k}</div></div>' for k,v in lens)
pages.append(f'''<section class="page">{head('The evidence','What The Data <b>Actually Says</b>')}
<div style="display:grid;grid-template-columns:1.1fr 1fr 1.1fr 1fr;gap:5mm;margin-top:5mm">
 <div class="box"><b style="font-size:9pt">Speak In The First 3 Seconds</b><div style="display:flex;gap:2mm;margin-top:3mm">{empbars}</div><div class="desc" style="margin-top:2mm">Retention lift vs music-only</div><div class="so">You speak from frame one.</div><div class="src">Emplifi · 10,110 Facebook Reels · Mar 2026</div></div>
 <div class="box"><b style="font-size:9pt">Less Text On Screen</b><div style="display:flex;gap:4mm;justify-content:center;margin-top:3mm"><div style="text-align:center">{crowded}<div class="tick" style="color:{RED};margin-top:1mm">−6% at 10s</div></div><div style="text-align:center">{clean}<div class="tick" style="color:{G};margin-top:1mm">clean</div></div></div><div class="so">Subtitles + one headline.</div><div class="src">Emplifi · same study</div></div>
 <div class="box"><b style="font-size:9pt">Length Matters Less Than Story</b><div style="display:flex;gap:1mm;margin-top:3mm">{lenbars}</div><div class="desc" style="margin-top:1mm">Reach vs each account's own average, %</div><div class="so">We test length on your account.</div><div class="src">Buffer · 2.73M Reels · Nov 2026</div></div>
 <div class="box"><b style="font-size:9pt">Sends Reach New People</b>
  <svg viewBox="0 0 100 52" style="width:100%;margin-top:3mm"><rect x="4" y="6" width="22" height="40" rx="4" fill="none" stroke="{INK}" stroke-width="1"/>
   <g transform="translate(9,18) scale(.5)" fill="none" stroke="{G}" stroke-width="2.4"><path d="M22 2 11 13"/><path d="M22 2l-7 20-4-9-9-4z"/></g>
   {''.join(f'<path d="M28 26 Q{50} {y-6} 74 {y}" fill="none" stroke="{G}" stroke-width=".8" stroke-dasharray="2 2"/><circle cx="80" cy="{y}" r="5" fill="{GT}" stroke="{G}" stroke-width=".8"/>' for y in (10,26,42))}
  </svg><div class="desc">Shares by message help reels reach people who don't follow you yet.</div><div class="so">Endings worth sending to a brother.</div><div class="src">Instagram's Adam Mosseri, via Buffer 2026</div></div>
</div>
<div class="row" style="margin-top:5mm;gap:5mm">
 <div class="box" style="flex:1.3;display:flex;gap:5mm;align-items:center">
  <div style="width:46mm;border:.3mm solid var(--line);background:#fff;padding:3mm;position:relative">{logo('linkedin',4.5)} <b style="font-size:7.5pt">Profile · Interests</b>
   <div style="margin-top:2mm;padding:2mm;background:#FBEDEB;font-size:7pt"><b>Subscribed:</b> "Life after divorce"</div>
   <div style="display:flex;gap:1.5mm;margin-top:2mm">{ic('eye',4,RED)}{ic('eye',4,RED)}{ic('eye',4,RED)}<span class="desc" style="font-size:6.5pt">visible to colleagues</span></div></div>
  <div style="font:300 14pt P;color:var(--soft)">vs</div>
  <div style="text-align:center">{circ('lock',13,G,inner=ic('mail',5.5,G))}<div class="desc" style="margin-top:1mm">{logo('substack',3.5)} {logo('gmail',3.5)} private</div></div>
  <div style="flex:1"><div class="lab" style="color:{RED}">Privacy</div><div style="font-size:8.6pt;margin-top:1mm">LinkedIn shows newsletter subscriptions on profiles. <b>Divorce topics go by email or Substack.</b></div></div>
 </div>
 <div class="box" style="flex:.7"><div class="lab">Not known yet</div><div style="font-size:8.6pt;margin-top:1.5mm">"To him" or "about him", and your best length. <b>Your own data will answer both by day 90.</b></div></div>
</div>
{foot(11)}</section>''')

# 12 Q5 RISK MATRIX
risks = [(78,10,'video','Filming time','monthly batch shoot'),(56,6,'lock','Privacy of men who write in','sensitive messages stay with Taf'),(80,38,'trend','Flat Instagram growth','Trial Reels, sends'),
         (30,14,'book','Quotes vs book','checked vs manuscript'),(86,24,'video','Launch has no film owner','name one by 7 Dec'),(28,48,'warn','Undisclosed realistic AI','real footage; disclose any AI'),(58,60,'shield','Ads naming religion','describe the book, not the viewer'),(72,82,'moon','Ramadan timing','ready in January')]
pages.append(f'''<section class="page">{head('Question 5 · Practical challenges','What Could Slow Us, <b>And The Fix</b>')}
<div style="display:flex;gap:8mm;margin-top:5mm">
 <div style="width:14mm;position:relative"><div class="lab" style="position:absolute;transform:rotate(-90deg);transform-origin:left top;top:110mm;left:2mm;white-space:nowrap">Impact →</div></div>
 <div style="flex:1;position:relative;height:118mm;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:1.5mm">
  <div style="background:#F6ECE8"></div><div style="background:#F3E2DD"></div><div style="background:#F3F2EE"></div><div style="background:#F6ECE8"></div>
  {''.join(f'<div style="position:absolute;left:{x}%;top:{y}%;transform:translate(-50%,0);display:flex;gap:2.5mm;align-items:center;background:#fff;border:.3mm solid var(--line);padding:2mm 3mm;white-space:nowrap">{ic(i,5,RED if y<45 else INK)}<div><b style="font-size:8.4pt">{t}</b><div class="desc" style="font-size:7.4pt;color:var(--g)">→ {f}</div></div></div>' for x,y,i,t,f in risks)}
  <div class="lab" style="position:absolute;bottom:-7mm;right:0">Likelihood →</div>
  <div class="lab" style="position:absolute;top:2mm;right:3mm;color:{RED}">Act first</div>
 </div>
</div>{foot(12)}</section>''')

# 13 Q6 INPUTS
groups = [('01 · Before Reel 02', INK, [('palette','Brand sign-off'),('trophy','Award details'),('hash','Client number'),('id','Credential wording')]),
          ('02 · Before 19 Dec', G, [('video','Filming permission'),('people','Consent process'),('book','Final subtitle'),('qr','Review card: yes/no')]),
          ('03 · In January', MUTE, [('chart','Insights access'),('doc','Manuscript PDF'),('image','Childhood photos'),('hand','Testimonial permissions')])]
pages.append(f'''<section class="page">
<img src="{A}images/cutouts/taf-navy-polo-fade.png" style="position:absolute;right:0;bottom:0;height:152mm;display:block">
<div style="width:166mm">{head('Question 6 · What we need from you','Twelve Answers, <b>Sent Once</b>','Short answers are enough.')}
<div style="position:relative;margin-top:8mm;height:2mm;background:linear-gradient(90deg,{INK} 33%,{G} 33% 66%,{SOFT} 66%)"></div>
<div class="row" style="gap:6mm;margin-top:4mm">
{''.join(f'<div class="col"><div class="lab" style="color:{c}">{t}</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:3mm;margin-top:3mm">' + ''.join(f'<div class="box" style="padding:6mm 3mm;text-align:center">{ic(i,9,c,1.3)}<div style="font-size:8.4pt;margin-top:2.5mm;line-height:1.3">{l}</div></div>' for i,l in items) + '</div></div>' for t,c,items in groups)}
</div>
<div class="desc" style="margin-top:5mm">Also helpful: filming days a month, budget, and whether a TikTok account exists.</div>
</div>{foot(13)}</section>''')

# 14 Q7 WORKFLOW + CALENDAR
flow = [('search','Idea bank'),('pen','Scripts, 3 hooks'),('video','Batch shoot'),('scissors','Master edit'),('layers','3 platform versions'),('chart','Scorecard')]
cal = ''
pub = {2:'li',4:'ig',6:'ig',9:'li',11:'ig',13:'ig',16:'li',18:'ig',20:'ig',23:'li',25:'ig',27:'ig'}
for d in range(1,29):
    if d==1: inner = f'<div style="position:absolute;inset:0;background:{G};display:flex;align-items:center;justify-content:center">{ic("video",5,"#fff",1.8)}</div>'
    elif d in pub: inner = f'<div style="position:absolute;left:1.2mm;bottom:1.2mm">{logo("instagram" if pub[d]=="ig" else "linkedin",3.6)}</div>'
    else: inner=''
    cal += f'<div style="height:11mm;border:.25mm solid var(--line);background:#fff;position:relative;font-size:6.5pt;color:{MUTE};padding:.8mm 1.2mm">{d}{inner}</div>'
pages.append(f'''<section class="page">{head('Question 7 · Faster production, same quality','Film Once, <b>Publish All Month</b>')}
<div class="flow" style="margin-top:5mm">{'<div class="ar">→</div>'.join(f'<div class="st">{circ(n,13,G if n=="video" else INK)}<h4 style="margin-top:2mm">{t}</h4></div>' for n,t in flow)}</div>
<div class="row" style="margin-top:6mm;gap:8mm;align-items:flex-start">
 <div style="flex:1.3">
  <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:1mm">{''.join(f'<div class="tick" style="text-align:center">{d}</div>' for d in 'MTWTFSS')}{cal}</div>
  <div style="display:flex;gap:6mm;margin-top:2.5mm" class="desc"><span><span style="display:inline-block;width:3mm;height:3mm;background:{G}"></span> your one filming day</span><span>{logo('instagram',3.4)} reel</span><span>{logo('linkedin',3.4)} carousel or post</span></div>
 </div>
 <div style="flex:1">
  <div class="row" style="gap:0;border:.3mm solid var(--line)">
   <div style="flex:1;padding:5mm;border-right:.3mm solid var(--line)"><div class="lab">Your time</div><div class="big" style="font-size:26pt;margin-top:2mm">1 <span style="font:300 10pt P">day</span></div><div class="desc">plus approvals · pilot estimate</div></div>
   <div style="flex:1.4;padding:5mm;background:var(--gt)"><div class="lab g">Our time</div><div style="font:700 12pt P;margin-top:2mm">Everything else</div><div class="desc">research, scripts, edits, covers, scheduling, reports</div></div>
  </div>
  <div style="display:flex;gap:4mm;margin-top:5mm;align-items:center"><img src="{A}images/reel01-frame-75s.jpg" style="width:22mm;height:32mm;object-fit:cover;object-position:50% 30%">
   <div class="q" style="font-size:10.5pt">Your Reel 01 footage is the standard: real, sharp, natural light. No AI faces or voices.</div></div>
 </div>
</div>{foot(14)}</section>''')

# 15 Q8 ROLE + ROADMAP
ms = [(0,'image','4 Dec','Thumbnail · Reel 02'),(16.9,'eventbrite','19 Dec','Launch shoot'),(33.7,'chart','3 Jan','Review 1'),(48.3,'layers','16 Jan','Series + tests'),
      (67.4,'chart','2 Feb','Review 2'),(74.2,'moon','≈ 8 Feb','Ramadan · Reel 05'),(100,'flag','3 Mar','90-day review')]
road = ''.join((f'<div style="position:absolute;left:{p}%;top:-15mm;transform:translateX(-50%);text-align:center;width:26mm"><div style="font:700 8.2pt P">{d}</div><div class="desc" style="font-size:7.4pt;line-height:1.3;margin-bottom:1.5mm">{t}</div>{circ(i,12,INK)}</div>' if d=='2 Feb' else f'<div style="position:absolute;left:{p}%;top:0;transform:translateX(-50%);text-align:center;width:26mm">{circ(i,12,G if i in ("eventbrite","flag") else INK,inner=logo("eventbrite",5) if i=="eventbrite" else None)}<div style="font:700 8.2pt P;margin-top:1.5mm">{d}</div><div class="desc" style="font-size:7.4pt;line-height:1.3">{t}</div></div>') for p,i,d,t in ms)
pages.append(f'''<section class="page">{head('Question 8 · Our contribution','You Own The Voice, <b>We Own The Execution</b>','Your section 19 asks for a team that brings ideas. This is the split.')}
<div class="row" style="margin-top:6mm;gap:6mm;align-items:center">
 <div class="box" style="flex:1;display:flex;gap:5mm;align-items:center"><img src="{PH}coach-hand-on-head-closeup.png" style="width:20mm;height:20mm;border-radius:50%;object-fit:cover;filter:grayscale(1)"><div><b style="font-size:10pt">You</b><div style="display:flex;flex-direction:column;gap:1.2mm;margin-top:2mm;font-size:8.4pt"><span>{ic('mic',4.5)} your voice and story</span><span>{ic('video',4.5)} one filming day a month</span><span>{ic('check',4.5)} final approval</span></div></div></div>
 <div style="font:300 14pt P;color:var(--soft)">+</div>
 <div class="box g" style="flex:1.6;display:flex;gap:5mm;align-items:center"><div style="width:20mm;height:20mm;border-radius:50%;background:#fff;border:.3mm solid {G};display:flex;align-items:center;justify-content:center"><img src="../../mahliv/assets/logos/mahliv-software.png" style="width:15mm"></div><div><b style="font-size:10pt">Mahliv</b><div style="display:flex;gap:3.5mm;margin-top:2mm;font-size:8pt;flex-wrap:wrap">{ic('search',4.5,G)} research {ic('scissors',4.5,G)} editing {ic('palette',4.5,G)} design {ic('shield',4.5,G)} source &amp; permission checks {ic('chart',4.5,G)} scorecard</div></div></div>
</div>
<div class="lab" style="margin-top:8mm">The next 90 days</div>
<div style="position:relative;margin:19mm 14mm 0 12mm;height:30mm">
 <div style="position:absolute;left:0;right:0;top:6mm;height:.4mm;background:{INK}"></div>
 {road}
</div>
<div style="display:flex;height:6mm;margin:2mm 14mm 0 12mm;font:500 6.8pt P;color:#fff">
 <div style="width:16.9%;background:#A9A8AE;display:flex;align-items:center;justify-content:center">Pre-launch</div><div style="width:31.4%;background:{G};display:flex;align-items:center;justify-content:center">Launch and reviews</div><div style="width:25.9%;background:#5A5A61;display:flex;align-items:center;justify-content:center">Series and tests</div><div style="width:25.8%;background:{INK};display:flex;align-items:center;justify-content:center">Ramadan, reflective</div>
</div>
<div class="q" style="margin-top:8mm;font-size:10.5pt">"A video generating fewer views but producing book sales, meaningful professional recognition or a qualified premium coaching enquiry may be more valuable than a viral video attracting an irrelevant audience." <span class="desc" style="font-style:normal">Your manual, section 21</span></div>
{foot(15)}</section>''')

# 16 NEXT
tabs = [('Sec 5','Speak to Him'),('Sec 9','Launch mix + 3 series'),('New','LinkedIn + Substack'),('New','Posting rhythm'),('Sec 18','One bio, exact credential'),('Sec 21','Scorecard order'),('Sec 23','Ads, data, AI labels'),('New','Reviews + event capture')]
pages.append(f'''<section class="page">{head('Next steps','Eight Edits <b>For V2.2</b>','Small additions. Nothing in your manual needs to be removed.')}
<div class="row" style="margin-top:6mm;gap:12mm;align-items:flex-start">
 <div style="position:relative;width:62mm;height:78mm;border:.3mm solid {INK};background:#fff;padding:6mm">
  <div class="lab">Manual</div><div style="font:700 14pt P;margin-top:2mm">V2.2</div>
  {''.join('<div style="height:1.4mm;background:#ECEBE8;margin-top:3.2mm;width:%d%%"></div>' % w for w in (90,75,85,60,80,70,88,50))}
  {''.join(f'<div style="position:absolute;left:61.7mm;top:{5+i*9}mm;display:flex;align-items:center;white-space:nowrap"><span style="background:{G if t=="New" else INK};color:#fff;font:600 6.8pt P;padding:1.2mm 2.4mm;min-width:11mm;text-align:center">{t}</span><span style="font-size:8.2pt;margin-left:2.5mm">{l}</span></div>' for i,(t,l) in enumerate(tabs))}
 </div>
 <div style="flex:1"></div>
 <div class="box k" style="width:88mm">
  <div class="lab" style="color:#A9A8AE">This week</div>
  {''.join(f'<div style="display:flex;gap:3mm;align-items:center;margin-top:3.2mm;font-size:9pt">{ic(i,5,"#FAF9F7")}{t}</div>' for i,t in [('doc','Your answers to page 13'),('image','Reel 01 thumbnail, A and B'),('pen','Reel 02 script, three hooks'),('video','Launch filming plan')])}
 </div>
</div>
<div style="position:absolute;left:18mm;right:18mm;bottom:22mm;border-top:.3mm solid var(--line);padding-top:5mm;display:flex;justify-content:space-between;align-items:flex-end">
 <div><div style="font:300 13pt P">Thank you for trusting us with <b style="font-weight:700;font-style:italic">your story</b>.</div>
 <div class="desc" style="font-size:6.6pt;margin-top:2.5mm;max-width:180mm">Sources: Emplifi Facebook Reels study (Mar 2026); Buffer Reels length study (Nov 2026) and Instagram guide (2026); LinkedIn Help; Gottman Institute; TikTok ads policy (Oct 2026); Amazon KDP; Eventbrite; CreatorDB (1 Dec 2026); public profiles (4 Dec 2026). Third-party figures are directional. Logos belong to their owners and are shown only to name each platform.</div></div>
 <div style="text-align:right"><div style="font:400 11pt P;letter-spacing:.06em">mahlivsofts.com</div><div class="lab" style="margin-top:1.5mm">Lahore, Pakistan</div></div>
</div>{foot(16)}</section>''')

html = f'<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><title>Coach Taf · Strategy Review · Mahliv Softwares</title><style>{CSS}</style></head><body>{"".join(pages)}</body></html>'
(HERE / 'report.html').write_text(html)
subprocess.run(['google-chrome', '--headless=new', '--disable-gpu', '--no-sandbox', '--allow-file-access-from-files', '--no-pdf-header-footer',
                '--virtual-time-budget=6000', f'--print-to-pdf={OUT_PDF}', (HERE / 'report.html').as_uri()],
               check=True, stderr=subprocess.DEVNULL, stdout=subprocess.DEVNULL)
print('written', OUT_PDF)
