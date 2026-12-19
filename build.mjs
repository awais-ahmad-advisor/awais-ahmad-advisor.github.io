// Static site builder. Reads content/*.json, writes real pages to _site/.
// Run: node build.mjs            (production: clean URLs like /services/name/)
//      node build.mjs --preview  (links point at index.html files, for previews without a web server)
// No dependencies. Routine content changes never need edits here.
import fs from 'node:fs';
import path from 'node:path';

const PREVIEW = process.argv.includes('--preview');
const OUT = '_site';
const read = f => JSON.parse(fs.readFileSync(`content/${f}.json`, 'utf8'));
const S = read('settings'), H = read('home'), SV = read('services').items, AS = read('assessments').items,
  TR = read('track-record').items, CS = read('case-studies').items, FAQ = read('faq').items, FQ = read('faq'), EV = read('evidence'), IN = read('insights').items;

const E = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const P = s => String(s || '').split(/\n\s*\n/).map(p => `<p>${E(p)}</p>`).join('');
const site = (S.siteUrl || '').replace(/\/?$/, '/');

let R = ''; // relative prefix to site root for the page being written
const L = p => { const href = R + p; if (PREVIEW) return href + (p === '' || p.endsWith('/') ? 'index.html' : ''); return href || './'; };

// ---------- shared pieces ----------
const BOOK = S.whatsapp ? `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(S.whatsappText || '')}` : '';
const bookAttrs = () => BOOK ? `href="${E(BOOK)}" target="_blank" rel="noopener"` : `href="${L('contact/')}"`;
const ba = (b, a) => `<div class="ba"><div><small>Before</small><strong>${E(b)}</strong></div><div><small>After</small><strong>${E(a)}</strong></div></div>`;
const primary = (cls = 'btn y') => `<a class="${cls}" ${bookAttrs()}>${E(H.heroPrimary)}</a>`;
const ctaBand = () => `<section class="band cta"><div class="wrap"><div><h2>${E(H.ctaHeading)}</h2><p>${E(H.ctaText)}</p></div><a class="btn d" ${bookAttrs()}>${E(H.heroPrimary)}</a></div></section>`;
const photo = () => S.photo ? `<div class="photo"><img src="${L(S.photo)}" alt="Portrait of ${E(S.brand)}" width="800" height="1000" loading="lazy"></div>` : '';
const svcRows = list => `<div class="rows">${list.map(s => `<a href="${L(`services/${s.slug}/`)}"><div><p class="lbl" style="margin-bottom:4px">${E(s.timing)}</p><h3>${E(s.name)}</h3></div><p>${E(s.summary)}</p><span class="go">Details →</span></a>`).join('')}</div>`;
const callBox = () => (H.callPoints || []).length ? `<div class="callbox"><p class="cbh">On the call</p><ul>${H.callPoints.map(x => `<li>${E(x)}</li>`).join('')}</ul>${H.callNote ? `<p class="cbn">${E(H.callNote)}</p>` : ''}</div>` : '';
const steps = () => `<div class="steps">${H.method.map(m => `<div><h3>${E(m.step)}</h3><p>${E(m.text)}</p></div>`).join('')}</div>`;
const faq = () => FAQ.map(f => `<details><summary>${E(f.q)}</summary><p>${E(f.a)}</p></details>`).join('');
const arg = () => H.argument ? `<section class="band"><div class="wrap"><p class="lbl">The real question</p><h2>${E(H.argument.heading)}</h2><p class="lead">${E(H.argument.intro)}</p><div class="arg">${H.argument.points.map(p => `<div><h3>${E(p.title)}</h3><p>${E(p.text)}</p>${p.evidence ? `<p class="evl"><strong>${E(p.evidence)}</strong><br><a href="${E(p.url)}" target="_blank" rel="noopener">${E(p.source)}</a></p>` : ''}</div>`).join('')}</div><p class="muted" style="margin-top:24px"><a href="${L('evidence/')}">All figures and sources →</a></p></div></section>` : '';

const aiCheck = () => H.aiCheck ? `<section class="band alt"><div class="wrap"><p class="lbl">${E(H.aiCheck.label)}</p><h2>${E(H.aiCheck.heading)}</h2><p class="lead">${E(H.aiCheck.intro)}</p><div class="arg">${H.aiCheck.points.map(p => `<div><h3>${E(p.title)}</h3><p>${E(p.text)}</p>${p.evidence ? `<p class="evl"><strong>${E(p.evidence)}</strong><br><a href="${E(p.url)}" target="_blank" rel="noopener">${E(p.source)}</a></p>` : ''}</div>`).join('')}</div>${H.aiCheck.close ? `<p class="herodiff" style="margin-top:28px">${E(H.aiCheck.close)}</p>` : ''}<div class="ctas">${primary()}</div></div></section>` : '';

const scene = () => H.scene ? `<section class="band"><div class="wrap"><p class="lbl">${E(H.scene.label)}</p><h2>${E(H.scene.heading)}</h2><div class="arg">${H.scene.scenes.map(s => `<div><h3>${E(s.title)}</h3><p class="lead" style="font-size:1.12rem">${E(s.text)}</p></div>`).join('')}</div>${H.scene.note ? `<p class="muted" style="margin-top:20px">${E(H.scene.note)}</p>` : ''}</div></section>` : '';

const glance = () => H.glance ? `<section class="band alt"><div class="wrap"><p class="lbl">${E(H.glance.label)}</p><h2>${E(H.glance.heading)}</h2><div class="glance">${H.glance.items.map(g => `<div><h3>${E(g.title)}</h3><p>${E(g.text)}</p></div>`).join('')}</div><div class="ctas">${primary()}</div></div></section>` : '';

const memo = `<div class="memo" role="img" aria-label="Sample decision memo">
<div class="hd"><span>Decision memo</span><span>Opportunity assessment</span></div>
<h3>Proposal under review: new software for one workflow</h3>
<ul>
<li><span>Which problem it solves first</span><span class="tag ok">Clear</span></li>
<li><span>Fits current systems and staff</span><span class="tag ok">Checked</span></li>
<li><span>Three-year total cost</span><span class="tag">Modelled</span></li>
<li><span>Security and data handling</span><span class="tag no">Gap found</span></li>
<li><span>Who is accountable for delivery</span><span class="tag ok">Named</span></li>
</ul>
<p class="rec">Recommendation: close the security gap, then pilot on one workflow for 6–8 weeks and measure the result before scaling.</p>
<p class="fn">Sample for illustration. Not a client record.</p></div>`;

const navItems = () => [
  ['services/', 'Services'], ['approach/', 'Approach'], ['assessments/', 'Assessments'],
  ...(CS.length ? [['case-studies/', 'Case studies']] : []), ['about/', 'About'], ...(IN.length ? [['insights/', 'Insights']] : [])];

function shell({ route, title, desc, body, active, extraHead = '', script = '' }) {
  body = body.replace(/>([^<]+)</g, (all, txt) => '>' + txt.replace(/\b(enterprise-level|30-minute|fit-for-purpose|client-side|operations-heavy|mid-sized|three-year|human-in-the-loop|e-government|follow-up|built-in)\b/gi, m => m.replace(/-/g, '\u2011')) + '<');
  const full = title ? `${title} | ${S.brand}` : S.seoTitle;
  const canon = S.siteUrl ? site + route : '';
  const og = S.siteUrl && S.photo ? site + S.photo : '';
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${E(full)}</title>
<meta name="claude:search" content="Website for a client-side business technology and AI adoption advisor. Visitors read services, consulting assessments, an operational track record with before-and-after results, the method and how to book a discovery call. White editorial layout with charcoal type, serif headlines, a dark proof band and signal-yellow buttons, like a consulting firm site.">
<meta name="description" content="${E(desc || S.seoDescription)}">
${canon ? `<link rel="canonical" href="${E(canon)}">\n<meta property="og:url" content="${E(canon)}">` : ''}
<meta property="og:title" content="${E(full)}">
<meta property="og:description" content="${E(desc || S.seoDescription)}">
<meta property="og:type" content="website">
${og ? `<meta property="og:image" content="${E(og)}">` : ''}
<meta name="twitter:card" content="summary">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=IBM+Plex+Mono&family=Source+Serif+4:opsz,wght@8..60,600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${R}assets/site.css">
${extraHead}
</head>
<body>
<header><div class="wrap">
<a class="mark" href="${L('')}">${E(S.brand)}<b>.</b></a>
<nav id="site-nav" aria-label="Main">${navItems().map(([p, n]) => `<a href="${L(p)}"${active === p ? ' aria-current="page"' : ''}>${n}</a>`).join('')}<a class="dcall" href="${L('contact/')}"${active === 'contact/' ? ' aria-current="page"' : ''}>Contact</a></nav>
<a class="btn y hbtn" ${bookAttrs()}>Book a call</a>
<button type="button" class="menu-btn" id="menu-btn" aria-expanded="false" aria-controls="site-nav" aria-label="Menu"><span></span><span></span><span></span></button>
</div></header>
<div id="backdrop" hidden></div>
<main>
${body}
</main>
<footer><div class="wrap">
<div><a class="mark" href="${L('')}">${E(S.brand)}<b style="color:var(--y)">.</b></a><p style="margin-top:12px">${E(S.role)}</p><p>${E(S.disclosure)}</p></div>
<div><h4>Pages</h4><ul>${navItems().map(([p, n]) => `<li><a href="${L(p)}">${n}</a></li>`).join('')}<li><a href="${L('contact/')}">Contact</a></li></ul></div>
<div><h4>Contact</h4><ul>${BOOK ? `<li><a href="${E(BOOK)}" target="_blank" rel="noopener">WhatsApp ${E(S.whatsappDisplay)}</a></li>` : ''}<li><a href="${E(S.linkedin)}" target="_blank" rel="noopener">LinkedIn</a></li>${S.email ? `<li><a href="mailto:${E(S.email)}">${E(S.email)}</a></li>` : ''}<li>${E(S.location)}</li><li><a href="${L('evidence/')}">Evidence and sources</a></li><li><a href="${L('disclosure/')}">Disclosure policy</a></li><li><a href="${L('privacy/')}">Privacy</a></li></ul></div>
<p class="base">© ${new Date().getFullYear()} ${E(S.firm || S.brand)}. Results are anonymised; company names, people and data are kept confidential.</p>
</div></footer>
<button type="button" id="to-top" class="to-top" hidden aria-label="Back to top">↑</button>
<script>{const h=document.querySelector('header'),t=document.getElementById('menu-btn'),n=document.getElementById('site-nav'),bd=document.getElementById('backdrop'),up=document.getElementById('to-top'),hero=document.querySelector('main section');
const hh=()=>document.documentElement.style.setProperty('--hh',h.offsetHeight+'px');hh();addEventListener('resize',hh);
const set=o=>{hh();t.setAttribute('aria-expanded',o);n.classList.toggle('open',o);bd.hidden=!o;document.body.style.overflow=o?'hidden':''};
t.addEventListener('click',()=>set(t.getAttribute('aria-expanded')!=='true'));bd.addEventListener('click',()=>set(false));
n.addEventListener('click',e=>{if(e.target.closest('a'))set(false)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&t.getAttribute('aria-expanded')==='true'){set(false);t.focus()}});
matchMedia('(min-width:941px)').addEventListener('change',e=>{if(e.matches)set(false)});
const chk=()=>{up.hidden=scrollY<(hero?hero.offsetTop+hero.offsetHeight:600)};addEventListener('scroll',chk,{passive:true});chk();
up.addEventListener('click',()=>{scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});document.querySelector('.mark').focus({preventScroll:true})})}</script>
${script}
</body>
</html>`;
}

const pages = [];
const page = (route, fn) => pages.push([route, fn]);

// ---------- Home ----------
page('', () => {
  const lead = AS.find(a => a.featured) || AS[0];
  const minis = AS.filter(a => a !== lead);
  return shell({
    route: '', title: '', active: '',
    extraHead: `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'ProfessionalService', name: S.firm || S.brand, description: S.seoDescription, ...(S.siteUrl ? { url: site } : {}), ...(S.email ? { email: S.email } : {}), founder: { '@type': 'Person', name: S.brand, jobTitle: S.role, sameAs: [S.linkedin] }, areaServed: 'Worldwide' })}</script>`,
    body: `<section class="band hero"><div class="wrap herogrid"><div><p class="lbl">${E(S.role)}${H.heroWho ? ` · ${E(H.heroWho)}` : ''}</p><h1>${E(H.heroHeading)}</h1>${H.heroDiff ? `<p class="herodiff">${E(H.heroDiff)}</p>` : ''}<p class="lead">${E(H.heroSub)}</p><div class="ctas">${primary()}<a class="btn" href="${L('assessments/')}">${E(H.heroSecondary)}</a></div>${callBox()}${H.heroProof ? `<p class="proofline"><a href="${L('assessments/')}">${E(H.heroProof)}</a></p>` : ''}${H.heroSource ? `<p class="src"><a href="${L('evidence/')}">${E(H.heroSource)}</a></p>` : ''}</div>${photo()}</div></section>
<section class="band proofband"><div class="wrap">
${lead ? `<div class="lead-proof"><div><p class="lbl">Assessment · ${E(lead.sector)}</p><p class="hook">${E(lead.hook)}</p><p>${E(lead.result)}</p><a href="${L(`assessments/${lead.slug}/`)}">Read the assessment →</a></div><div class="big">${ba(lead.before, lead.after)}</div></div>` : ''}
${minis.length ? `<p class="lbl" style="margin-top:32px">More assessments</p><div class="minis">${minis.map(t => `<a class="mini" href="${L(`assessments/${t.slug}/`)}"><h3>${E(t.title)}</h3>${ba(t.before, t.after)}</a>`).join('')}</div>${minis.length > 1 ? '<p class="swipe">Swipe for more →</p>' : ''}<p style="margin:20px 0 0"><a href="${L('assessments/')}">All assessments →</a></p>` : ''}
</div></section>
<section class="band"><div class="wrap next">
<div><h3>What the call is for</h3><p>One problem or one vendor proposal, and a first view of where the risk sits.</p></div>
<div><h3>How long</h3><p>30 minutes. No charge.</p></div>
<div><h3>Who it suits</h3><p>Owners and executives who approve the spend, in businesses of roughly 10 to 200 people.</p></div>
<div>${primary()}</div></div></section>
${glance()}
${arg()}
${aiCheck()}
<section class="band alt"><div class="wrap"><p class="lbl">The problem</p><h2>${E(H.problemHeading)}</h2><p>${E(H.problemIntro)}</p>
<table class="dec"><thead><tr><th>The decision</th><th>The pain</th><th>What you get</th></tr></thead><tbody>${H.decisions.map(d => `<tr><td>${E(d.question)}</td><td>${E(d.pain)}</td><td>${E(d.answer)}</td></tr>`).join('')}</tbody></table>
<div class="stats">${H.stats.map(t => `<div><b><i>${E(t.figure)}</i></b><p>${E(t.label)}</p><small>${t.url ? `<a href="${E(t.url)}" target="_blank" rel="noopener">${E(t.source)}</a>` : E(t.source)}</small></div>`).join('')}</div></div></section>
<section class="band"><div class="wrap"><p class="lbl">Services</p><h2>Four ways to work together</h2>${svcRows(SV.filter(s => s.featured))}<p style="margin-top:28px">${primary()}</p></div></section>
<section class="band alt"><div class="wrap"><p class="lbl">Method</p><h2>Diagnose, specify, select, oversee</h2>${steps()}<div class="ctas" style="margin-top:28px;align-items:center">${primary()}<a href="${L('approach/')}">See a sample decision memo →</a></div></div></section>
<section class="band"><div class="wrap"><p class="lbl">Fit</p><h2>Who this is for</h2><div class="fit"><div><h3>A good fit</h3><ul>${H.fitFor.map(x => `<li>${E(x)}</li>`).join('')}</ul></div><div class="not"><h3>Not a fit</h3><ul>${H.fitNot.map(x => `<li>${E(x)}</li>`).join('')}</ul></div></div></div></section>
<section class="band alt"><div class="wrap prose"><p class="lbl">Founder</p><h2>${E(H.founderHeading)}</h2>${P(H.founderText)}<a href="${L('about/')}">More about how I work →</a></div></section>
${IN.length ? `<section class="band"><div class="wrap"><p class="lbl">Insights</p><h2>Recent thinking</h2><div class="rows">${IN.slice(0, 3).map(i => `<a href="${L(`insights/${i.slug}/`)}"><div><p class="lbl" style="margin-bottom:4px">${E(i.date)}</p><h3>${E(i.title)}</h3></div><p>${E(i.summary)}</p><span class="go">Read →</span></a>`).join('')}</div></div></section>` : ''}
<section class="band"><div class="wrap"><p class="lbl">Questions</p><h2>${E(FQ.heading)}</h2>${faq()}<p class="muted" style="margin-top:20px">${E(FQ.note)} <a href="${L('evidence/')}">Figures and sources →</a></p><p style="margin-top:20px">${primary()}</p></div></section>
${scene()}
${ctaBand()}`
  });
});

// ---------- Services ----------
page('services/', () => shell({ route: 'services/', title: 'Services', active: 'services/', desc: 'Technology & AI opportunity assessment, vendor selection, adoption pilot and oversight, and advisory retainer.',
  body: `<section class="band"><div class="wrap"><p class="lbl">Services</p><h1>Four ways to work together</h1><p class="muted">Most clients start with the assessment. Each step is a separate decision: you're never locked into the next one.</p>${svcRows(SV)}</div></section>${ctaBand()}` }));
for (const s of SV) page(`services/${s.slug}/`, () => shell({ route: `services/${s.slug}/`, title: s.name, desc: s.summary, active: 'services/',
  body: `<section class="band"><div class="wrap"><p class="lbl"><a href="${L('services/')}">Services</a> / ${E(s.timing)}</p><h1>${E(s.name)}</h1><div class="detail"><div><p class="lead">${E(s.summary)}</p><h2>The problem it solves</h2><p>${E(s.problem)}</p><h2>What you receive</h2><ul>${s.deliverables.map(d => `<li>${E(d)}</li>`).join('')}</ul><h2>How it runs</h2><ol>${s.process.map(d => `<li>${E(d)}</li>`).join('')}</ol></div>
<aside><dl><dt>Timing</dt><dd>${E(s.timing)}</dd><dt>Independence</dt><dd>${E(S.disclosure)} <a href="${L('disclosure/')}">Policy</a></dd></dl><p style="margin-top:24px"><a class="btn y" ${bookAttrs()}>Discuss this service</a></p></aside></div></div></section>` }));

// ---------- Assessments ----------
page('assessments/', () => shell({ route: 'assessments/', title: 'Assessments', active: 'assessments/', desc: 'Independent technology and digitisation assessments: the decision, the scope examined, the evidence and the limits.',
  body: `<section class="band"><div class="wrap"><p class="lbl">Assessments</p><h1>Independent checks before money is committed</h1><p class="lead muted">Consulting work: the decision on the table, what was examined, the evidence used, and the limits of the finding.</p>
${AS.map(a => `<article class="story"><div class="top"><div><p class="lbl">${E(a.sector)}${a.period ? ` · ${E(a.period)}` : ''}</p><h2><a href="${L(`assessments/${a.slug}/`)}" style="text-decoration:none">${E(a.title)}</a></h2><p class="hook">${E(a.hook)}</p></div><div class="big">${ba(a.before, a.after)}</div></div>
<div class="three"><div><h3>The decision on the table</h3><p>${E(a.question)}</p></div><div><h3>What was examined</h3><p>${E(a.scope.join('. '))}.</p></div><div><h3>The result</h3><p>${E(a.result)}</p><a href="${L(`assessments/${a.slug}/`)}">Read the assessment →</a></div></div></article>`).join('')}</div></section>${ctaBand()}` }));
for (const a of AS) page(`assessments/${a.slug}/`, () => shell({ route: `assessments/${a.slug}/`, title: a.title, desc: a.hook, active: 'assessments/',
  body: `<section class="band"><div class="wrap"><p class="lbl"><a href="${L('assessments/')}">Assessments</a> / ${E(a.sector)}</p><h1>${E(a.title)}</h1><div class="detail"><div>
<p class="hook" style="font-size:clamp(22px,2.4vw,30px)">${E(a.hook)}</p>${ba(a.before, a.after)}
<h2>The decision on the table</h2><p>${E(a.question)}</p><h2>Where it hurt</h2>${P(a.hurt)}<h2>What was examined</h2><ul class="ticks">${a.scope.map(x => `<li>${E(x)}</li>`).join('')}</ul>
<h2>Evidence used</h2><ul>${a.evidence.map(x => `<li>${E(x)}</li>`).join('')}</ul>${a.recommendation ? `<h2>What I recommended</h2>${P(a.recommendation)}` : ''}<h2>The result</h2>${P(a.result)}
${(a.context || []).length ? `<h2>Why this matters across the industry</h2><ul class="ctx">${a.context.map(c => `<li>${E(c.text)} <a href="${E(c.url)}" target="_blank" rel="noopener">${E(c.source)}</a></li>`).join('')}</ul><p class="muted"><a href="${L('evidence/')}">All figures and sources →</a></p>` : ''}</div>
<aside><dl><dt>Sector</dt><dd>${E(a.sector)}</dd><dt>Client</dt><dd>${E(a.clientStatus)}</dd><dt>Format</dt><dd>${E(a.format)}</dd>${a.period ? `<dt>Period</dt><dd>${E(a.period)}</dd>` : ''}<dt>Limits</dt><dd>${E(a.limitations)}</dd><dt>Confidentiality</dt><dd>${E(a.disclosure)}</dd></dl><div class="ctas" style="margin-top:24px"><a class="btn y" ${bookAttrs()}>Book a call</a><a class="btn" href="${L('services/opportunity-assessment/')}">About the assessment service</a></div></aside></div></div></section>${ctaBand()}` }));

// ---------- Client case studies (only once real client work exists) ----------
if (CS.length) {
  page('case-studies/', () => shell({ route: 'case-studies/', title: 'Case studies', active: 'case-studies/', body: `<section class="band"><div class="wrap"><p class="lbl">Case studies</p><h1>Client results</h1>${CS.map(c => `<article class="story"><div class="top"><div><p class="lbl">${E(c.sector)}</p><h2><a href="${L(`case-studies/${c.slug}/`)}" style="text-decoration:none">${E(c.title)}</a></h2><p class="hook">${E(c.hook)}</p></div><div class="big">${ba(c.before, c.after)}</div></div></article>`).join('')}</div></section>${ctaBand()}` }));
  for (const c of CS) page(`case-studies/${c.slug}/`, () => shell({ route: `case-studies/${c.slug}/`, title: c.title, desc: c.hook, active: 'case-studies/',
    body: `<section class="band"><div class="wrap"><p class="lbl"><a href="${L('case-studies/')}">Case studies</a> / ${E(c.sector)}</p><h1>${E(c.title)}</h1><div class="detail"><div>${ba(c.before, c.after)}<h2>Where it hurt</h2>${P(c.hurt)}<h2>What changed</h2>${P(c.changed)}<h2>The result</h2>${P(c.result)}</div><aside><dl><dt>Client</dt><dd>${E(c.clientStatus)}</dd><dt>Period</dt><dd>${E(c.period)}</dd><dt>Limits</dt><dd>${E(c.limitations)}</dd><dt>Confidentiality</dt><dd>${E(c.disclosure)}</dd></dl></aside></div></div></section>${ctaBand()}` }));
}

// ---------- Approach ----------
page('approach/', () => shell({ route: 'approach/', title: 'Approach', active: 'approach/', desc: 'Diagnose, specify, select, oversee. The client-side method, the bridge model and the security review every assessment includes.',
  body: `<section class="band"><div class="wrap"><p class="lbl">Approach</p><h1>On the owner's side of the table</h1><p class="lead">${E(H.problemIntro)}</p>${steps()}</div></section>
${arg()}
<section class="band alt"><div class="wrap annot"><div><p class="lbl">Sample deliverable</p><h2>Every assessment ends in a decision memo</h2><p>One page the owner can act on. It names the problem to solve first, checks fit with today's systems and staff, models the three-year cost, flags security gaps, and names who is accountable. Then it makes one recommendation.</p><ul class="ticks"><li>A clear decision, not a technical report</li><li>Every finding backed by evidence or a measurement</li><li>"Don't buy" and "keep what you have" are valid outcomes</li><li>Limits of the finding stated on the page</li></ul><p style="margin-top:24px">${primary()}</p></div>${memo}</div></section>
<section class="band"><div class="wrap detail"><div><p class="lbl">The bridge model</p><h2 style="margin-top:0">I diagnose and check. The firm you choose builds.</h2><p>The person who understands the floor rarely writes the software, and the person who writes the software rarely understands the floor. I sit between them: I work out what the business needs, write it down exactly, help you choose the firm, and check its work against what was agreed until your people are using it and the result is measured.</p>${S.partners ? `<h2>How partners are chosen</h2><p>${E(S.partners)}</p>` : ''}
<h2>What every assessment checks on security and data</h2><ul><li>What data the tool receives, where it is stored and for how long</li><li>Whether the vendor trains on your data, and how to switch that off</li><li>Who can access what, and how sign-in is protected</li><li>Where a person must review the output before it is acted on</li><li>How it connects to your current systems</li><li>How you get your data out if you leave</li><li>Vendor stability, support commitments and incident response</li></ul><p class="muted">This is a practical review, not a legal compliance opinion. Privacy and sector rules depend on your country and use.</p></div>
<aside><dl><dt>Independence</dt><dd>${E(S.disclosure)} <a href="${L('disclosure/')}">Full policy</a></dd><dt>Measurement</dt><dd>Every project measures where things stand before recommending change, and reports the result against it, with its limits.</dd></dl></aside></div></section>${ctaBand()}` }));

// ---------- About ----------
page('about/', () => shell({ route: 'about/', title: 'About', active: 'about/', desc: `${S.brand}, ${S.role}. Operations background, client-side scrutiny, delivery through vetted partners.`,
  body: `<section class="band"><div class="wrap founder">${photo()}<div><p class="lbl">About</p><h1>${E(S.brand)}</h1><p class="lead">${E(S.role)}</p>${P(String(H.founderText).split(/\n\s*\n/).slice(-1)[0])}</div></div></section>
${H.learnedHeading ? `<section class="band alt"><div class="wrap prose"><p class="lbl">Background</p><h2>${E(H.learnedHeading)}</h2>${P(H.learnedText)}<ul class="ticks">${H.learnedLines.map(x => `<li>${E(x)}</li>`).join('')}</ul></div></section>` : ''}
<section class="band"><div class="wrap"><p class="lbl">Capabilities</p><h2>Four things I bring to a technology decision</h2><div class="steps">
<div><h3>Operations insight</h3><p>Years on the floor in inventory, receiving, distribution and staffing. I see the bottleneck people have learned to live with.</p></div>
<div><h3>AI-assisted problem-solving</h3><p>I use AI tools to analyse, document and test ideas faster, so diagnosis moves faster.</p></div>
<div><h3>Client-side scrutiny</h3><p>Vendor claims checked against your reality: total cost, fit with current systems, security, and whether the purchase is justified at all.</p></div>
<div><h3>Delivery coordination</h3><p>I help you find qualified technical firms and check their work against what was agreed, through to handover. They are responsible for what they build.</p></div></div></div></section>
<section class="band alt"><div class="wrap"><p class="lbl">Boundaries</p><h2>What I don't claim</h2><p>I'm not a software engineer, and I don't sell, build, host or maintain software. Where engineering is needed, a technical firm you choose does it and is responsible for it. Every result on this site is reported with its limits.</p>${S.linkedinFollowers ? `<p class="muted">${E(S.linkedinFollowers)} people follow my work on <a href="${E(S.linkedin)}" target="_blank" rel="noopener">LinkedIn</a>.</p>` : ''}</div></section>${ctaBand()}` }));

// ---------- Contact ----------
page('contact/', () => shell({ route: 'contact/', title: 'Contact', active: 'contact/', desc: 'Book a free 30-minute call about one technology decision or vendor proposal.',
  body: `<section class="band"><div class="wrap"><p class="lbl">Contact</p><h1>Book a free 30-minute call</h1><p class="lead">${E(H.ctaText)}</p><div class="contact">
<div class="box">${BOOK ? `<h3>Message me on WhatsApp</h3><p>The fastest way to book the call. Tell me in one or two lines where your operation is losing time or money.</p><p><a class="btn y" ${bookAttrs()}>Open WhatsApp</a></p><p class="muted">${E(S.whatsappDisplay)}</p><h3 style="margin-top:28px">Or message me on LinkedIn</h3>` : '<h3>Message me on LinkedIn</h3>'}<p>Send one line on the decision you're facing: the problem, the size of the business, and your timeline.</p><p><a class="btn${BOOK ? '' : ' y'}" href="${E(S.linkedin)}" target="_blank" rel="noopener">Open LinkedIn</a></p>${S.email ? `<h3 style="margin-top:28px">Or email</h3><p><a href="mailto:${E(S.email)}?subject=${encodeURIComponent('Free 30-minute call')}"><strong>${E(S.email)}</strong></a></p>` : ''}${S.responseTime ? `<p class="muted">${E(S.responseTime)}</p>` : ''}${S.focus ? `<p class="muted">Focus: ${E(S.focus)}</p>` : ''}<p class="muted">${E(S.location)}</p></div>
<div class="box">${callBox()}<h3 style="margin-top:24px">What happens next</h3><ul class="ticks"><li>We agree a time for the 30-minute call</li><li>If there's a fit, you receive a written plan before any work starts</li><li>If there isn't, I'll say so</li></ul></div>
</div></div></section>` }));

// ---------- Disclosure & privacy ----------
page('disclosure/', () => shell({ route: 'disclosure/', title: 'Disclosure policy', desc: 'Client-side advice, vendor relationships and referral fees.',
  body: `<section class="band"><div class="wrap prose"><p class="lbl">Policy</p><h1>Disclosure policy</h1><p class="lead">${E(S.disclosure)}</p>
<h2>How it works in practice</h2><ul class="ticks">${(S.disclosurePoints || []).map(x => `<li>${E(x)}</li>`).join('')}</ul>
<h2>Who I work for</h2><p>The business owner. Not the vendor, not the developer. My job is to tell you the reality, so you can decide with the full picture.</p></div></section>${ctaBand()}` }));
page('privacy/', () => shell({ route: 'privacy/', title: 'Privacy', desc: 'What this website collects.',
  body: `<section class="band"><div class="wrap prose"><p class="lbl">Policy</p><h1>Privacy</h1><p>This website does not use cookies, analytics or tracking, and it has no forms that store your information. Contact happens through LinkedIn or your own email app.</p><p>Fonts load from Google Fonts, which receives your browser's IP address to deliver them. The site's hosting provider may keep standard server logs.</p><p>Anything you share in a conversation or project is kept confidential. Case material is published only anonymised and with permission.</p></div></section>` }));

// ---------- Evidence ----------
page('evidence/', () => shell({ route: 'evidence/', title: 'Evidence and sources', desc: 'The figures behind the answers on this site, with source, year and limits.',
  body: `<section class="band"><div class="wrap"><p class="lbl">Evidence</p><h1>Evidence and sources</h1><p class="lead">${E(EV.intro)}</p>
${EV.groups.map(g => `<h2 style="margin-top:48px">${E(g.title)}</h2><div class="scroll"><table class="ev"><thead><tr><th>Finding</th><th>Figure</th><th>Source</th><th>Limits</th></tr></thead><tbody>${g.items.map(i => `<tr><td>${E(i.claim)}</td><td><strong>${E(i.figure)}</strong></td><td><a href="${E(i.url)}" target="_blank" rel="noopener">${E(i.source)}</a>${i.year ? `, ${E(i.year)}` : ''}</td><td class="muted">${E(i.note)}</td></tr>`).join('')}</tbody></table></div>`).join('')}
</div></section>${ctaBand()}` }));

// ---------- Insights ----------
if (IN.length) {
  page('insights/', () => shell({ route: 'insights/', title: 'Insights', active: 'insights/', body: `<section class="band"><div class="wrap"><p class="lbl">Insights</p><h1>Insights</h1><div class="rows">${IN.map(i => `<a href="${L(`insights/${i.slug}/`)}"><div><p class="lbl" style="margin-bottom:4px">${E(i.date)}</p><h3>${E(i.title)}</h3></div><p>${E(i.summary)}</p><span class="go">Read →</span></a>`).join('')}</div></div></section>` }));
  for (const i of IN) page(`insights/${i.slug}/`, () => shell({ route: `insights/${i.slug}/`, title: i.title, desc: i.summary, active: 'insights/', body: `<section class="band"><div class="wrap prose"><p class="lbl"><a href="${L('insights/')}">Insights</a> / ${E(i.date)}</p><h1>${E(i.title)}</h1><p class="lead muted">${E(i.summary)}</p>${P(i.body)}</div></section>${ctaBand()}` }));
}

// ---------- Write ----------
fs.rmSync(OUT, { recursive: true, force: true });
for (const [route, fn] of pages) {
  R = '../'.repeat(route.split('/').filter(Boolean).length);
  const file = path.join(OUT, route, 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, fn());
}
fs.cpSync('assets', path.join(OUT, 'assets'), { recursive: true });
R = S.siteUrl ? site : '/';
fs.writeFileSync(path.join(OUT, '404.html'), shell({ route: '404.html', title: 'Page not found', body: `<section class="band"><div class="wrap"><h1>Page not found</h1><p><a href="${S.siteUrl ? site : '/'}">Go to the home page</a></p></div></section>` }).replace(/href="\/\//g, 'href="/'));
if (S.siteUrl) {
  fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(([r]) => `<url><loc>${site}${r}</loc></url>`).join('\n')}\n</urlset>\n`);
  fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${site}sitemap.xml\n`);
}
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
console.log(`Built ${pages.length} pages${PREVIEW ? ' (preview links)' : ''}.`);
