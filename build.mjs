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
const ba = (b, a) => `<div class="ba"><div><small>Before</small><strong>${E(b)}</strong></div><div><small>After</small><strong>${E(a)}</strong></div></div>`;
const primary = (cls = 'btn y') => `<a class="${cls}" href="${L('contact/')}">${E(H.heroPrimary)}</a>`;
const ctaBand = () => `<section class="band cta"><div class="wrap"><div><h2>${E(H.ctaHeading)}</h2><p>${E(H.ctaText)}</p></div><a class="btn d" href="${L('contact/')}">${E(H.heroPrimary)}</a></div></section>`;
const photo = () => S.photo ? `<div class="photo"><img src="${L(S.photo)}" alt="Portrait of ${E(S.brand)}" width="800" height="1000" loading="lazy"></div>` : '';
const svcRows = list => `<div class="rows">${list.map(s => `<a href="${L(`services/${s.slug}/`)}"><div><p class="lbl" style="margin-bottom:4px">${E(s.timing)}</p><h3>${E(s.name)}</h3></div><p>${E(s.summary)}</p><span class="go">Details →</span></a>`).join('')}</div>`;
const steps = () => `<div class="steps">${H.method.map(m => `<div><h3>${E(m.step)}</h3><p>${E(m.text)}</p></div>`).join('')}</div>`;
const faq = () => FAQ.map(f => `<details><summary>${E(f.q)}</summary><p>${E(f.a)}</p></details>`).join('');
const trNote = `<p class="note">Results from 5+ years in operations, including 3+ years inside one of the largest retail operations in Pakistan. Company names, people and data stay confidential.</p>`;
const xp = () => (H.experience || []).length ? `<div class="xp">${H.experience.map(x => `<div><b>${E(x.figure)}</b><span>${E(x.label)}</span></div>`).join('')}</div>` : '';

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
<p class="rec">Recommendation: close the security gap, then pilot on one workflow for 6–8 weeks and measure against the baseline before scaling.</p>
<p class="fn">Sample for illustration. Not a client record.</p></div>`;

const navItems = () => [
  ['services/', 'Services'], ['approach/', 'Approach'], ['assessments/', 'Assessments'], ['track-record/', 'Track record'],
  ...(CS.length ? [['case-studies/', 'Case studies']] : []), ['about/', 'About'], ...(IN.length ? [['insights/', 'Insights']] : [])];

function shell({ route, title, desc, body, active, extraHead = '', script = '' }) {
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
<a class="btn y hbtn" href="${L('contact/')}">Book a call</a>
<button type="button" class="menu-btn" id="menu-btn" aria-expanded="false" aria-controls="site-nav" aria-label="Menu"><span></span><span></span><span></span></button>
</div></header>
<div id="backdrop" hidden></div>
<main>
${body}
</main>
<footer><div class="wrap">
<div><a class="mark" href="${L('')}">${E(S.brand)}<b style="color:var(--y)">.</b></a><p style="margin-top:12px">${E(S.role)}</p><p>${E(S.disclosure)}</p></div>
<div><h4>Pages</h4><ul>${navItems().map(([p, n]) => `<li><a href="${L(p)}">${n}</a></li>`).join('')}<li><a href="${L('contact/')}">Contact</a></li></ul></div>
<div><h4>Contact</h4><ul><li><a href="${E(S.linkedin)}" target="_blank" rel="noopener">LinkedIn</a></li>${S.email ? `<li><a href="mailto:${E(S.email)}">${E(S.email)}</a></li>` : ''}<li>${E(S.location)}</li><li><a href="${L('evidence/')}">Evidence and sources</a></li><li><a href="${L('disclosure/')}">Disclosure policy</a></li><li><a href="${L('privacy/')}">Privacy</a></li></ul></div>
<p class="base">© ${new Date().getFullYear()} ${E(S.brand)}. Results are anonymised; company names, people and data are kept confidential.</p>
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
  const minis = TR.filter(t => t.featured).slice(0, 3);
  return shell({
    route: '', title: '', active: '',
    extraHead: `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'ProfessionalService', name: S.brand, description: S.seoDescription, ...(S.siteUrl ? { url: site } : {}), ...(S.email ? { email: S.email } : {}), founder: { '@type': 'Person', name: S.brand, jobTitle: S.role, sameAs: [S.linkedin] }, areaServed: 'Worldwide' })}</script>`,
    body: `<section class="band hero"><div class="wrap herogrid"><div><p class="lbl">${E(S.role)}</p><h1>${E(H.heroHeading)}</h1><p class="lead">${E(H.heroSub)}</p><div class="ctas">${primary()}<a class="btn" href="${L('track-record/')}">${E(H.heroSecondary)}</a></div></div>${photo()}</div><div class="wrap">${xp()}</div></section>
<section class="band proofband"><div class="wrap">
${lead ? `<div class="lead-proof"><div><p class="lbl">Assessment · ${E(lead.sector)}</p><p class="hook">${E(lead.hook)}</p><p>${E(lead.result)}</p><a href="${L(`assessments/${lead.slug}/`)}">Read the assessment →</a></div><div class="big">${ba(lead.before, lead.after)}</div></div>` : ''}
${minis.length ? `<p class="lbl" style="margin-top:32px">Track record · 5+ years in operations</p><div class="minis">${minis.map(t => `<a class="mini" href="${L(`track-record/${t.slug}/`)}"><h3>${E(t.title)}</h3>${ba(t.before, t.after)}</a>`).join('')}</div><p class="swipe">Swipe for more →</p><p style="margin:20px 0 0"><a href="${L('track-record/')}">See the full track record →</a></p>` : ''}
</div></section>
<section class="band"><div class="wrap next">
<div><h3>What the call is for</h3><p>One problem or one vendor proposal, and a first view of where the risk sits.</p></div>
<div><h3>How long</h3><p>30 minutes. No charge.</p></div>
<div><h3>Who it suits</h3><p>Owners and executives who approve the spend, in businesses of roughly 10 to 200 people.</p></div>
<div>${primary()}</div></div></section>
<section class="band alt"><div class="wrap"><p class="lbl">The problem</p><h2>${E(H.problemHeading)}</h2><p>${E(H.problemIntro)}</p>
<table class="dec"><thead><tr><th>The decision</th><th>The pain</th><th>What you get</th></tr></thead><tbody>${H.decisions.map(d => `<tr><td>${E(d.question)}</td><td>${E(d.pain)}</td><td>${E(d.answer)}</td></tr>`).join('')}</tbody></table>
<div class="stats">${H.stats.map(t => `<div><b><i>${E(t.figure)}</i></b><p>${E(t.label)}</p><small>${t.url ? `<a href="${E(t.url)}" target="_blank" rel="noopener">${E(t.source)}</a>` : E(t.source)}</small></div>`).join('')}</div></div></section>
<section class="band"><div class="wrap"><p class="lbl">Services</p><h2>Four ways to work together</h2>${svcRows(SV.filter(s => s.featured))}<p style="margin-top:28px">${primary()}</p></div></section>
<section class="band alt"><div class="wrap"><p class="lbl">Method</p><h2>Diagnose, specify, select, oversee</h2>${steps()}<div class="ctas" style="margin-top:28px;align-items:center">${primary()}<a href="${L('approach/')}">See a sample decision memo →</a></div></div></section>
<section class="band"><div class="wrap"><p class="lbl">Fit</p><h2>Who this is for</h2><div class="fit"><div><h3>A good fit</h3><ul>${H.fitFor.map(x => `<li>${E(x)}</li>`).join('')}</ul></div><div class="not"><h3>Not a fit</h3><ul>${H.fitNot.map(x => `<li>${E(x)}</li>`).join('')}</ul></div></div></div></section>
<section class="band alt"><div class="wrap prose"><p class="lbl">Founder</p><h2>${E(H.founderHeading)}</h2>${P(H.founderText)}<a href="${L('about/')}">More about how I work →</a></div></section>
${IN.length ? `<section class="band"><div class="wrap"><p class="lbl">Insights</p><h2>Recent thinking</h2><div class="rows">${IN.slice(0, 3).map(i => `<a href="${L(`insights/${i.slug}/`)}"><div><p class="lbl" style="margin-bottom:4px">${E(i.date)}</p><h3>${E(i.title)}</h3></div><p>${E(i.summary)}</p><span class="go">Read →</span></a>`).join('')}</div></div></section>` : ''}
<section class="band"><div class="wrap"><p class="lbl">Questions</p><h2>${E(FQ.heading)}</h2>${faq()}<p class="muted" style="margin-top:20px">${E(FQ.note)} <a href="${L('evidence/')}">Figures and sources →</a></p><p style="margin-top:20px">${primary()}</p></div></section>
${ctaBand()}`
  });
});

// ---------- Services ----------
page('services/', () => shell({ route: 'services/', title: 'Services', active: 'services/', desc: 'Technology & AI opportunity assessment, vendor selection, adoption pilot and oversight, and advisory retainer.',
  body: `<section class="band"><div class="wrap"><p class="lbl">Services</p><h1>Four ways to work together</h1><p class="muted">Most clients start with the assessment. Each step is a separate decision: you're never locked into the next one.</p>${svcRows(SV)}</div></section>${ctaBand()}` }));
for (const s of SV) page(`services/${s.slug}/`, () => shell({ route: `services/${s.slug}/`, title: s.name, desc: s.summary, active: 'services/',
  body: `<section class="band"><div class="wrap"><p class="lbl"><a href="${L('services/')}">Services</a> / ${E(s.timing)}</p><h1>${E(s.name)}</h1><div class="detail"><div><p class="lead">${E(s.summary)}</p><h2>The problem it solves</h2><p>${E(s.problem)}</p><h2>What you receive</h2><ul>${s.deliverables.map(d => `<li>${E(d)}</li>`).join('')}</ul><h2>How it runs</h2><ol>${s.process.map(d => `<li>${E(d)}</li>`).join('')}</ol></div>
<aside><dl><dt>Timing</dt><dd>${E(s.timing)}</dd><dt>Fees</dt><dd>${E(s.pricingNote)}</dd><dt>Independence</dt><dd>${E(S.disclosure)} <a href="${L('disclosure/')}">Policy</a></dd></dl><p style="margin-top:24px"><a class="btn y" href="${L('contact/')}">Discuss this service</a></p></aside></div></div></section>` }));

// ---------- Assessments ----------
page('assessments/', () => shell({ route: 'assessments/', title: 'Assessments', active: 'assessments/', desc: 'Independent technology and digitisation assessments: the decision, the scope examined, the evidence and the limits.',
  body: `<section class="band"><div class="wrap"><p class="lbl">Assessments</p><h1>Independent checks before money is committed</h1><p class="lead muted">Consulting work: the decision on the table, what was examined, the evidence used, and the limits of the finding.</p>
${AS.map(a => `<article class="story"><div class="top"><div><p class="lbl">${E(a.sector)} · ${E(a.period)}</p><h2><a href="${L(`assessments/${a.slug}/`)}" style="text-decoration:none">${E(a.title)}</a></h2><p class="hook">${E(a.hook)}</p></div><div class="big">${ba(a.before, a.after)}</div></div>
<div class="three"><div><h3>The decision on the table</h3><p>${E(a.question)}</p></div><div><h3>What was examined</h3><p>${E(a.scope.join('. '))}.</p></div><div><h3>The result</h3><p>${E(a.result)}</p><a href="${L(`assessments/${a.slug}/`)}">Read the assessment →</a></div></div></article>`).join('')}</div></section>${ctaBand()}` }));
for (const a of AS) page(`assessments/${a.slug}/`, () => shell({ route: `assessments/${a.slug}/`, title: a.title, desc: a.hook, active: 'assessments/',
  body: `<section class="band"><div class="wrap"><p class="lbl"><a href="${L('assessments/')}">Assessments</a> / ${E(a.sector)}</p><h1>${E(a.title)}</h1><div class="detail"><div>
<p class="hook" style="font-size:clamp(22px,2.4vw,30px)">${E(a.hook)}</p>${ba(a.before, a.after)}
<h2>The decision on the table</h2><p>${E(a.question)}</p><h2>Where it hurt</h2>${P(a.hurt)}<h2>What was examined</h2><ul class="ticks">${a.scope.map(x => `<li>${E(x)}</li>`).join('')}</ul>
<h2>Evidence used</h2><ul>${a.evidence.map(x => `<li>${E(x)}</li>`).join('')}</ul><h2>The result</h2>${P(a.result)}</div>
<aside><dl><dt>Sector</dt><dd>${E(a.sector)}</dd><dt>Client</dt><dd>${E(a.clientStatus)}</dd><dt>Format</dt><dd>${E(a.format)}</dd><dt>Period</dt><dd>${E(a.period)}</dd><dt>Limits</dt><dd>${E(a.limitations)}</dd><dt>Confidentiality</dt><dd>${E(a.disclosure)}</dd></dl><div class="ctas" style="margin-top:24px"><a class="btn y" href="${L('contact/')}">Book a call</a><a class="btn" href="${L('services/opportunity-assessment/')}">About the assessment service</a></div></aside></div></div></section>${ctaBand()}` }));

// ---------- Track record ----------
const sectors = [...new Set(TR.map(t => t.sector))];
page('track-record/', () => shell({ route: 'track-record/', title: 'Track record', active: 'track-record/', desc: 'Operational results from the floor: where it hurt, what changed, the result, and the limits.',
  body: `<section class="band"><div class="wrap"><p class="lbl">Track record</p><h1>What I found and fixed on the floor</h1>${trNote}
${sectors.length > 1 ? `<div class="filters" role="group" aria-label="Filter by sector"><button type="button" data-f="" aria-pressed="true">All</button>${sectors.map(s => `<button type="button" data-f="${E(s)}" aria-pressed="false">${E(s)}</button>`).join('')}</div>` : ''}
${TR.map(t => `<article class="story" data-s="${E(t.sector)}"><div class="top"><div><p class="lbl">${E(t.sector)}</p><h2><a href="${L(`track-record/${t.slug}/`)}" style="text-decoration:none">${E(t.title)}</a></h2><p class="hook">${E(t.hook)}</p></div><div class="big">${ba(t.before, t.after)}</div></div>
<div class="three"><div><h3>Where it hurt</h3><p>${E(t.hurt)}</p></div><div><h3>What changed</h3><p>${E(t.changed)}</p></div><div><h3>The result</h3><p>${E(t.result)}</p><a href="${L(`track-record/${t.slug}/`)}">Full record →</a></div></div></article>`).join('')}</div></section>${ctaBand()}`,
  script: sectors.length > 1 ? `<script>{const b=[...document.querySelectorAll('[data-f]')];b.forEach(x=>x.addEventListener('click',()=>{b.forEach(y=>y.setAttribute('aria-pressed',y===x));for(const s of document.querySelectorAll('.story'))s.hidden=!!x.dataset.f&&s.dataset.s!==x.dataset.f}))}</script>` : '' }));
for (const t of TR) page(`track-record/${t.slug}/`, () => shell({ route: `track-record/${t.slug}/`, title: t.title, desc: t.hook, active: 'track-record/',
  body: `<section class="band"><div class="wrap"><p class="lbl"><a href="${L('track-record/')}">Track record</a> / ${E(t.sector)}</p><h1>${E(t.title)}</h1><div class="detail"><div>
${ba(t.before, t.after)}<h2>Where it hurt</h2>${P(t.hurt)}<h2>What changed</h2>${P(t.changed)}<h2>The result</h2>${P(t.result)}</div>
<aside><dl><dt>Sector</dt><dd>${E(t.sector)}</dd><dt>Context</dt><dd>${E(t.clientStatus)}</dd><dt>Period</dt><dd>${E(t.period)}</dd><dt>Limits</dt><dd>${E(t.limitations)}</dd><dt>Confidentiality</dt><dd>${E(t.disclosure)}</dd></dl><p style="margin-top:24px"><a class="btn y" href="${L('contact/')}">Book a call about a problem like this</a></p></aside></div></div></section>${ctaBand()}` }));

// ---------- Client case studies (only once real client work exists) ----------
if (CS.length) {
  page('case-studies/', () => shell({ route: 'case-studies/', title: 'Case studies', active: 'case-studies/', body: `<section class="band"><div class="wrap"><p class="lbl">Case studies</p><h1>Client results</h1>${CS.map(c => `<article class="story"><div class="top"><div><p class="lbl">${E(c.sector)}</p><h2><a href="${L(`case-studies/${c.slug}/`)}" style="text-decoration:none">${E(c.title)}</a></h2><p class="hook">${E(c.hook)}</p></div><div class="big">${ba(c.before, c.after)}</div></div></article>`).join('')}</div></section>${ctaBand()}` }));
  for (const c of CS) page(`case-studies/${c.slug}/`, () => shell({ route: `case-studies/${c.slug}/`, title: c.title, desc: c.hook, active: 'case-studies/',
    body: `<section class="band"><div class="wrap"><p class="lbl"><a href="${L('case-studies/')}">Case studies</a> / ${E(c.sector)}</p><h1>${E(c.title)}</h1><div class="detail"><div>${ba(c.before, c.after)}<h2>Where it hurt</h2>${P(c.hurt)}<h2>What changed</h2>${P(c.changed)}<h2>The result</h2>${P(c.result)}</div><aside><dl><dt>Client</dt><dd>${E(c.clientStatus)}</dd><dt>Period</dt><dd>${E(c.period)}</dd><dt>Limits</dt><dd>${E(c.limitations)}</dd><dt>Confidentiality</dt><dd>${E(c.disclosure)}</dd></dl></aside></div></div></section>${ctaBand()}` }));
}

// ---------- Approach ----------
page('approach/', () => shell({ route: 'approach/', title: 'Approach', active: 'approach/', desc: 'Diagnose, specify, select, oversee. The client-side method, the bridge model and the security review every assessment includes.',
  body: `<section class="band"><div class="wrap"><p class="lbl">Approach</p><h1>On the owner's side of the table</h1><p class="lead">${E(H.problemIntro)}</p>${steps()}</div></section>
<section class="band alt"><div class="wrap annot"><div><p class="lbl">Sample deliverable</p><h2>Every assessment ends in a decision memo</h2><p>One page the owner can act on. It names the problem to solve first, checks fit with today's systems and staff, models the three-year cost, flags security gaps, and names who is accountable. Then it makes one recommendation.</p><ul class="ticks"><li>A plain-language decision, not a technical report</li><li>Every finding tied to evidence or a measured baseline</li><li>"Don't buy" and "keep what you have" are valid outcomes</li><li>Limits of the finding stated on the page</li></ul><p style="margin-top:24px">${primary()}</p></div>${memo}</div></section>
<section class="band"><div class="wrap detail"><div><p class="lbl">The bridge model</p><h2 style="margin-top:0">I diagnose and oversee. Vetted partners build.</h2><p>The person who understands the floor rarely writes the software, and the person who writes the software rarely understands the floor. I sit between them: I work out what the business needs, write it down in plain terms, choose the partner with you, and hold them to it until your people are using it and the result is measured.</p>
<h2>What every assessment checks on security and data</h2><ul><li>What data the tool receives, where it is stored and for how long</li><li>Whether the vendor trains on your data, and how to switch that off</li><li>Who can access what, and how sign-in is protected</li><li>Where a person must review the output before it is acted on</li><li>How it connects to your current systems</li><li>How you get your data out if you leave</li><li>Vendor stability, support commitments and incident response</li></ul><p class="muted">This is a practical review, not a legal compliance opinion. Privacy and sector rules depend on your country and use.</p></div>
<aside><dl><dt>Independence</dt><dd>${E(S.disclosure)} <a href="${L('disclosure/')}">Full policy</a></dd><dt>Measurement</dt><dd>Every engagement sets a baseline before recommending change, and reports the result against it, with its limits.</dd></dl></aside></div></section>${ctaBand()}` }));

// ---------- About ----------
page('about/', () => shell({ route: 'about/', title: 'About', active: 'about/', desc: `${S.brand}, ${S.role}. Operations background, client-side scrutiny, delivery through vetted partners.`,
  body: `<section class="band"><div class="wrap founder">${photo()}<div><p class="lbl">About</p><h1>${E(S.brand)}</h1><p class="lead">${E(S.role)}</p>${P(H.founderText)}</div></div><div class="wrap">${xp()}</div></section>
<section class="band alt"><div class="wrap"><p class="lbl">Capabilities</p><h2>Four things I bring to a technology decision</h2><div class="steps">
<div><h3>Operations insight</h3><p>Years on the floor in inventory, receiving, distribution and staffing. I see the bottleneck people have learned to live with.</p></div>
<div><h3>AI-assisted problem-solving</h3><p>I use AI tools to analyse, document and test ideas faster, so diagnosis takes weeks, not months.</p></div>
<div><h3>Client-side scrutiny</h3><p>Vendor claims checked against your reality: total cost, fit with current systems, security, and whether the purchase is justified at all.</p></div>
<div><h3>Delivery coordination</h3><p>I bring in qualified technical partners and hold them to scope, acceptance criteria and handover.</p></div></div></div></section>
<section class="band"><div class="wrap"><p class="lbl">Boundaries</p><h2>What I don't claim</h2><p>I'm not a software engineer and I don't sell software. Where engineering is needed, a technical partner does it, and you'll know who. Every result on this site is reported with its limits.</p>${S.linkedinFollowers ? `<p class="muted">${E(S.linkedinFollowers)} people follow my work on <a href="${E(S.linkedin)}" target="_blank" rel="noopener">LinkedIn</a>.</p>` : ''}</div></section>${ctaBand()}` }));

// ---------- Contact ----------
page('contact/', () => shell({ route: 'contact/', title: 'Contact', active: 'contact/', desc: 'Book a free 30-minute discovery call about one technology decision or vendor proposal.',
  body: `<section class="band"><div class="wrap"><p class="lbl">Contact</p><h1>Book a 30-minute discovery call</h1><p class="lead">${E(H.ctaText)}</p><div class="contact">
<div class="box"><h3>Message me on LinkedIn</h3><p>Send one line on the decision you're facing: the problem, the size of the business, and your timeline.</p><p><a class="btn y" href="${E(S.linkedin)}" target="_blank" rel="noopener">Open LinkedIn</a></p>${S.email ? `<h3 style="margin-top:28px">Or email</h3><p><a href="mailto:${E(S.email)}?subject=${encodeURIComponent('Discovery call')}"><strong>${E(S.email)}</strong></a></p>` : ''}${S.responseTime ? `<p class="muted">${E(S.responseTime)}</p>` : ''}<p class="muted">${E(S.location)}</p></div>
<div class="box"><h3>What happens next</h3><ul class="ticks"><li>We agree a time for the 30-minute call</li><li>On the call: one problem or proposal, and where the risk sits</li><li>If there's a fit, you receive a written scope and fixed fee before any work starts</li><li>If there isn't, I'll say so</li></ul><p class="muted" style="margin-top:16px">The call is free. A custom roadmap, vendor shortlist or security review is paid work.</p></div>
</div></div></section>` }));

// ---------- Disclosure & privacy ----------
page('disclosure/', () => shell({ route: 'disclosure/', title: 'Disclosure policy', desc: 'Client-side advice, vendor relationships and referral fees.',
  body: `<section class="band"><div class="wrap prose"><p class="lbl">Policy</p><h1>Disclosure policy</h1><p class="lead">${E(S.disclosure)}</p>
<h2>How it works in practice</h2><ul><li>This policy is given to every client before an engagement starts.</li><li>Any recommendation memo names each vendor or partner relationship, and any fee or benefit, specifically.</li><li>No referral fee is accepted without the client's informed written agreement first.</li><li>No commission that grows with the size of your purchase, unless it is disclosed and you approve it in writing.</li><li>You authorise the vendor you select, and you're shown the alternatives that were considered.</li><li>Where impartial advice isn't possible, I say so in writing and step back from that decision.</li></ul>
<h2>Who I work for</h2><p>I act for the client. I'm not an agent of any vendor. Fees are paid by the client.</p></div></section>${ctaBand()}` }));
page('privacy/', () => shell({ route: 'privacy/', title: 'Privacy', desc: 'What this website collects.',
  body: `<section class="band"><div class="wrap prose"><p class="lbl">Policy</p><h1>Privacy</h1><p>This website does not use cookies, analytics or tracking, and it has no forms that store your information. Contact happens through LinkedIn or your own email app.</p><p>Fonts load from Google Fonts, which receives your browser's IP address to deliver them. The site's hosting provider may keep standard server logs.</p><p>Anything you share in a conversation or engagement is kept confidential. Case material is published only anonymised and with permission.</p></div></section>` }));

// ---------- Evidence ----------
page('evidence/', () => shell({ route: 'evidence/', title: 'Evidence and sources', desc: 'The figures behind the answers on this site, with source, year and limits.',
  body: `<section class="band"><div class="wrap"><p class="lbl">Evidence</p><h1>Evidence and sources</h1><p class="lead">${E(EV.intro)}</p>
${EV.groups.map(g => `<h2 style="margin-top:48px">${E(g.title)}</h2><div class="scroll"><table class="ev"><thead><tr><th>Finding</th><th>Figure</th><th>Source</th><th>Limits</th></tr></thead><tbody>${g.items.map(i => `<tr><td>${E(i.claim)}</td><td><strong>${E(i.figure)}</strong></td><td><a href="${E(i.url)}" target="_blank" rel="noopener">${E(i.source)}</a>, ${E(i.year)}</td><td class="muted">${E(i.note)}</td></tr>`).join('')}</tbody></table></div>`).join('')}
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
