#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""team_snapshot.py — 关注球队同源数据快照。

每支关注球队写一份 source/football/data/<slug>.json，再汇总成 teams.json：
赛季、积分（整张分组表）、近 5 场、未来 5 场（fixture=true）、球员统计、本队新闻、更新时间。
另有 data/season/<slug>.json 赛季档案：每次运行把拉到的已赛按比赛 id 并进去，跨赛季保留，球队页画积分走势与赛果表。
球队页（team.ejs）在构建时直接读这些文件输出完整 HTML；前端只在快照过旧时向 ESPN 补一次。

数据全部来自 ESPN 公开接口。某一块拉取失败时沿用上一份快照里的同一块，并在 errors 里记下，
页面照常渲染，不会因为一个接口抖动就整页空白。

用法:
  python scripts-py/team_snapshot.py                 # 9 队全量
  python scripts-py/team_snapshot.py --team arsenal  # 只更新一队（可重复）
  python scripts-py/team_snapshot.py --no-translate --no-crests
  python scripts-py/team_snapshot.py --season-only   # 只补赛季档案，不动快照
"""

import argparse
import json
import os
import re
import sys
from datetime import datetime, timedelta, timezone
from hashlib import sha256
from pathlib import Path
from urllib.parse import urlsplit

SCRIPT_DIR = Path(__file__).parent.resolve()
sys.path.insert(0, str(SCRIPT_DIR))
import tempfile  # noqa: E402
os.environ.setdefault('BACKUP_DIR', tempfile.gettempdir())  # 导入生成器时不在本机建备份目录

import football_daily_v2 as fd  # noqa: E402  复用 ESPN 白名单请求、赛季规则与关注队配置

BLOG_ROOT = SCRIPT_DIR.parent
SOURCE = Path(os.environ.get('SNAPSHOT_SOURCE', BLOG_ROOT / 'source'))
DATA_DIR = SOURCE / 'football' / 'data'
CREST_DIR = SOURCE / 'football' / 'assets' / 'crests'
NAMES_FILE = SOURCE / '_data' / 'team_names.yml'
BJ = timezone(timedelta(hours=8))
SITE = 'https://site.api.espn.com/apis/site/v2/sports/soccer'
WEB = 'https://site.web.api.espn.com/apis/v2/sports/soccer'
SCHEMA = 1

# slug -> 页面配置。赛程赛事沿用 football_daily_v2.FOLLOWED_TEAMS 的联赛列表；
# 这里只补积分榜、球员与新闻用哪个联赛。
PAGE = {
    'arsenal':   {'id': '359',   'league': 'eng.1'},
    'barcelona': {'id': '83',    'league': 'esp.1', 'extra': ['esp.super_cup']},
    'bayern':    {'id': '132',   'league': 'ger.1', 'extra': ['ger.super_cup']},
    'como':      {'id': '2572',  'league': 'ita.1'},
    'mancity':   {'id': '382',   'league': 'eng.1'},
    'manutd':    {'id': '360',   'league': 'eng.1'},
    'miami':     {'id': '20232', 'league': 'usa.1', 'extra': ['concacaf.champions', 'concacaf.leagues.cup']},
    'psg':       {'id': '160',   'league': 'fra.1',
                  'extra': ['fra.super_cup', 'uefa.super_cup', 'fifa.intercontinental_cup']},
    # 国家队：积分榜取欧国联分组，球员数据取当期欧国联，赛程含世界杯、欧预赛与友谊赛
    'spain':     {'id': '164',   'league': 'uefa.nations', 'extra': ['uefa.euroq']},
}
CALENDAR_YEAR = ('usa.', 'fifa.', 'uefa.nations', 'uefa.euro')

COMP_ZH = {
    'eng.1': '英超', 'esp.1': '西甲', 'ger.1': '德甲', 'ita.1': '意甲', 'fra.1': '法甲', 'usa.1': '美职联',
    'uefa.champions': '欧冠', 'uefa.europa': '欧联', 'uefa.europa.conf': '欧协联',
    'eng.fa': '足总杯', 'eng.league_cup': '联赛杯', 'esp.copa_del_rey': '国王杯', 'esp.super_cup': '西超杯',
    'ger.dfb_pokal': '德国杯', 'ger.super_cup': '德超杯', 'fra.coupe_de_france': '法国杯',
    'fra.super_cup': '法超杯', 'ita.coppa_italia': '意大利杯', 'ita.super_cup': '意超杯',
    'eng.charity': '社区盾', 'uefa.super_cup': '欧超杯', 'fifa.cwc': '世俱杯', 'fifa.intercontinental_cup': '洲际杯',
    'fifa.world': '世界杯', 'uefa.euro': '欧洲杯', 'uefa.nations': '欧国联', 'fifa.friendly': '友谊赛',
    'uefa.euroq': '欧预赛', 'fifa.worldq.uefa': '世预赛', 'concacaf.champions': '中北美冠军杯',
    'concacaf.leagues.cup': '联赛杯', 'usa.open': '美国公开赛杯', 'campeones.cup': '冠军杯',
}
ROUND_ZH = (
    ('round of 64', '64 强'), ('round of 32', '32 强'), ('round of 16', '16 强'),
    ('quarterfinal', '1/4 决赛'), ('quarter-final', '1/4 决赛'), ('semifinal', '半决赛'),
    ('semi-final', '半决赛'), ('third place', '季军赛'), ('final', '决赛'),
    ('league phase', '联赛阶段'), ('group stage', '小组赛'), ('knockout round playoff', '附加赛'),
    ('playoff', '附加赛'), ('round one', '首轮'), ('first round', '第一轮'), ('second round', '第二轮'),
    ('third round', '第三轮'), ('fourth round', '第四轮'), ('fifth round', '第五轮'),
)
POSITIONS = ('G', 'D', 'M', 'F')


# ==================== 小工具 ====================
def load_team_names(path=NAMES_FILE):
    """读 team_names.yml。文件是一行一条的「"id": 名称」，不依赖 PyYAML。"""
    names = {}
    try:
        text = Path(path).read_text(encoding='utf-8')
    except OSError:
        return names
    for line in text.splitlines():
        m = re.match(r'^\s*"?(\d+)"?\s*:\s*(.+?)\s*$', line)
        if m and not line.lstrip().startswith('#'):
            names[m[1]] = m[2].strip('"\'')
    return names


def now_bj():
    return datetime.now(BJ)


def iso_bj(dt):
    return dt.astimezone(BJ).isoformat(timespec='seconds')


def parse_time(value):
    """ESPN '2026-12-20T16:30Z' -> aware datetime；解析失败返回 None。"""
    if not value:
        return None
    try:
        return datetime.fromisoformat(str(value).replace('Z', '+00:00'))
    except ValueError:
        return None


def to_int(value):
    if isinstance(value, dict):
        value = value.get('value', value.get('displayValue'))
    try:
        return int(float(value))
    except (TypeError, ValueError):
        return None


def season_year(league, today):
    """ESPN 赛季参数：欧洲俱乐部赛事 7 月 1 日起算，MLS 与国家队用自然年。"""
    if league.startswith(CALENDAR_YEAR):
        return today.year
    return today.year if today.month >= 7 else today.year - 1


def season_label(league, year):
    return str(year) if league.startswith(CALENDAR_YEAR) else f'{year}-{str(year + 1)[-2:]}'


def round_zh(name, league):
    """杯赛轮次；联赛不显示轮次。"""
    if league in fd.LEAGUE_CN:
        return ''
    low = (name or '').lower()
    for key, zh in ROUND_ZH:
        if key in low:
            return zh
    return ''


def safe_link(url):
    parts = urlsplit(url or '')
    host = parts.hostname or ''
    if parts.scheme == 'https' and (host == 'espn.com' or host.endswith('.espn.com')):
        return url
    return ''


def schedule_leagues(team_id, league, extra=()):
    info = fd.FOLLOWED_TEAMS.get(str(team_id)) or {}
    leagues = [lg for lg, _ in info.get('espn', [])]
    return list(dict.fromkeys([league] + leagues + list(extra)))


# ==================== 解析（纯函数，测试直接喂 ESPN 原始 JSON） ====================
def parse_event(raw, team_id, names):
    """ESPN schedule 事件 -> 本队视角的一场比赛；不是本队的比赛返回 None。"""
    comp = (raw.get('competitions') or [{}])[0] or {}
    status = ((raw.get('status') or comp.get('status') or {}).get('type')) or {}
    sides = {}
    for c in comp.get('competitors') or []:
        team = c.get('team') or {}
        sides[c.get('homeAway')] = {
            'id': str(team.get('id') or ''),
            'name_en': team.get('shortDisplayName') or team.get('displayName') or '?',
            'abbr': team.get('abbreviation') or '',
            'score': to_int(c.get('score')),
            'pens': to_int(c.get('shootoutScore')),
            'winner': c.get('winner'),
        }
    home, away = sides.get('home'), sides.get('away')
    if not home or not away or str(team_id) not in (home['id'], away['id']):
        return None
    mine_home = home['id'] == str(team_id)
    mine, opp = (home, away) if mine_home else (away, home)
    league = ((raw.get('league') or {}).get('slug')) or ''
    state = status.get('state') or 'pre'
    name = str(status.get('name') or '').upper()
    if 'POSTPONED' in name or 'CANCEL' in name or 'SUSPEND' in name:
        state = 'off'
    match = {
        'id': str(raw.get('id') or comp.get('id') or ''),
        'date': raw.get('date') or comp.get('date') or '',
        'comp': league,
        'comp_zh': COMP_ZH.get(league) or (raw.get('league') or {}).get('name') or '',
        'round': round_zh((raw.get('seasonType') or {}).get('name'), league),
        'state': state,
        'home': mine_home,
        'opp': {'id': opp['id'], 'name': names.get(opp['id'], opp['name_en']), 'name_en': opp['name_en'],
                'abbr': opp['abbr']},
        'venue': ((comp.get('venue') or {}).get('fullName')) or '',
        'link': safe_link(next((l.get('href') for l in raw.get('links') or [] if l.get('href')), '')),
    }
    if state in ('post', 'in'):
        gf, ga = mine['score'], opp['score']
        match['gf'], match['ga'] = gf, ga
        if state == 'post' and gf is not None and ga is not None:
            match['result'] = 'W' if gf > ga else 'L' if gf < ga else 'D'
            if mine['pens'] is not None and opp['pens'] is not None:
                match['pens'] = f"{mine['pens']}-{opp['pens']}"
    if state == 'in':
        match['clock'] = (comp.get('status') or raw.get('status') or {}).get('displayClock') or ''
    return match


def merge_events(payloads, team_id, names):
    """多份 schedule 合并去重，按开球时间排序。"""
    seen, out = set(), []
    for data in payloads:
        for raw in (data or {}).get('events') or []:
            try:
                m = parse_event(raw, team_id, names)
            except (AttributeError, TypeError, ValueError):
                continue
            if m and m['id'] and m['id'] not in seen and parse_time(m['date']):
                seen.add(m['id'])
                out.append(m)
    out.sort(key=lambda m: parse_time(m['date']))
    return out


def split_events(events, now, recent=5, upcoming=5):
    """-> (live, 近 n 场已赛（新→旧）, 未来 n 场（近→远）)。未赛要求开球时间在 5 分钟前之后。"""
    live = [m for m in events if m['state'] == 'in']
    done = [m for m in events if m['state'] == 'post' and m.get('result')]
    future = [m for m in events if m['state'] == 'pre' and parse_time(m['date']) > now - timedelta(minutes=5)]
    return (live[0] if live else None), list(reversed(done))[:recent], future[:upcoming]


def form_string(recent):
    """近况字符串，旧→新，例如 'WWDLW'。"""
    return ''.join(m['result'] for m in reversed(recent))


def parse_standings(data, team_id, names):
    """积分榜 -> {title, group, rows}；只取本队所在的分组（MLS 东西部、欧国联小组）。"""
    groups = (data or {}).get('children') or []
    pick = None
    for child in groups:
        entries = ((child or {}).get('standings') or {}).get('entries') or []
        if any(str((e.get('team') or {}).get('id')) == str(team_id) for e in entries):
            pick = child
            break
    if not pick:
        return None
    rows = []
    for e in (pick.get('standings') or {}).get('entries') or []:
        team = e.get('team') or {}
        stats = {s.get('name'): s.get('displayValue') if s.get('displayValue') not in (None, '') else s.get('value')
                 for s in e.get('stats') or []}
        tid = str(team.get('id') or '')
        rows.append({
            'rank': to_int(stats.get('rank')), 'id': tid,
            'name': names.get(tid, team.get('shortDisplayName') or team.get('displayName') or '?'),
            'name_en': team.get('shortDisplayName') or team.get('displayName') or '?',
            'played': to_int(stats.get('gamesPlayed')) or 0, 'won': to_int(stats.get('wins')) or 0,
            'drawn': to_int(stats.get('ties')) or 0, 'lost': to_int(stats.get('losses')) or 0,
            'gf': to_int(stats.get('pointsFor')) or 0, 'ga': to_int(stats.get('pointsAgainst')) or 0,
            'gd': to_int(str(stats.get('pointDifferential') or '0').replace('+', '')) or 0,
            'points': to_int(stats.get('points')) or 0,
            'me': tid == str(team_id),
        })
    rows.sort(key=lambda r: (r['rank'] is None, r['rank'] or 0))
    for index, row in enumerate(rows, 1):
        row['rank'] = row['rank'] or index
    season = ((data or {}).get('seasons') or [{}])[0] if (data or {}).get('seasons') else {}
    return {
        'title': (data or {}).get('name') or '',
        'group': pick.get('name') or '',
        'season': season.get('displayName') or '',
        'rows': rows,
    }


def summary_from_table(table):
    me = next((r for r in (table or {}).get('rows', []) if r['me']), None)
    if not me:
        return None
    keys = ('rank', 'points', 'played', 'won', 'drawn', 'lost', 'gf', 'ga', 'gd')
    return {k: me[k] for k in keys} | {'of': len(table['rows'])}


def parse_roster(data):
    players = []
    for a in (data or {}).get('athletes') or []:
        stats = {}
        for cat in (((a.get('statistics') or {}).get('splits') or {}).get('categories')) or []:
            for s in cat.get('stats') or []:
                stats[s.get('name')] = s.get('value')
        pos = ((a.get('position') or {}).get('abbreviation') or '').upper()[:1]
        players.append({
            'id': str(a.get('id') or ''),
            'name': a.get('displayName') or a.get('fullName') or '?',
            'short': a.get('shortName') or a.get('displayName') or '?',
            'jersey': str(a.get('jersey') or ''),
            'pos': pos if pos in POSITIONS else '',
            'apps': to_int(stats.get('appearances')) or 0,
            'goals': to_int(stats.get('totalGoals')) or 0,
            'assists': to_int(stats.get('goalAssists')) or 0,
            'yellow': to_int(stats.get('yellowCards')) or 0,
            'red': to_int(stats.get('redCards')) or 0,
            'injured': bool(a.get('injuries')),
        })
    order = {p: i for i, p in enumerate(POSITIONS)}
    players.sort(key=lambda p: (order.get(p['pos'], 9), -p['apps'], p['name']))
    return players


def top_scorers(players, limit=5):
    # 沿用旧快照时字段可能不全，缺省按 0 计
    g = lambda p, k: p.get(k) or 0  # noqa: E731
    ranked = sorted((p for p in players if g(p, 'goals') or g(p, 'assists')),
                    key=lambda p: (-g(p, 'goals'), -g(p, 'assists'), g(p, 'apps')))
    return [{'name': p.get('name', '?'), 'goals': g(p, 'goals'), 'assists': g(p, 'assists'), 'apps': g(p, 'apps')}
            for p in ranked[:limit]]


def parse_news(data, team_id, limit=5):
    out = []
    for a in (data or {}).get('articles') or []:
        teams = {str(c.get('teamId') or (c.get('team') or {}).get('id') or '') for c in a.get('categories') or []
                 if c.get('type') == 'team'}
        if teams and str(team_id) not in teams:
            continue
        link = safe_link(((a.get('links') or {}).get('web') or {}).get('href'))
        title = (a.get('headline') or '').strip()
        if not title or not link:
            continue
        image = next((i.get('url') for i in a.get('images') or [] if i.get('url')), '')
        out.append({'title': title, 'title_en': title, 'summary': (a.get('description') or '').strip(),
                    'link': link, 'image': image if image.startswith('https://') else '',
                    'published': a.get('published') or '', 'source': 'ESPN',
                    'english': not re.search(r'[\u3400-\u9fff]', title)})
        if len(out) >= limit:
            break
    return out


# ==================== 拉取 ====================
def espn(url):
    fd.validate_espn_api_url(url)
    return fd._espn_get(url, timeout=15)


def schedule_urls(team_id, league, today, extra=()):
    """本赛季与上赛季已赛 + 未赛（fixture=true）。前端补数据时原样复用这组地址。"""
    urls = []
    for lg in schedule_leagues(team_id, league, extra):
        year = season_year(lg, today)
        base = f'{SITE}/{lg}/teams/{team_id}/schedule'
        urls += [f'{base}?season={year}', f'{base}?season={year - 1}', f'{base}?fixture=true']
    return urls


def fetch_schedule(urls, get=espn):
    payloads = [get(url) for url in urls]
    return payloads, all(data is None for data in payloads)


def fetch_table(team_id, league, today, names, get=espn):
    """当期分组积分榜；本赛季还没开赛（本队 0 场）时退回上赛季，并标出赛季。"""
    year = season_year(league, today)
    for y in (year, year - 1):
        url = f'{WEB}/{league}/standings?season={y}'
        table = parse_standings(get(url), team_id, names)
        if table:
            table['year'] = y
            table['source'] = url
            table['label'] = season_label(league, y)
            me = next(r for r in table['rows'] if r['me'])
            if me['played'] or y != year:
                return table
    return None


def fetch_roster(team_id, league, season, get=espn):
    players = parse_roster(get(f'{SITE}/{league}/teams/{team_id}/roster?season={season}'))
    return players or None


def fetch_news(team_id, league, get=espn):
    data = get(f'{SITE}/{league}/news?team={team_id}&limit=20')
    return parse_news(data, team_id) if data else None


# ==================== 组装 ====================
def build_team(slug, previous=None, now=None, get=espn, names=None):
    cfg = PAGE[slug]
    tid, league = cfg['id'], cfg['league']
    info = fd.FOLLOWED_TEAMS.get(tid) or {}
    names = names if names is not None else load_team_names()
    now = now or now_bj()
    previous = previous or {}
    errors = []

    urls = schedule_urls(tid, league, now.date(), cfg.get('extra', ()))
    payloads, all_failed = fetch_schedule(urls, get)
    events = merge_events(payloads, tid, names)
    if all_failed or not events:
        errors.append('schedule')
        live, recent, upcoming = previous.get('live'), previous.get('recent') or [], previous.get('upcoming') or []
        # 旧快照里已经开过球的「未来场次」不再当作下一场
        upcoming = [m for m in upcoming if (parse_time(m.get('date')) or now) > now - timedelta(minutes=5)]
    else:
        live, recent, upcoming = split_events(events, now)
    calendar = calendar_fixtures(events, now) if events and not all_failed else previous.get('calendar') or upcoming

    table = fetch_table(tid, league, now.date(), names, get)
    if not table:
        errors.append('standings')
        table = previous.get('table')
    roster_season = (table or {}).get('year') or season_year(league, now.date())
    players = fetch_roster(tid, league, roster_season, get)
    if players is None:
        errors.append('squad')
        players = previous.get('squad') or []
    news = fetch_news(tid, league, get)
    if news is None:
        errors.append('news')
        news = previous.get('news') or []

    year = (table or {}).get('year') or season_year(league, now.date())
    return {
        'v': SCHEMA,
        'updated': iso_bj(now),
        'slug': slug, 'id': tid,
        'name': info.get('name') or names.get(tid, slug),
        'league': league, 'league_zh': COMP_ZH.get(league, ''),
        'season': {'year': year, 'label': season_label(league, year), 'title': (table or {}).get('season', '')},
        'summary': summary_from_table(table),
        'form': form_string(recent),
        'live': live,
        'next': upcoming[0] if upcoming else None,
        'upcoming': upcoming,
        # 订阅日历（/football/calendar/<slug>.ics）用：未来更长一段的赛程
        'calendar': calendar,
        'recent': recent,
        'table': table,
        'squad': players,
        'scorers': top_scorers(players),
        'news': news,
        # 前端补数据只需本赛季与未赛两组（上赛季的已赛不会再变）
        'sources': {'schedule': [u for i, u in enumerate(urls) if i % 3 != 1],
                    'standings': (table or {}).get('source', '')},
        'errors': errors,
        # 赛季档案的原料：本次拉到的全部已赛，main() 合并进 data/season/<slug>.json 后丢弃
        '_events': events if not all_failed else [],
    }


def calendar_fixtures(events, now, limit=20):
    """未赛（含延期待定以外的全部 pre），近 -> 远，最多 limit 场。"""
    return [m for m in events if m['state'] == 'pre' and parse_time(m['date']) > now - timedelta(minutes=5)][:limit]


SEASON_KEYS = ('id', 'date', 'comp', 'comp_zh', 'round', 'home', 'opp', 'gf', 'ga', 'result', 'pens', 'link')


def season_start(league, year):
    """赛季起点（北京时间）：欧洲俱乐部 7 月 1 日，MLS 与国家队 1 月 1 日。"""
    month = 1 if league.startswith(CALENDAR_YEAR) else 7
    return datetime(year, month, 1, tzinfo=BJ)


def merge_season(previous, slug, league, year, events, now):
    """把本次拉到的已赛并进赛季档案：按比赛 id 去重，新数据覆盖旧数据，旧赛季原样保留。

    previous: data/season/<slug>.json 的内容（或 None）。返回新的档案 dict。
    """
    label = season_label(league, year)
    start = season_start(league, year)
    end = season_start(league, year + 1)
    archive = previous if isinstance(previous, dict) and isinstance(previous.get('seasons'), dict) else {}
    seasons = dict(archive.get('seasons') or {})
    current = seasons.get(label) or {}
    by_id = {m['id']: m for m in current.get('matches') or [] if m.get('id')}
    for m in events or []:
        when = parse_time(m.get('date'))
        if m.get('state') != 'post' or not m.get('result') or not when or not (start <= when < end):
            continue
        by_id[m['id']] = {k: m[k] for k in SEASON_KEYS if k in m}
    matches = sorted(by_id.values(), key=lambda m: parse_time(m['date']))
    seasons[label] = {'year': year, 'league': league, 'league_zh': COMP_ZH.get(league, ''), 'matches': matches}
    return {'v': SCHEMA, 'slug': slug, 'updated': iso_bj(now), 'current': label, 'seasons': seasons}


def points_progress(matches, league):
    """联赛积分走势：[(第几轮, 累计积分)]，只算本联赛的比赛。"""
    total, out = 0, []
    for m in matches:
        if m.get('comp') != league or m.get('result') not in ('W', 'D', 'L'):
            continue
        total += {'W': 3, 'D': 1, 'L': 0}[m['result']]
        out.append((len(out) + 1, total))
    return out


def write_season(slug, league, year, events, now, directory=None):
    directory = Path(directory or DATA_DIR / 'season')
    path = directory / f'{slug}.json'
    archive = merge_season(read_json(path), slug, league, year, events, now)
    write_json(path, archive)
    return archive


def team_row(snap):
    """teams.json 的一行（与第 4.3 节契约一致，首页和 /football/ 读取）。"""
    summary = snap.get('summary') or {}
    nxt = snap.get('live') or snap.get('next')
    row = {
        'slug': snap['slug'], 'id': snap['id'], 'name': snap['name'], 'league': snap.get('league_zh') or snap['league'],
        'rank': summary.get('rank'), 'points': summary.get('points'), 'played': summary.get('played'),
        'form': snap.get('form') or '', 'next': None,
    }
    if nxt:
        row['next'] = {'opponent': nxt['opp']['name'], 'opponent_id': nxt['opp']['id'], 'home': nxt['home'],
                       'kickoff': iso_bj(parse_time(nxt['date'])), 'competition': nxt['comp_zh'],
                       'live': nxt['state'] == 'in'}
    return row


# ==================== 翻译与队徽 ====================
def translate(snapshots, previous_all):
    """新闻标题与摘要译成中文；上一份快照译过的原题直接复用，不重复调用翻译接口。"""
    known = {}
    for snap in previous_all.values():
        for item in snap.get('news') or []:
            if item.get('title_en') and item.get('title') != item.get('title_en'):
                known[item['title_en']] = (item['title'], item.get('summary', ''))
    pending = []
    for snap in snapshots:
        for item in snap['news']:
            if item['title_en'] in known:
                item['title'], item['summary'] = known[item['title_en']]
                item['english'] = False
            else:
                pending.append(item)
    if not pending:
        return
    try:
        from football_news import translate_news
    except ImportError:
        return
    work = [{'title': i['title'], 'summary': i['summary']} for i in pending]
    translate_news(work)
    for item, done in zip(pending, work):
        item['title'] = done.get('title') or item['title']
        item['summary'] = done.get('summary', item['summary'])
        item['english'] = bool(done.get('english'))


def crest_ids(snap):
    ids = {snap['id']}
    for m in (snap.get('recent') or []) + (snap.get('upcoming') or []) + ([snap['live']] if snap.get('live') else []):
        ids.add(m['opp']['id'])
    for row in ((snap.get('table') or {}).get('rows') or []):
        ids.add(row['id'])
    return {i for i in ids if re.fullmatch(r'\d+', i or '')}


def cache_crests(ids, directory=CREST_DIR, size=64):
    """队徽缓存为同源 64px WebP；已有的不再下载，失败的留给页面回退 ESPN CDN。"""
    import urllib.request
    try:
        from PIL import Image
    except ImportError:
        return 0
    directory.mkdir(parents=True, exist_ok=True)
    missing_file = directory / 'missing.json'
    try:
        missing = set(json.loads(missing_file.read_text(encoding='utf-8')))
    except (OSError, ValueError):
        missing = set()
    before = set(missing)
    added = 0
    for tid in sorted(ids):
        target = directory / f'{tid}.webp'
        if target.is_file() or tid in missing:
            continue
        url = f'{fd.ESPN_TEAM_LOGOS}/{tid}.png'
        try:
            req = urllib.request.Request(url, headers={'User-Agent': fd.ESPN_UA})
            with urllib.request.urlopen(req, timeout=15) as r:
                raw = r.read(2_000_000)
            from io import BytesIO
            with Image.open(BytesIO(raw)) as im:
                im = im.convert('RGBA')
                im.thumbnail((size, size), Image.LANCZOS)
                canvas = Image.new('RGBA', (size, size), (0, 0, 0, 0))
                canvas.paste(im, ((size - im.width) // 2, (size - im.height) // 2))
                tmp = target.with_suffix('.tmp')
                canvas.save(tmp, 'WEBP', quality=88, method=6)
                os.replace(tmp, target)
                added += 1
        except Exception as ex:  # noqa: BLE001 队徽只是装饰
            if getattr(ex, 'code', None) == 404:
                missing.add(tid)  # ESPN 没有这支队的队徽：记下来，页面只留占位，不再请求
            print(f'   队徽 {tid} 下载失败，页面回退 ESPN：{type(ex).__name__}')
    if missing != before:
        fd.atomic_write_text(missing_file, json.dumps(sorted(missing, key=int)) + '\n')
    return added


# ==================== 写盘 ====================
def write_json(path, data):
    fd.atomic_write_text(path, json.dumps(data, ensure_ascii=False, indent=1) + '\n')


def read_json(path):
    try:
        return json.loads(Path(path).read_text(encoding='utf-8'))
    except (OSError, ValueError):
        return None


def main(argv=None):
    parser = argparse.ArgumentParser(description='关注球队同源数据快照')
    parser.add_argument('--team', action='append', choices=sorted(PAGE), help='只更新指定球队，可重复')
    parser.add_argument('--no-translate', action='store_true', help='新闻保留英文原题')
    parser.add_argument('--no-crests', action='store_true', help='不下载对手队徽')
    parser.add_argument('--season-only', action='store_true', help='只拉赛程，更新赛季档案 data/season/*.json')
    args = parser.parse_args(argv)
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding='utf-8', errors='replace')
        except AttributeError:
            pass

    names = load_team_names()
    slugs = args.team or list(PAGE)
    previous_all = {slug: read_json(DATA_DIR / f'{slug}.json') or {} for slug in PAGE}
    now = now_bj()
    if args.season_only:
        for slug in slugs:
            cfg = PAGE[slug]
            urls = schedule_urls(cfg['id'], cfg['league'], now.date(), cfg.get('extra', ()))
            payloads, failed = fetch_schedule(urls)
            year = ((previous_all.get(slug) or {}).get('season') or {}).get('year') or season_year(cfg['league'], now.date())
            if failed:
                print(f'{slug}: 赛程拉取失败，赛季档案不变')
                continue
            archive = write_season(slug, cfg['league'], year, merge_events(payloads, cfg['id'], names), now)
            print(f'{slug}: 赛季档案 {archive["current"]} · {len(archive["seasons"][archive["current"]]["matches"])} 场')
        return 0
    fresh = []
    for slug in slugs:
        snap = build_team(slug, previous_all.get(slug), now=now, names=names)
        print(f'{slug}: 下一场 {(snap["next"] or {}).get("date", "无")} · 近况 {snap["form"] or "-"} · '
              f'积分榜 {len((snap["table"] or {}).get("rows", []))} 行 · 球员 {len(snap["squad"])} · '
              f'新闻 {len(snap["news"])}' + (f' · 沿用旧数据 {snap["errors"]}' if snap['errors'] else ''))
        fresh.append(snap)
    if not args.no_translate:
        translate(fresh, previous_all)
    if not args.no_crests:
        added = cache_crests(set().union(*(crest_ids(s) for s in fresh)))
        print(f'新缓存队徽 {added} 个')

    for snap in fresh:
        events = snap.pop('_events', [])
        if events:
            write_season(snap['slug'], snap['league'], snap['season']['year'], events, now)
        write_json(DATA_DIR / f'{snap["slug"]}.json', snap)
        previous_all[snap['slug']] = snap
    rows = [team_row(previous_all[slug]) for slug in PAGE if previous_all.get(slug)]
    write_json(DATA_DIR / 'teams.json', {'v': SCHEMA, 'updated': iso_bj(now), 'teams': rows})
    print(f'写入 {len(fresh)} 队快照与 teams.json → {DATA_DIR}')
    failed = [s['slug'] for s in fresh if {'schedule', 'standings'} <= set(s['errors'])]
    return 1 if failed and len(failed) == len(fresh) else 0


if __name__ == '__main__':
    sys.exit(main())
