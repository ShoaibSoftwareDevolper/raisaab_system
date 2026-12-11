#!/usr/bin/env python3
"""Strategy Review v2: decision-document order (GPT critique, Dec 4 2026).
Reuses the page builders in build.py, adds new pages, reorders to 16 pages.
Run from repo root: python3 clients/coachtaf/strategy-review/build_v2.py"""
import pathlib, re, subprocess
_src = (pathlib.Path(__file__).resolve().parent / 'build.py').read_text()
exec(_src[:_src.index("html = f'<!DOCTYPE")])          # builds the v1 pages into `pages`
old = pages
GOLD = '#E4B430'
OUT2 = ROOT / 'public/assets/clients/coachtaf/docs/Coach-Taf-Strategy-Review-v2.pdf'

def renum(h, n): return re.sub(r'(MAHLIV SOFTWARES</span><span>)\d\d(</span>)', rf'\g<1>{n:02d}\g<2>', h)
def pill(t, c=INK, bg='#ECEAE3'): return f'<span style="display:inline-block;font:600 6.4pt P;letter-spacing:.08em;text-transform:uppercase;padding:.6mm 2mm;background:{bg};color:{c};white-space:nowrap">{t}</span>'
def row_item(iconhtml, title, owner=None, desc=''):
    o = f'<div style="margin-top:1mm">{pill(owner, G if owner=="Mahliv" else INK, GT if owner=="Mahliv" else "#ECEAE3")}</div>' if owner else ''
    d = f'<div class="desc" style="font-size:7.8pt">{desc}</div>' if desc else ''
    return f'<div style="display:flex;gap:3mm;align-items:flex-start;padding:2.6mm 0;border-top:.25mm solid #E8E7E4">{iconhtml}<div><b style="font-size:9pt">{title}</b>{d}{o}</div></div>'

# ---------- adjustments to reused pages ----------
P_cover, P_series, P_launch, P_risks = old[0], old[7], old[9], old[11]
P_cover = P_cover.replace('<div class="eye">Strategy review · Manual V2.1</div>', '<div class="eye">Strategy review · Manual V2.1 · Version 2</div>')
P_cover = P_cover.replace('Shown, not just told: what we understood, what is strong, what is missing and the next 90 days.',
                          'What we recommend, what we will deliver, and what we need from you for the next 90 days (4 Dec 2026 to 3 Mar 2027).')
P_truth = old[6].replace("Question 3 · What could improve", "Question 3 · One source of truth")
P_truth = P_truth.replace('One look: #59594B + Montserrat', 'One look: Inter · black, white, gold')
P_truth = P_truth.replace('background:#59594B;display:flex', f'background:{INK};display:flex').replace('stroke:#F5F2EB', f'stroke:{GOLD}')
for a, b in [('Filming owner, budget, venue permission</div><div class="tick" style="font-size:6.4pt;margin-top:.5mm">Taf', "Your team names the filming person; venue permission</div><div class=\"tick\" style=\"font-size:6.4pt;margin-top:.5mm\">Taf's team"),
             ('Shot list, questions, consent forms</div><div class="tick" style="font-size:6.4pt;margin-top:.5mm">Shared', 'Shot list, interview questions, consent forms</div><div class="tick" style="font-size:6.4pt;margin-top:.5mm">Mahliv'),
             ('Sound and camera test</div><div class="tick" style="font-size:6.4pt;margin-top:.5mm">UK operator', "Sound and camera test, checked by us</div><div class=\"tick\" style=\"font-size:6.4pt;margin-top:.5mm\">Taf's team"),
             ('Capture; count sales and attendance</div><div class="tick" style="font-size:6.4pt;margin-top:.5mm">UK operator', "Filming; count sales and attendance</div><div class=\"tick\" style=\"font-size:6.4pt;margin-top:.5mm\">Taf's team"),
             ('Amazon ratings: 6 today;', "Launch edits come out of December's video allocation; extra edits are quoted first. Amazon ratings: 6 today;")]:
    assert a in P_launch, a[:50]; P_launch = P_launch.replace(a, b)
P_launch = P_launch.replace("Question 4 · The 19 December launch", "Launch plan · 19 December")

# pilots page = old V2.1 page + compact paired-test strip
P_pilot = old[3].replace("Question 1 · What is new in V2.1", "Question 4 · Pilots and testing")
s = P_pilot.index('<p class="desc" style="margin-top:3.5mm">One question:')
e = P_pilot.index('</p>', s) + 4
mini = lambda img, hook, lab: f'<div style="text-align:center">{phone(img,11.5,"","",ui=False,extra=f"<div style=\'position:absolute;left:8%;right:8%;top:14%;font:700 3.6pt P;color:#fff;text-align:left;line-height:1.15\'>{hook}</div>")}<div class="tick" style="margin-top:1mm">{lab}</div></div>'
strip = f'''<div style="display:flex;align-items:center;gap:4mm;margin-top:3mm;border-top:.25mm solid var(--line);padding-top:2.5mm">
 <div class="lab" style="width:34mm">Paired hook test</div>
 {mini(A+"images/frames/looking-down-164s.jpg","Why men go silent","About him")}{mini(A+"images/frames/eye-contact-close-129s.jpg","Why you struggle to open up","To him")}
 <div style="font:300 14pt P;color:var(--soft)">→</div>
 <div class="desc" style="flex:1;color:var(--ink)">{logo('instagram',4)} Trial Reels show each version to non-followers. Same topic and body, only the opening changes. <b>Repeated on three topics</b> before we choose a default; a signal, not proof.<br><span class="desc">Reels 02 and 03 aim at coaching enquiries (2 of 5) while section 9 gives coaching 5%. Intended for the pilot?</span></div>
</div>'''
P_pilot = P_pilot[:s] + strip + P_pilot[e:]
P_pilot = P_pilot.replace('<section class="page">', '<section class="page pg-pilot">', 1)

new = {}
# ---------- 02 executive verdict ----------
cols = [('Keep', 'shield', G, ['Author-led direction', 'The memoir as the engine', 'Integrity rules (section 23)', 'The five pilot scripts']),
        ('Change', 'repeat', INK, ['Four standards tested in the pilot', '40% book-led as a 90-day test', 'One source of truth for claims', 'Paired hook tests, not "A/B proof"']),
        ('Add', 'plus', INK, ['A LinkedIn editorial plan', 'A launch plan with owners', 'A sales baseline and tracking', 'Clear scope, fees and approvals'])]
decisions = ['Approve the scope and fee (page 15)', 'Name one final approver, plus a backup', "Confirm who films the launch (your team)", 'Confirm the book subtitle and allowed claims', 'Agree 2 working days for feedback']
new['exec'] = f'''<section class="page">{head('Executive verdict','The Direction Is <b>Right.</b> The Plan Needs Owners.')}
<p class="lead" style="max-width:250mm">The author-led direction is sound. We recommend a 90-day pilot built around book sales, a dedicated LinkedIn plan and a launch capture plan your team films and we edit. The first five scripts test the writing structure, filming time and approvals before output grows.</p>
<div class="row" style="margin-top:6mm;gap:6mm;align-items:stretch">
 {''.join(f'<div class="col tile" style="padding:5mm 5mm 2mm">{circ(i,13,c)}<h3 style="text-align:center;margin-top:2.5mm">{t}</h3>' + ''.join(f'<div class="it" style="font-size:8.8pt">{l}</div>' for l in items) + '</div>' for t,i,c,items in cols)}
 <div class="box k" style="flex:1.15;padding:6mm">
  <div class="lab" style="color:{GOLD}">Decisions we need by 7 December</div>
  {''.join(f'<div style="display:flex;gap:3mm;align-items:flex-start;margin-top:3mm;font-size:9pt"><span style="font:700 9pt P;color:{GOLD}">{n+1:02d}</span><span>{d}</span></div>' for n,d in enumerate(decisions))}
 </div>
</div>
<div style="display:grid;grid-template-columns:repeat(8,1fr);border:.3mm solid var(--line);margin-top:6mm">
{''.join(f'<div style="padding:2.6mm;{"border-right:.3mm solid var(--line)" if i<7 else ""}"><div class="n">Q{i+1}</div><b style="font-size:8.2pt">{t}</b><div class="desc">p{p}</div></div>' for i,(t,p) in enumerate([('Direction',3),('Strengths',3),('Missing',4),('New ideas','8–9'),('Challenges',13),('From you',12),('Efficiency',11),('Our role','12, 15')]))}
</div>{foot(2)}</section>'''

# ---------- 03 direction + strengths + audiences ----------
aud = [('user', 'Paying client', 'Successful Muslim men facing marriage strain, divorce or life after it'),
       ('book', 'Book readers', 'Men, and the women who buy the book for a man'),
       ('mic', 'Media and events', 'Mosques, podcasts, universities, event organisers')]
new['dir'] = f'''<section class="page">{head('Questions 1 and 2 · Direction and strengths','From A Coach To An <b>Author</b>','One shift, three audiences, and the strengths that make it believable.')}
<div class="row" style="margin-top:5mm;gap:10mm;align-items:flex-start">
 <div style="flex:1"><div class="lab">The shift</div><div style="margin-top:3mm">{fromto}</div>
  <div class="lab" style="margin-top:7mm">Strengths</div>
  <div style="display:flex;justify-content:space-between;margin-top:3mm;text-align:center">{''.join(f'<div style="width:20mm">{circ(n,12,G if k==1 else INK)}<div class="desc" style="margin-top:1.5mm;color:var(--ink);font-size:7.6pt">{t}</div></div>' for k,(n,t) in enumerate(strengths[:5]))}</div>
 </div>
 <div style="flex:1"><div class="lab">Three audiences, three jobs</div>
  {''.join(f'<div class="box" style="display:flex;gap:4mm;align-items:center;margin-top:3mm;padding:4.5mm">{circ(i,12,G if k==0 else INK)}<div><b style="font-size:9.6pt">{t}</b><div class="desc">{d}</div></div></div>' for k,(i,t,d) in enumerate(aud))}
  <div class="q" style="margin-top:6mm;font-size:10.5pt">Your endorsers praise the memoir. They do not prove coaching results, so we keep the two separate.</div>
 </div>
</div>{foot(3)}</section>'''

# ---------- 04 priority gaps ----------
gap_cols = [('Before 19 December', G, [(ic('video',6), 'Launch film owner and consent', "Taf's team"), (ic('qr',6), 'Book links, stock, registration', 'Shared'), (ic('book',6), 'One subtitle, allowed claims', 'Taf')]),
            ('First month', INK, [(logo('linkedin',6), 'LinkedIn editorial plan', 'Mahliv'), (ic('star',6), 'Reader review process', 'Shared'), (ic('chart',6), 'Sales baseline and tracking', 'Taf + Mahliv')]),
            ('Later', MUTE, [(ic('calendar',6), 'Raise output if capacity proves', 'Mahliv'), (ic('shield',6), 'Ad and data rules', 'Mahliv'), (ic('doc',6), 'Endorsement permission register', 'Taf')])]
new['gaps'] = f'''<section class="page">{head('Question 3 · What is missing','Three Gaps Block Delivery, <b>The Rest Can Wait</b>')}
<div class="box" style="margin-top:4mm;display:flex;align-items:center;gap:6mm;padding:4mm 6mm">
 {''.join(f'<div style="display:flex;align-items:center;gap:2.5mm">{logo(k,6)}<div style="width:{w*0.42:.0f}mm;height:5mm;background:{c}"></div><b style="font-size:10pt">{v}</b></div>' for k,t,w,v,c in bars)}
 <div class="desc" style="flex:1;color:var(--ink)"><b>Your largest audience is on LinkedIn</b>, and the manual has no plan for it.</div>
</div>
<div class="row" style="margin-top:5mm;gap:8mm">
 {''.join(f'<div class="col"><div style="height:1.2mm;background:{c}"></div><div class="lab" style="margin-top:2.5mm;color:{c}">{t}</div>' + ''.join(row_item(i, ti, o) for i,ti,o in items) + '</div>' for t,c,items in gap_cols)}
</div>{foot(4)}</section>'''

# ---------- 06 platform roles ----------
roles = [('linkedin', 'LinkedIn', 'Authority · paying client', ['About 2 posts a week', 'Native text stories, document carousels, selected reels', 'Route: book page, private conversation', 'No LinkedIn newsletter for divorce topics']),
         ('instagram', 'Instagram', 'Story · connection', ['About 2 reels a week', 'Three series, stories, five highlights', 'Paired hook tests (Trial Reels)', 'Sensitive messages stay with Taf']),
         ('facebook', 'Facebook', 'Community · events', ['Selected reel adaptations', 'Launch and Ramadan community posts', 'Event reminders and photos', 'No separate production']),
         ('substack', 'Substack · email', 'Private long-form', ['Taf writes; we repurpose', 'Discreet sign-up route', 'Book and coaching invitations', 'Where divorce topics live'])]
new['roles'] = f'''<section class="page">{head('Platform roles','One Voice, <b>Four Jobs</b>','Each platform has one job. Same master content, adapted by an editor, not just exported.')}
<div class="row" style="margin-top:6mm;gap:5mm;align-items:stretch">
 {''.join(f'<div class="col box" style="padding:5mm">{circ("x",14,inner=logo(k,7))}<div style="text-align:center;margin-top:2.5mm"><b style="font-size:10.5pt">{t}</b><div class="lab" style="margin-top:1mm">{j}</div></div>' + ''.join(f'<div class="it" style="font-size:8.6pt">{l}</div>' for l in items) + '</div>' for k,t,j,items in roles)}
</div>
<div class="desc" style="margin-top:4mm">{logo('tiktok',4)} TikTok: repost only, and only if an account exists. Paid ads are not in this scope.</div>
{foot(6)}</section>'''

# ---------- 10 visual direction ----------
sw = [('Black', INK, '#16161C', '#fff'), ('White', '#FBFAF8', '#FBFAF8', INK), ('Gold', GOLD, '#E4B430', INK), ('Grey', 'linear-gradient(135deg,#DCDCE0,#6B6B72)', '#DCDCE0 → #6B6B72', '#fff')]
reel = phone(A + 'images/frames/eye-contact-close-129s.jpg', 44, '', '', '50% 0%', extra=f'''<div style="position:absolute;left:7%;right:10%;top:13%;font:800 13pt I;color:#fff;line-height:1.02;letter-spacing:-.01em">WE TELL BOYS<br>NOT TO <span style="color:{GOLD}">CRY.</span></div><div style="position:absolute;left:7%;top:31%;width:12mm;height:.7mm;background:{GOLD}"></div>''')
slide = f'''<div style="width:62mm;height:77.5mm;background:#FBFAF8;border:.3mm solid var(--line);position:relative;padding:7mm 6mm;flex:none">
 <div style="font:600 6pt I;letter-spacing:.2em;color:{MUTE}">COACH TAF · 1/6</div>
 <div style="font:800 16pt I;color:{INK};line-height:1.08;margin-top:8mm;letter-spacing:-.015em">Being functional isn't the same as being <span style="color:{GOLD}">well.</span></div>
 <div style="width:12mm;height:.7mm;background:{GOLD};margin-top:5mm"></div>
 <div style="font:400 7.4pt I;color:{MUTE};margin-top:4mm;line-height:1.45">Five signs you are running on duty, not on peace.</div>
 <div style="position:absolute;left:6mm;right:6mm;bottom:5mm;display:flex;justify-content:space-between;align-items:center"><img src="{A}logo-animation/05-full-logo-lockup.svg" style="height:4.2mm"><span style="font:600 6pt I;color:{MUTE}">Swipe →</span></div>
</div>'''
new['visual'] = f'''<section class="page">{head('Visual direction','One System, <b>Every Platform</b>','Inter, with black, white and gold from your logo. Real photos only, one message per post, text never over a face.')}
<div class="row" style="margin-top:6mm;gap:9mm;align-items:flex-start">
 <div style="flex:1">
  <div class="lab">Typeface</div>
  <div style="font:800 34pt I;letter-spacing:-.02em;line-height:1;margin-top:2mm">Aa</div><div style="font:700 10pt I;margin-top:1mm">Inter</div><div class="desc">ExtraBold for headlines, Regular for text</div>
  <div class="lab" style="margin-top:6mm">Colour</div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:2.5mm;margin-top:2mm">{''.join(f'<div style="border:.3mm solid var(--line)"><div style="height:11mm;background:{bg}"></div><div style="padding:1.5mm 2mm;font-size:7.4pt"><b>{n}</b><br><span class="desc" style="font-size:6.8pt">{hx}</span></div></div>' for n,bg,hx,_ in sw)}</div>
 </div>
 <div style="text-align:center">{reel}<div class="tick" style="margin-top:2mm">Reel cover · Instagram</div></div>
 <div style="text-align:center">{slide}<div class="tick" style="margin-top:2mm">Document slide · LinkedIn</div></div>
 <div style="flex:.9">
  <div class="lab">Rules</div>
  {''.join(f'<div class="it" style="font-size:8.4pt">{ic(i,4.5,c)}{t}</div>' for i,c,t in [('check',G,'Inter only'),('check',G,'Black and white lead, gold signs'),('check',G,'Real photos and video frames'),('x',RED,'No serif, no red accents'),('x',RED,'No text over faces'),('x',RED,'No AI faces or voices')])}
  <div class="desc" style="font-size:7.2pt;margin-top:3mm">This replaces #59594B + Montserrat in your manual (section 15) once you sign off. Your Reel 01 thumbnail follows your own brief until then.</div>
 </div>
</div>{foot(10)}</section>'''

# ---------- 11 production + approvals ----------
steps = [('doc','Inputs','Taf','day 0'),('pen','Scripts + 3 openings','Mahliv','3 working days'),('chat','One combined feedback','Taf','2 working days'),
         ('video','Filming','Taf\'s team','monthly slot'),('scissors','First cut','Mahliv','5 working days'),('check','Review','Taf','2 working days'),('send','Final + publish','Mahliv','2 working days')]
new['prod'] = f'''<section class="page">{head('Question 7 · Production and approvals','Film Once, <b>Publish All Month</b>','A fixed rhythm with clear turnarounds. Silence holds publication; it is never approval.')}
<div style="display:flex;align-items:flex-start;margin-top:5mm">{'<div class="ar" style="color:#C9C8C4;font-size:11pt;margin-top:4mm">→</div>'.join(f'<div style="flex:1;text-align:center;display:flex;flex-direction:column;align-items:center">{circ(i,11,G if o=="Mahliv" else INK)}<b style="font-size:8.2pt;margin-top:1.5mm;line-height:1.2">{t}</b><div class="tick">{o} · {d}</div></div>' for i,t,o,d in steps)}</div>
<div class="row" style="margin-top:6mm;gap:8mm;align-items:flex-start">
 <div style="flex:1.25">
  <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:1mm">{''.join(f'<div class="tick" style="text-align:center">{d}</div>' for d in 'MTWTFSS')}{cal}</div>
  <div style="display:flex;gap:6mm;margin-top:2mm" class="desc"><span><span style="display:inline-block;width:3mm;height:3mm;background:{G}"></span> filming day (pilot estimate)</span><span>{logo('instagram',3.4)} reel</span><span>{logo('linkedin',3.4)} post</span></div>
 </div>
 <div style="flex:1">
  <div class="lab">House rules</div>
  {''.join(f'<div class="it" style="font-size:8.6pt">{ic(i,4.8)}{t}</div>' for i,t in [('repeat','Two revision rounds per piece'),('clock','Silence holds publication, not approval'),('plus','New ideas after approval = change request'),('video','One monthly filming slot + a short pickup slot'),('chart','Production hours logged; next month sized to reality')])}
 </div>
</div>{foot(11)}</section>'''

# ---------- 12 responsibilities + inputs ----------
you = [('mic','Your voice, stories and approval'),('user','One final approver, plus a backup'),('video',"Filming, by you or your team"),('lock','Sensitive messages and coaching questions'),('shield','Faith or clinical questions to a qualified reviewer')]
us = [('search','Research, scripts, three openings'),('scissors','Editing, subtitles, covers'),('palette','Design: carousels, thumbnails'),('send','Scheduling approved versions only'),('chart','Weekly scorecard, monthly review')]
new['resp'] = f'''<section class="page">{head('Questions 6 and 8 · Who does what','You Own The Voice, <b>We Own The Execution</b>')}
<div class="row" style="margin-top:4mm;gap:6mm;align-items:stretch">
 <div class="box" style="flex:1;padding:5mm"><div style="display:flex;align-items:center;gap:3mm"><img src="{PH}coach-hand-on-head-closeup.png" style="width:11mm;height:11mm;border-radius:50%;object-fit:cover;filter:grayscale(1)"><b style="font-size:10.5pt">You</b></div>{''.join(f'<div class="it" style="font-size:8.6pt">{ic(i,4.8)}{t}</div>' for i,t in you)}</div>
 <div class="box g" style="flex:1;padding:5mm"><div style="display:flex;align-items:center;gap:3mm"><div style="width:11mm;height:11mm;border-radius:50%;background:#fff;border:.3mm solid {G};display:flex;align-items:center;justify-content:center"><img src="../../mahliv/assets/logos/mahliv-software.png" style="width:8.5mm"></div><b style="font-size:10.5pt">Mahliv</b></div>{''.join(f'<div class="it" style="font-size:8.6pt">{ic(i,4.8,G)}{t}</div>' for i,t in us)}</div>
 <div style="flex:1.35">
  <div class="lab">Twelve inputs, in order</div>
  {''.join(f'<div style="margin-top:2.6mm"><div class="lab" style="color:{c};font-size:6.4pt">{t}</div><div style="display:flex;gap:1.8mm;margin-top:1.2mm">' + ''.join(f'<div class="box" style="flex:1;padding:2mm 1mm;text-align:center">{ic(i,5,c)}<div style="font-size:6.8pt;line-height:1.2;margin-top:1mm">{l}</div></div>' for i,l in items) + '</div></div>' for t,c,items in groups)}
 </div>
</div>{foot(12)}</section>'''

# ---------- 14 scorecard + roadmap ----------
deliv = [('video','24 video masters','8 a month, each with subtitles, cover and versions'),('layers','About 26 LinkedIn posts','native writing, documents and selected video'),('ab','3 paired hook tests','different topics, results logged'),('clock','95% of our deadlines met','your delays logged separately'),('chart','Weekly scorecard','plus three monthly reviews')]
outc = [('book','Book sales','base and stretch set in week 1 from real orders'),('star','Amazon ratings 25+','stretch aim; we commit to the process'),('hand','3–6 qualified enquiries','aim, after the enquiry baseline'),('trend','Instagram +60–120 followers','aim, reviewed after 30 days'),('eye','Reach median +20%','test aim, metric agreed first')]
new['kpi'] = f'''<section class="page">{head('Scorecard and roadmap','What We Commit To, <b>What We Aim For</b>')}
<div class="row" style="margin-top:4mm;gap:6mm">
 <div class="box g col" style="padding:4.5mm 5mm"><div class="lab g">Deliverables · we commit</div>{''.join(f'<div class="it" style="font-size:8.4pt">{ic(i,4.6,G)}<span><b>{t}</b> <span class="desc">{d}</span></span></div>' for i,t,d in deliv)}</div>
 <div class="box col" style="padding:4.5mm 5mm"><div class="lab">Outcomes · we aim for</div>{''.join(f'<div class="it" style="font-size:8.4pt">{ic(i,4.6)}<span><b>{t}</b> <span class="desc">{d}</span></span></div>' for i,t,d in outc)}</div>
</div>
<div style="position:relative;margin:17mm 14mm 0 12mm;height:27mm">
 <div style="position:absolute;left:0;right:0;top:6mm;height:.4mm;background:{INK}"></div>
 {road}
</div>
<div style="display:flex;height:5.5mm;margin:1mm 14mm 0 12mm;font:500 6.6pt P;color:#fff">
 <div style="width:16.9%;background:#A9A8AE;display:flex;align-items:center;justify-content:center">Pre-launch</div><div style="width:31.4%;background:{G};display:flex;align-items:center;justify-content:center">Launch and reviews</div><div style="width:25.9%;background:#5A5A61;display:flex;align-items:center;justify-content:center">Series and tests</div><div style="width:25.8%;background:{INK};display:flex;align-items:center;justify-content:center">Ramadan, reflective</div>
</div>{foot(14)}</section>'''

# ---------- 15 investment + approval ----------
optB = ['8 video masters a month: edit, subtitles, cover, platform versions', 'About 9 LinkedIn posts a month: native text and document carousels', '12 researched ideas a month (24 once proven), three written openings each', 'Scheduling of approved posts, weekly scorecard, monthly review', 'Launch support: shot list, consent pack, priority first edit']
optA = ['Everything in Social Media Management', 'Book page and website updates, new pages and funnels', 'GHL management and automation, 5F Hub App maintenance', 'Google Business Profile: weekly photos, posts, Q&A and reviews', 'One dashboard to submit requests and track status']
excl = ['Filming and travel in the UK', 'Paid ad spend', 'KDP or Amazon account management', 'Legal, clinical or religious review', 'Extra revision rounds or new platforms']
price = lambda: f'<div style="display:flex;align-items:baseline;gap:2mm;margin-top:2mm"><span style="font:700 26pt P">$&nbsp;—</span><span class="lab">per month</span><span style="font:600 6.6pt P;color:{RED};letter-spacing:.1em">TO CONFIRM</span></div>'
new['invest'] = f'''<section class="page">{head('Investment and approval','Two Options, <b>One Clear Decision</b>','Monthly, through Upwork: each month is funded upfront and released when you approve the work. Term: 3 or 6 months, your choice.')}
<div class="row" style="margin-top:4mm;gap:5mm;align-items:stretch">
 <div class="box col" style="padding:5mm"><div class="lab">Option B</div><b style="font-size:12pt">Social Media Management</b>{price()}{''.join(f'<div class="it" style="font-size:8.2pt;padding:1.8mm 0">{ic("check",4,G)}{l}</div>' for l in optB)}</div>
 <div class="box g col" style="padding:5mm"><div class="lab g">Option A</div><b style="font-size:12pt">Full Digital Business</b>{price()}{''.join(f'<div class="it" style="font-size:8.2pt;padding:1.8mm 0">{ic("check",4,G)}{l}</div>' for l in optA)}</div>
 <div style="flex:.85">
  <div class="lab">Not included</div>{''.join(f'<div class="it" style="font-size:8.2pt;padding:1.8mm 0">{ic("x",4,RED)}{l}</div>' for l in excl)}
  <div class="box k" style="margin-top:4mm;padding:4mm 5mm"><div class="lab" style="color:{GOLD}">To start</div><div style="font-size:8.4pt;line-height:1.75;margin-top:1mm">Choose option and term<br>Name your final approver<br>Confirm your launch film person<br>Confirm subtitle and claims</div></div>
 </div>
</div>{foot(15)}</section>'''

# ---------- 16 evidence + sources ----------
srcs = ['Emplifi · Facebook Reels study, 10,110 Reels · Mar 2026', 'Buffer · Instagram Reels length study, 2.73M Reels · Nov 2026', 'Buffer · Instagram algorithm guide (Mosseri signals) · 2026', 'Meta · Trial Reels · 10 Dec 2024', 'Meta Help · labelling realistic AI content · 2026',
        'LinkedIn Help · newsletters, headline, search · 2026', 'Amazon KDP · customer reviews, sales rank', 'Gottman Institute · Seven Principles Leader training', 'TikTok · ad policy, religious content · Oct 2026', 'Meta · ad standards, personal attributes',
        'ICO · international transfers · Jan 2026', 'Islamic Relief UK · Ramadan 2027 timetable (provisional)', 'Eventbrite · Official Book Launch & Celebration, 19 Dec', 'CreatorDB · Instagram estimates · 1 Dec 2026', 'Public profiles · Instagram, LinkedIn, Facebook · 4 Dec 2026']
new['src'] = f'''<section class="page">{head('Evidence and sources','What The Data <b>Actually Says</b>')}
<div class="row" style="margin-top:4mm;gap:5mm">
 <div class="box" style="flex:1;padding:4.5mm"><b style="font-size:9pt">Speak in the first 3 seconds</b><div style="display:flex;gap:2mm;margin-top:2mm">{empbars}</div><div class="desc" style="margin-top:1mm">Retention lift vs music-only · Emplifi</div></div>
 <div class="box" style="flex:1;padding:4.5mm"><b style="font-size:9pt">Length matters less than story</b><div style="display:flex;gap:1mm;margin-top:2mm">{lenbars}</div><div class="desc" style="margin-top:1mm">Reach vs account average, % · Buffer</div></div>
 <div class="box" style="flex:1.1;padding:4.5mm"><b style="font-size:9pt">What we will not claim</b>{''.join(f'<div class="it" style="font-size:8pt;padding:1.6mm 0">{ic("x",4,RED)}{t}</div>' for t in ['A "Muslim divorce rate" (not recorded by ONS)','A winner from a single Trial Reels pair','An Amazon boost at 25 ratings','Growth curves without data'])}</div>
</div>
<div class="lab" style="margin-top:5mm">Sources · checked 4 December 2026</div>
<div style="columns:3;column-gap:8mm;margin-top:2mm">{''.join(f'<div style="font:300 7.2pt P;color:var(--ink);padding:1mm 0;border-bottom:.2mm solid #ECEBE8;break-inside:avoid">{s}</div>' for s in srcs)}</div>
<div class="desc" style="font-size:6.8pt;margin-top:3mm">Third-party figures are directional; your own insights replace them after the baseline. Logos belong to their owners and only name each platform.</div>
{foot(16)}</section>'''

order = [P_cover, new['exec'], new['dir'], new['gaps'], P_truth, new['roles'], P_launch, P_series, P_pilot, new['visual'], new['prod'], new['resp'], P_risks, new['kpi'], new['invest'], new['src']]
order = [renum(p, i + 1) for i, p in enumerate(order)]
html = f'<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><title>Coach Taf · Strategy Review v2 · Mahliv Softwares</title><style>{CSS}.pg-pilot .ill{{height:auto;min-height:12mm;margin:2mm 0}}.pg-pilot .box{{padding:4.5mm}}.pg-pilot h1{{margin:2.5mm 0 2mm}}</style></head><body>{"".join(order)}</body></html>'
(HERE / 'report-v2.html').write_text(html)
subprocess.run(['google-chrome', '--headless=new', '--disable-gpu', '--no-sandbox', '--allow-file-access-from-files', '--no-pdf-header-footer',
                '--virtual-time-budget=6000', f'--print-to-pdf={OUT2}', (HERE / 'report-v2.html').as_uri()], check=True, stderr=subprocess.DEVNULL, stdout=subprocess.DEVNULL)
print('written', OUT2, len(order), 'pages')
