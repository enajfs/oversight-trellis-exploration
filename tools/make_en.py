"""Usage: python3 tools/make_en.py  (needs: pip install beautifulsoup4)

Builds en/index.html from the Danish index.html by translating every text node and attribute,
and adds the DA/EN language switch + hreflang links to both pages."""
from bs4 import BeautifulSoup, NavigableString, Comment
import re

import os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # project root
BASE = 'https://enajfs.github.io/oversight-trellis-exploration/'

T = {
 "Spring til indhold": "Skip to content",
 "Udforskning: Oversight Management bygget med Trellis' arbejdsgang.": "Exploration: Oversight Management built with the Trellis workflow.",
 "Se den nuværende side": "See the current site (Danish)",
 "Ledelsesfilosofien": "The philosophy",
 "Principperne": "The principles",
 "Oversight i praksis": "Oversight in practice",
 "Book en samtale": "Book a conversation",
 "En ny tilgang til ledelse": "A new approach to leadership",
 "Bevar kontrollen.": "Keep control.",
 "Få din tid tilbage.": "Get your time back.",
 "God ledelse handler ikke om at være involveret i alt. Det handler om at sikre, at det nødvendige bliver gjort, også når du ikke selv er involveret.":
   "Good leadership isn't about being involved in everything. It's about making sure that what needs doing gets done, even when you're not involved yourself.",
 "Forstå Oversight Management": "Understand Oversight Management",
 "Under kontrol": "Under control",
 "Kræver opmærksomhed": "Needs attention",
 "Centraliseret kontrol.": "Centralised control.",
 "Decentraliseret ansvar.": "Decentralised responsibility.",
 "Problemet": "The problem",
 "Hvor meget af din arbejdsdag bruger du på at sikre, at andre gør deres arbejde?": "How much of your working day do you spend making sure others do their work?",
 "Du følger op. Du minder folk om deadlines. Du kontrollerer aftaler og undersøger, om opgaverne er løst, og om vigtig information er nået frem.":
   "You follow up. You remind people about deadlines. You check agreements and find out whether tasks are done and whether important information has got through.",
 "Ikke fordi det nødvendigvis er dit arbejde, men fordi det i sidste ende er dit ansvar, at tingene fungerer.":
   "Not because it's necessarily your job, but because in the end it's your responsibility that things work.",
 "Den konstant involverede leder: Alle linjer fører til lederen, og alt kræver opmærksomhed.": "The constantly involved leader: every line leads to the leader, and everything needs attention.",
 "Den konstant involverede leder": "The constantly involved leader",
 "Alt kræver lederens opmærksomhed.": "Everything needs the leader's attention.",
 "Oversight Management: Ansvarshaverne arbejder selvstændigt, og kun én afvigelse kræver lederens opmærksomhed.": "Oversight Management: the owners work independently, and only one deviation needs the leader's attention.",
 "Kun afvigelser kræver opmærksomhed.": "Only deviations need attention.",
 "Hvad nu, hvis du kunne bevare kontrollen uden at være involveret i hver eneste detalje?": "What if you could keep control without being involved in every single detail?",
 "Filosofien": "The philosophy",
 "Oversight Management er en tilgang til ledelse, hvor kontrollen bevares centralt, mens ansvaret for den daglige varetagelse af opgaverne placeres hos de rette personer i organisationen.":
   "Oversight Management is an approach to leadership in which control stays central, while responsibility for the day-to-day handling of tasks sits with the right people in the organisation.",
 "Det handler ikke om at fralægge sig ledelsesansvaret. Det handler om at skabe en organisation, hvor du kan leve op til ansvaret uden at være konstant involveret.":
   "It isn't about giving up your responsibility as a leader. It's about building an organisation where you can live up to that responsibility without being constantly involved.",
 "Du skal ikke lede efter problemerne. Problemerne skal finde vej til dig.": "You shouldn't have to look for the problems. The problems should find their way to you.",
 "Centraliseret kontrol": "Centralised control",
 "Overblik · Afvigelser · Beslutninger": "Overview · Deviations · Decisions",
 "1 afvigelse · IT": "1 deviation · IT",
 "Økonomi": "Finance",
 "Salg": "Sales",
 "Drift": "Operations",
 "Decentraliseret ansvar": "Decentralised responsibility",
 "Ejerskab · Handling · Bekræftelse": "Ownership · Action · Confirmation",
 "Mindre involvering. Ikke mindre kontrol.": "Less involvement. Not less control.",
 "Fire principper gør filosofien konkret.": "Four principles make the philosophy concrete.",
 "Tydeligt ejerskab": "Clear ownership",
 "Ethvert ansvarsområde skal have en tydelig ejer. Ansvar må ikke eksistere implicit eller afhænge af, hvem der tilfældigvis husker det.":
   "Every area of responsibility must have a clear owner. Responsibility must not exist implicitly or depend on whoever happens to remember it.",
 "Synlig status": "Visible status",
 "Lederen skal kunne se, om et ansvarsområde er under kontrol, uden først at skulle kontakte den ansvarlige.":
   "The leader must be able to see whether an area of responsibility is under control without first having to contact the person responsible.",
 "Afvigelsesbaseret opfølgning": "Deviation-based follow-up",
 "Ledelsens opmærksomhed skal rettes mod de områder, der kræver handling, og ikke mod alt det, der allerede fungerer.":
   "Leadership attention should go to the areas that need action, not to everything that already works.",
 "Organisatorisk kontinuitet": "Organisational continuity",
 "Viden om ansvar, forpligtelser og relationer skal forblive i organisationen, også når medarbejdere skifter stilling eller forlader virksomheden.":
   "Knowledge about responsibilities, obligations and relationships must stay in the organisation, even when employees change roles or leave the company.",
 "Fra personlig opfølgning til organisatorisk kontrol": "From personal follow-up to organisational control",
 "Forestil dig en virksomhed med 50 medarbejdere og 30 softwareabonnementer.": "Imagine a company with 50 employees and 30 software subscriptions.",
 "Hvert abonnement har en pris, en fornyelsesdato og en person, der er bedst til at vurdere, om det fortsat er nødvendigt.":
   "Each subscription has a price, a renewal date and a person who is best placed to judge whether it is still needed.",
 "Når et abonnement nærmer sig fornyelse, er det ejeren, der tager stilling. Lederen bevarer overblikket over økonomi, status og beslutninger, men involveres kun, når noget kræver ledelsesmæssig stillingtagen, eller når ansvaret ikke bliver varetaget.":
   "When a subscription comes up for renewal, the owner makes the call. The leader keeps the overview of costs, status and decisions, but is only involved when something needs a management decision, or when the responsibility isn't being handled.",
 "Kontrollen er stadig central. Arbejdet er det ikke.": "Control is still central. The work isn't.",
 "Abonnementer": "Subscriptions",
 "/ Overblik": "/ Overview",
 "I alt": "Total",
 "Kræver handling": "Needs action",
 "Eksempel på abonnementer med ansvarligt område og status": "Example of subscriptions with area of responsibility and status",
 "Abonnement": "Subscription",
 "Bekræftet": "Confirmed",
 "Projektstyring": "Project management",
 "Afventer beslutning": "Awaiting decision",
 "Telefoniløsning": "Phone system",
 "Frist overskredet": "Deadline missed",
 "Illustrativt eksempel – ikke et produktskærmbillede.": "Illustrative example, not a product screenshot.",
 "Værdien": "The value",
 "En organisation, der er mindre afhængig af den enkelte leder": "An organisation that depends less on the individual leader",
 "Oversight Management handler ikke kun om at gøre ledere mere effektive. Det handler om at skabe en mere selvstændig, robust og ansvarlig organisation.":
   "Oversight Management isn't only about making leaders more efficient. It's about building a more independent, robust and accountable organisation.",
 "Mindre rutinemæssig opfølgning": "Less routine follow-up",
 "Tydeligere placering af ansvar": "Clearer allocation of responsibility",
 "Større selvstændighed blandt medarbejderne": "More independence among employees",
 "Tidligere identifikation af afvigelser": "Earlier identification of deviations",
 "Mindre sårbarhed ved medarbejderskift": "Less vulnerability when people leave or change roles",
 "Mere tid til udvikling og strategisk ledelse": "More time for development and strategic leadership",
 "Fra opfølgning til ledelse": "From follow-up to leadership",
 "Konceptuel illustration – ikke målt effekt": "Conceptual illustration, not a measured effect",
 "Personafhængig kontrol": "Person-dependent control",
 "Opfølgning": "Follow-up",
 "Ledelse": "Leadership",
 "Målet er ikke at gøre lederen overflødig. Målet er at gøre lederens konstante involvering overflødig.":
   "The goal isn't to make the leader redundant. The goal is to make the leader's constant involvement redundant.",
 "Fra ledelsesfilosofi til ledelsesværktøj": "From leadership philosophy to leadership tool",
 "Mød OverSight.": "Meet OverSight.",
 "Oversight Management er ikke afhængig af et bestemt stykke software. Det er en måde at tænke og praktisere ledelse på.":
   "Oversight Management doesn't depend on any particular piece of software. It's a way of thinking about and practising leadership.",
 "Men uden de rette værktøjer kan det være svært at bevare det centrale overblik over et decentraliseret ansvar, uden at det skaber mere administrativt arbejde for lederen.":
   "But without the right tools, it can be hard to keep a central overview of decentralised responsibility without creating more administrative work for the leader.",
 "Det er netop derfor, vi har udviklet OverSight.": "That's exactly why we developed OverSight.",
 "Oplev OverSight": "Explore OverSight",
 "Et digitalt ledelsesværktøj": "A digital leadership tool",
 "Medarbejdere og ansvar": "Employees and responsibilities",
 "Aktiver og ejerskab": "Assets and ownership",
 "Roller og relationer": "Roles and relationships",
 "Onboarding og offboarding": "Onboarding and offboarding",
 "Hvor afhængig er din organisation af din daglige involvering?": "How dependent is your organisation on your daily involvement?",
 "Oversight Management begynder med et enkelt spørgsmål: Hvilke dele af dit ledelsesarbejde burde kunne fungere uden din konstante opmærksomhed?":
   "Oversight Management starts with one simple question: which parts of your leadership work should be able to run without your constant attention?",
 "Lad os tage en samtale om, hvordan din virksomhed kan bevare kontrollen og samtidig skabe mere plads til ledelse.":
   "Let's talk about how your business can keep control while making more room for leadership.",
 "Book en uforpligtende samtale": "Book a no-obligation conversation",
 "Centraliseret kontrol. Decentraliseret ansvar.": "Centralised control. Decentralised responsibility.",
 "Kontakt": "Contact",
 "Hent siden som PDF": "Download this page as PDF",
 "Oversight Management · oversightmanagement.dk · Udforskning bygget med": "Oversight Management · oversightmanagement.dk · Exploration built with the",
 "' arbejdsgang.": " workflow.",
 # attributes / meta
 "Oversight Management | Bevar kontrollen. Få din tid tilbage. (Trellis-version)": "Oversight Management | Keep control. Get your time back. (Trellis version)",
 "Oversight Management er en ledelsesfilosofi: centraliseret kontrol og decentraliseret ansvar. Bevar overblikket uden at være involveret i hver eneste detalje.":
   "Oversight Management is a leadership philosophy: centralised control and decentralised responsibility. Keep the overview without being involved in every single detail.",
 "Oversight Management – Bevar kontrollen. Få din tid tilbage.": "Oversight Management – Keep control. Get your time back.",
 "Centraliseret kontrol. Decentraliseret ansvar. En ny tilgang til ledelse.": "Centralised control. Decentralised responsibility. A new approach to leadership.",
 "Oversight Management, til toppen": "Oversight Management, back to top",
 "Hovedmenu": "Main menu",
 "Sidefod": "Footer",
 "Sprog": "Language",
 "Illustration: en central leder med overblik over seks selvstændige ansvarshavere. Én ansvarshaver har en afvigelse, der kræver opmærksomhed.":
   "Illustration: a central leader with an overview of six independent owners. One owner has a deviation that needs attention.",
 "Model: Centraliseret kontrol øverst med overblik, afvigelser og beslutninger. Fire ansvarsområder, Økonomi, Salg, IT og Drift, i midten. Decentraliseret ansvar nederst med ejerskab, handling og bekræftelse. Når IT har en afvigelse, sendes den op til den centrale kontrol.":
   "Model: Centralised control at the top, with overview, deviations and decisions. Four areas of responsibility, Finance, Sales, IT and Operations, in the middle. Decentralised responsibility at the base, with ownership, action and confirmation. When IT has a deviation, it is sent up to central control.",
 "Konceptuel illustration af lederens tid. Ved personafhængig kontrol går størstedelen til opfølgning. Med Oversight Management går størstedelen til ledelse. Ikke målt effekt.":
   "Conceptual illustration of the leader's time. With person-dependent control, most of it goes to follow-up. With Oversight Management, most of it goes to leadership. Not a measured effect.",
 "OverSight, et digitalt ledelsesværktøj, samler medarbejdere og ansvar, aktiver og ejerskab, roller og relationer samt onboarding og offboarding.":
   "OverSight, a digital leadership tool, brings together employees and responsibilities, assets and ownership, roles and relationships, and onboarding and offboarding.",
}
SAME = {"html", "OverSight", "Book", "Menu", "IT", "Status", "Microsoft 365", "CRM-system", "Adobe Creative Cloud", "Marketing",
        "Administration", "Oversight Management", "Trellis", "DA", "EN", "Dansk", "English"}

SWITCH_DA = '<div class="lang-switch" role="group" aria-label="Sprog"><a href="./" lang="da" hreflang="da" aria-current="page">DA</a><a href="en/" lang="en" hreflang="en">EN</a></div>'
SWITCH_EN = '<div class="lang-switch" role="group" aria-label="Language"><a href="../" lang="da" hreflang="da">DA</a><a href="./" lang="en" hreflang="en" aria-current="page">EN</a></div>'
HREFLANG = f'<link rel="alternate" hreflang="da" href="{BASE}">\n<link rel="alternate" hreflang="en" href="{BASE}en/">\n<link rel="alternate" hreflang="x-default" href="{BASE}">'


def add_switch(html, switch):
    html = re.sub(r'\s*<div[^>]*class="lang-switch"[^>]*>.*?</div>', '', html, flags=re.S)
    m = re.search(r'<a (?=[^>]*class="nav-cta")[^>]*>', html)
    return html[:m.start()] + switch + '\n    ' + html[m.start():]


def add_hreflang(html, canonical):
    html = re.sub(r'<link rel="alternate" hreflang=.*?>\n?', '', html)
    html = re.sub(r'<link rel="canonical".*?>\n?', '', html)
    return html.replace('<link rel="icon"', HREFLANG + f'\n<link rel="canonical" href="{canonical}">\n<link rel="icon"', 1)


da = open(f'{ROOT}/index.html').read()
da = add_hreflang(add_switch(da, SWITCH_DA), BASE)
open(f'{ROOT}/index.html', 'w').write(da)

soup = BeautifulSoup(da, 'html.parser')
missing = set()
for node in soup.find_all(string=True):
    if isinstance(node, Comment) or node.parent.name in ('script', 'style'):
        continue
    raw = str(node); key = ' '.join(raw.split())
    if not key or key.isdigit() or key in SAME or re.fullmatch(r'[\d\W]+', key):
        continue
    if key in T:
        lead = raw[:len(raw) - len(raw.lstrip())]; trail = raw[len(raw.rstrip()):]
        node.replace_with(lead + T[key] + trail)
    else:
        missing.add(key)
for tag in soup.find_all(True):
    for a in ('aria-label', 'alt', 'title', 'content'):
        v = tag.get(a)
        if v and v in T:
            tag[a] = T[v]
        elif v and a != 'content' and v not in SAME and re.search(r'[æøåÆØÅ]|\b(og|til|der|en|et)\b', v):
            missing.add(v)
soup.html['lang'] = 'en'
en = str(soup)
# assets one level up, page-specific meta
for a, b in [('href="styles.css"', 'href="../styles.css"'), ('src="script.js"', 'src="../script.js"'),
             ('href="fonts/', 'href="../fonts/'), ('src="img/', 'src="../img/'), ('href="img/', 'href="../img/'),
             (f'content="{BASE}"', f'content="{BASE}en/"'), ('content="da_DK"', 'content="en_GB"'),
             ('href="pdf/oversight-management-da.pdf"', 'href="../pdf/oversight-management-en.pdf"'),
             ('content="' + BASE + 'img/og.jpg"', 'content="' + BASE + 'img/og-en.jpg"')]:
    en = en.replace(a, b)
en = add_switch(en, SWITCH_EN)
en = re.sub(r'<link href="[^"]*" rel="canonical"/?>|<link rel="canonical"[^>]*>', f'<link rel="canonical" href="{BASE}en/">', en)
import os
os.makedirs(f'{ROOT}/en', exist_ok=True)
open(f'{ROOT}/en/index.html', 'w').write(en)
print('untranslated:', sorted(missing))
