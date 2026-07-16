#!/usr/bin/env python3
"""
========================================================
SLGovTrack - scraper.py
Live notification scraper from official Indian government
job portals. Fetches, parses, and upserts into MongoDB.

Sources (all official):
  1. ssc.gov.in       - Staff Selection Commission
  2. upsc.gov.in      - Union Public Service Commission
  3. ibps.in          - Institute of Banking Personnel Selection
  4. rrbchennai.gov.in - Railway Recruitment Board
  5. sbi.co.in        - State Bank of India Careers
  6. ncs.gov.in       - National Career Service (official aggregator)

Run:
  python scraper.py            # run once
  python scraper.py --daemon   # loop every 4 hours

Requirements:
  pip install requests beautifulsoup4 lxml pymongo python-dotenv
========================================================
"""

import os, sys, re, time, hashlib, logging, argparse
from datetime import datetime, timezone, timedelta
from urllib.parse import urljoin, urlparse

import requests
import urllib3
from bs4 import BeautifulSoup
from dotenv import load_dotenv

urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)

try:
    from pymongo import MongoClient
    MONGO_AVAILABLE = True
except ImportError:
    MONGO_AVAILABLE = False
    print("[WARN] pymongo not installed. Install: pip install pymongo")

# ---- Config -------------------------------------------------------
load_dotenv(dotenv_path=os.path.join(os.path.dirname(__file__), '..', '.env'))
MONGO_URI = os.getenv('MONGO_URI', 'mongodb://localhost:27017/slgovtrack')
LOG_LEVEL  = os.getenv('SCRAPER_LOG_LEVEL', 'INFO')

logging.basicConfig(
    level=getattr(logging, LOG_LEVEL.upper(), logging.INFO),
    format='%(asctime)s [%(levelname)s] %(message)s',
    handlers=[
        logging.StreamHandler(sys.stdout),
        logging.FileHandler(
            os.path.join(os.path.dirname(__file__), 'scraper.log'),
            encoding='utf-8'
        ),
    ]
)
log = logging.getLogger('govtrack-scraper')

HEADERS = {
    'User-Agent': (
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) '
        'AppleWebKit/537.36 (KHTML, like Gecko) '
        'Chrome/124.0.0.0 Safari/537.36'
    ),
    'Accept-Language': 'en-IN,en;q=0.9',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
}

SESSION = requests.Session()
SESSION.headers.update(HEADERS)


# ====================================================================
# HELPERS
# ====================================================================

def stable_id(title, org):
    """Deterministic dedup key from title + org."""
    raw = f"{title.strip().lower()}::{org.strip().lower()}"
    return 'sc_' + hashlib.md5(raw.encode()).hexdigest()[:16]


def fetch_html(url, retries=2):
    """Fetch page HTML with retry."""
    for attempt in range(retries + 1):
        try:
            r = SESSION.get(url, timeout=20, verify=False)
            r.raise_for_status()
            return r.text
        except Exception as e:
            if attempt < retries:
                time.sleep(2)
            else:
                log.error(f"Fetch failed {url}: {e}")
    return None


def clean(t):
    return re.sub(r'\s+', ' ', t or '').strip()


def guess_category(title, org):
    t = (title + ' ' + org).lower()
    if any(k in t for k in ['upsc', 'civil services', 'ias', 'ips']): return 'upsc'
    if any(k in t for k in ['ssc', 'staff selection', 'cgl', 'chsl']): return 'ssc'
    if any(k in t for k in ['bank', 'ibps', 'sbi', 'rbi', 'nabard']): return 'banking'
    if any(k in t for k in ['railway', 'rrb', 'rpf', 'ntpc', 'alp']): return 'railways'
    if any(k in t for k in ['army', 'navy', 'air force', 'crpf', 'cisf', 'nda', 'defence']): return 'defence'
    if any(k in t for k in ['teacher', 'teaching', 'ctet', 'tet']): return 'teaching'
    if any(k in t for k in ['health', 'nurse', 'aiims', 'doctor', 'medical']): return 'healthcare'
    if any(k in t for k in ['psu', 'bhel', 'ongc', 'sail', 'hpcl', 'gail']): return 'psu'
    if any(k in t for k in ['court', 'judiciary', 'judge']): return 'judiciary'
    if any(k in t for k in ['state', ' psc', 'state public']): return 'state'
    return 'central'


def guess_qualification(title):
    t = title.lower()
    if any(k in t for k in ['engineer', 'b.tech', 'b.e.', 'je ', 'junior engineer']): return 'engineering'
    if any(k in t for k in ['post grad', 'masters', 'm.sc', 'mba']): return 'postgraduate'
    if any(k in t for k in ['graduate', 'degree', 'ba ', 'b.sc', 'b.com', 'po ', 'probationary']): return 'graduate'
    if any(k in t for k in ['12th', 'intermediate', 'higher secondary', 'hsc']): return '12th'
    if any(k in t for k in ['10th', 'matric', 'sslc', 'matriculation']): return '10th'
    return 'graduate'


def guess_status(title):
    t = title.lower()
    if 'result' in t or 'merit list' in t or 'answer key' in t: return 'closed'
    if 'closing soon' in t: return 'closing'
    return 'upcoming'


def extract_vacancies(text):
    m = re.search(r'(\d[\d,]+)\s*(?:post|posts|vacancy|vacancies|seat)', text, re.I)
    return int(m.group(1).replace(',', '')) if m else 0


def parse_date(raw):
    """Try multiple date formats. Return datetime or None."""
    if not raw:
        return None
    match = re.search(r'(\d{2}[./-]\d{2}[./-]\d{4}|\d{4}-\d{2}-\d{2})', raw)
    if not match:
        return None
    s = match.group()
    for fmt in ['%d/%m/%Y', '%d-%m-%Y', '%d.%m.%Y', '%Y-%m-%d']:
        try:
            return datetime.strptime(s, fmt).replace(tzinfo=timezone.utc)
        except ValueError:
            continue
    return None


# ====================================================================
# SCRAPERS
# ====================================================================

def scrape_ssc():
    """SSC official site - try JSON API, fallback HTML."""
    log.info("Scraping SSC (ssc.gov.in)...")
    notices = []

    # SSC provides a notice API
    try:
        api = "https://ssc.gov.in/portal/getPortalLatestNotice?page=0&size=20&noticeType=0"
        r = SESSION.get(api, timeout=15)
        data = r.json()
        items = data.get('content', data if isinstance(data, list) else [])
        for item in items[:15]:
            title = clean(item.get('noticeName') or item.get('title') or '')
            if not title:
                continue
            pdf = item.get('noticePdf') or ''
            if pdf and not pdf.startswith('http'):
                pdf = 'https://ssc.gov.in' + pdf
            notices.append({
                'title': title,
                'org': 'Staff Selection Commission',
                'cat': 'ssc',
                'website': 'https://ssc.gov.in',
                'pdf': pdf,
                'date_str': item.get('closingDate') or '',
                'source': 'ssc.gov.in'
            })
        if notices:
            log.info(f"  SSC API: {len(notices)} notices")
            return notices
    except Exception as e:
        log.warning(f"  SSC API failed ({e}), trying HTML...")

    # HTML fallback
    html = fetch_html('https://ssc.gov.in/portal/latestNotice')
    if not html:
        return []
    soup = BeautifulSoup(html, 'lxml')
    for row in soup.select('table tr')[:25]:
        link = row.find('a', href=True)
        if not link:
            continue
        title = clean(link.get_text())
        if len(title) < 12:
            continue
        href = link['href']
        if not href.startswith('http'):
            href = 'https://ssc.gov.in' + href
        date_str = ''
        for td in row.find_all('td'):
            txt = clean(td.get_text())
            if re.search(r'\d{2}[/-]\d{2}[/-]\d{4}', txt):
                date_str = txt
                break
        notices.append({
            'title': title, 'org': 'Staff Selection Commission',
            'cat': 'ssc', 'website': 'https://ssc.gov.in',
            'pdf': href if '.pdf' in href.lower() else '',
            'date_str': date_str, 'source': 'ssc.gov.in'
        })
    log.info(f"  SSC HTML: {len(notices)} notices")
    return notices[:15]


def scrape_upsc():
    """UPSC official recruitment notices."""
    log.info("Scraping UPSC (upsc.gov.in)...")
    html = fetch_html('https://upsc.gov.in/recruitment_notices.html')
    if not html:
        return []
    soup = BeautifulSoup(html, 'lxml')
    notices = []
    for row in soup.select('table tr'):
        link = row.find('a', href=True)
        if not link:
            continue
        title = clean(link.get_text())
        if len(title) < 12:
            continue
        href = link['href']
        if not href.startswith('http'):
            href = urljoin('https://upsc.gov.in', href)
        date_str = ''
        for td in row.find_all('td'):
            txt = clean(td.get_text())
            if re.search(r'\d{2}[./-]\d{2}[./-]\d{4}', txt):
                date_str = txt
                break
        notices.append({
            'title': title, 'org': 'Union Public Service Commission',
            'cat': 'upsc', 'website': 'https://upsc.gov.in',
            'pdf': href if '.pdf' in href.lower() else '',
            'date_str': date_str, 'source': 'upsc.gov.in'
        })
    log.info(f"  UPSC: {len(notices)} notices")
    return notices[:20]


def scrape_ibps():
    """IBPS homepage - What's New section."""
    log.info("Scraping IBPS (ibps.in)...")
    html = fetch_html('https://www.ibps.in/')
    if not html:
        return []
    soup = BeautifulSoup(html, 'lxml')
    notices = []
    seen = set()
    for tag in soup.find_all('a', href=True)[:80]:
        title = clean(tag.get_text())
        if len(title) < 10 or title in seen:
            continue
        if not any(k in title.lower() for k in ['crp', 'clerk', 'po', 'officer', 'specialist', 'rrb', 'advt', 'recruit', 'notification', 'result']):
            continue
        seen.add(title)
        href = tag['href']
        if not href.startswith('http'):
            href = urljoin('https://www.ibps.in', href)
        notices.append({
            'title': title, 'org': 'Institute of Banking Personnel Selection',
            'cat': 'banking', 'website': 'https://www.ibps.in',
            'pdf': href if '.pdf' in href.lower() else '',
            'date_str': '', 'source': 'ibps.in'
        })
    log.info(f"  IBPS: {len(notices)} notices")
    return notices[:15]


def scrape_rrb():
    """RRB - try multiple board websites."""
    log.info("Scraping RRB (Railway Recruitment Boards)...")
    notices = []
    urls = [
        'https://rrbchennai.gov.in/',
        'https://rrbcdg.gov.in/',
        'https://rrbbhopal.gov.in/',
    ]
    keywords = ['recruitment', 'notification', 'advt', 'cen', 'ntpc', 'alp',
                'rpf', 'group d', 'vacancy', 'vacancies', 'application']
    for url in urls:
        html = fetch_html(url)
        if not html:
            continue
        soup = BeautifulSoup(html, 'lxml')
        seen = set()
        for tag in soup.find_all('a', href=True)[:80]:
            title = clean(tag.get_text())
            if len(title) < 12 or title in seen:
                continue
            if not any(k in title.lower() for k in keywords):
                continue
            seen.add(title)
            href = tag['href']
            if not href.startswith('http'):
                href = urljoin(url, href)
            notices.append({
                'title': title, 'org': 'Railway Recruitment Board',
                'cat': 'railways', 'website': url,
                'pdf': href if '.pdf' in href.lower() else '',
                'date_str': '', 'source': urlparse(url).netloc
            })
        if notices:
            break
    log.info(f"  RRB: {len(notices)} notices")
    return notices[:15]


def scrape_sbi():
    """SBI Careers page."""
    log.info("Scraping SBI (sbi.co.in)...")
    url = 'https://sbi.co.in/web/careers/recruitment-announcements'
    html = fetch_html(url) or fetch_html('https://sbi.co.in/web/careers')
    if not html:
        return []
    soup = BeautifulSoup(html, 'lxml')
    notices = []
    seen = set()
    keywords = ['clerk', 'po ', 'probationary', 'officer', 'specialist',
                'apprentice', 'recruitment', 'vacancy', 'application', 'advt']
    for tag in soup.find_all('a', href=True)[:80]:
        title = clean(tag.get_text())
        if len(title) < 10 or title in seen:
            continue
        if not any(k in title.lower() for k in keywords):
            continue
        seen.add(title)
        href = tag['href']
        if not href.startswith('http'):
            href = 'https://sbi.co.in' + href
        notices.append({
            'title': title, 'org': 'State Bank of India',
            'cat': 'banking', 'website': 'https://sbi.co.in/web/careers',
            'pdf': href if '.pdf' in href.lower() else '',
            'date_str': '', 'source': 'sbi.co.in'
        })
    log.info(f"  SBI: {len(notices)} notices")
    return notices[:15]


def scrape_ncs():
    """NCS Portal - official government job aggregator API."""
    log.info("Scraping NCS Portal (ncs.gov.in)...")
    notices = []
    try:
        api = "https://www.ncs.gov.in/api/job_search/v2?sector=GOVT&page=1&pageSize=20"
        r = SESSION.get(api, timeout=15)
        data = r.json()
        jobs = data.get('jobs', data.get('data', []))
        for j in jobs[:20]:
            title = clean(j.get('jobTitle') or j.get('title') or '')
            org   = clean(j.get('organizationName') or 'Government of India')
            if not title:
                continue
            notices.append({
                'title': title, 'org': org,
                'cat': guess_category(title, org),
                'website': 'https://www.ncs.gov.in',
                'pdf': '', 'date_str': j.get('lastDate') or '',
                'source': 'ncs.gov.in'
            })
        log.info(f"  NCS API: {len(notices)} notices")
    except Exception as e:
        log.warning(f"  NCS API failed: {e}")
    return notices


# ====================================================================
# NORMALIZER -> Job schema
# ====================================================================

ICON_MAP = {
    'upsc': '🏛️', 'ssc': '📋', 'banking': '🏦', 'railways': '🚂',
    'defence': '🛡️', 'teaching': '📚', 'healthcare': '🏥',
    'psu': '🏗️', 'judiciary': '⚖️', 'state': '🗺️', 'central': '🏛️'
}


def normalize(notice, next_id):
    title   = notice.get('title', 'Untitled')
    org     = notice.get('org', 'Government of India')
    cat     = notice.get('cat') or guess_category(title, org)
    qual    = guess_qualification(title)
    status  = guess_status(title)
    vac     = extract_vacancies(title)
    website = notice.get('website', 'https://www.india.gov.in')
    pdf     = notice.get('pdf', '')
    last_date = parse_date(notice.get('date_str', '')) or \
                datetime.now(timezone.utc) + timedelta(days=60)
    return {
        'scrapeId'  : stable_id(title, org),
        'jobId'     : next_id,
        'icon'      : ICON_MAP.get(cat, '🏛️'),
        'title'     : title,
        'org'       : org,
        'cat'       : cat,
        'type'      : cat,
        'qual'      : qual,
        'loc'       : 'pan india',
        'vac'       : vac,
        'status'    : status,
        'lastDate'  : last_date,
        'posted'    : datetime.now(timezone.utc),
        'salary'    : 'As per government rules',
        'views'     : 0,
        'tags'      : [cat.upper()],
        'overview'  : f"Official notification from {org}. Visit official website for full details.",
        'elig'      : ['As per official notification'],
        'benefits'  : ['Government pay scale', 'As per rules'],
        'dates'     : {},
        'steps'     : [f'Visit {website}', 'Read the official PDF notification', 'Apply before last date'],
        'website'   : website,
        'pdf'       : pdf,
        # NOTE: isActive and scrapedAt are intentionally excluded here.
        # They are handled exclusively by $set in upsert() to avoid
        # MongoDB error 40: path conflict between $setOnInsert and $set.
    }


# ====================================================================
# DB UPSERT
# ====================================================================

def upsert(notices):
    if not MONGO_AVAILABLE:
        log.warning("pymongo unavailable - skipping DB write")
        return {'inserted': 0, 'skipped': 0}

    client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=5000)
    try:
        db = client.get_default_database()
        db.jobs.create_index('jobId', unique=True)

        last = db.jobs.find_one(sort=[('jobId', -1)], projection={'jobId': 1})
        next_id = (last['jobId'] + 1) if last else 10001

        inserted = skipped = 0
        now = datetime.now(timezone.utc)

        for notice in notices:
            doc = normalize(notice, next_id)
            try:
                # $setOnInsert  — only written on a NEW document (upsert insert)
                # $set          — written on EVERY match (update existing too)
                #
                # CRITICAL: isActive and scrapedAt must NOT appear in doc
                # (normalize() excludes them). They live only in $set to
                # prevent MongoDB error 40 (conflicting path update).
                result = db.jobs.update_one(
                    {'scrapeId': doc['scrapeId']},
                    {
                        '$setOnInsert': doc,
                        '$set': {
                            'isActive' : True,
                            'scrapedAt': now,
                        }
                    },
                    upsert=True
                )
                if result.upserted_id:
                    inserted += 1
                    next_id += 1
                    log.debug(f"  + Inserted: {doc['title'][:60]}")
                else:
                    skipped += 1
            except Exception as e:
                log.error(f"  DB error for '{doc['title'][:50]}': {e}")
                skipped += 1

        log.info(f"DB result: {inserted} inserted, {skipped} skipped")
        return {'inserted': inserted, 'skipped': skipped}
    except Exception as e:
        log.error(f"MongoDB error: {e}")
        return {'inserted': 0, 'skipped': 0, 'error': str(e)}
    finally:
        client.close()


# ====================================================================
# MAIN
# ====================================================================

def run():
    log.info("\n" + "="*55)
    log.info("SLGovTrack Scraper - Starting run")
    log.info(f"Time: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    log.info("="*55)

    all_notices = []
    for fn in [scrape_ssc, scrape_upsc, scrape_ibps, scrape_rrb, scrape_sbi, scrape_ncs]:
        try:
            all_notices.extend(fn())
        except Exception as e:
            log.error(f"{fn.__name__} crashed: {e}")

    log.info(f"Total raw: {len(all_notices)}")

    # Deduplicate before DB write
    seen = set()
    unique = []
    for n in all_notices:
        sid = stable_id(n['title'], n['org'])
        if sid not in seen:
            seen.add(sid)
            unique.append(n)
    log.info(f"After dedup: {len(unique)} unique")

    stats = upsert(unique)
    log.info(f"Run complete: {stats}\n")
    return stats


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--daemon', action='store_true', help='Loop every N hours')
    parser.add_argument('--interval', type=int, default=4, help='Hours between runs')
    args = parser.parse_args()

    if args.daemon:
        log.info(f"Daemon mode: every {args.interval}h")
        while True:
            run()
            log.info(f"Sleeping {args.interval}h...")
            time.sleep(args.interval * 3600)
    else:
        run()
