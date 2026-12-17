"""
football_daily_v2.py — 足球日报 v8 · 硬新闻版 (2026-12-17)

v8 调整:
- 版式骨架参照 Al Jazeera 硬新闻规范: 栏目色条眉标、紧凑胶囊 (完场/直播/开球时间)、密排标题栈
- 头版: 当期关注队已赛优先, 否则最大的一场; 大号等宽比分、进球时间轴、关键事件、控球分割条与镜像统计
- 比分表按赛事分组, 每行状态胶囊 + 主客队 + 比分, 下挂进球者与红牌
- 要闻一大两小 (无图时排字版), 其余新闻密排; 关注球队一行一队: 排名、积分、近五场、下一场
- 微交互在 source/js/football-daily.js, 只加类名; 减少动态效果与无脚本时内容完整显示
- --lead-event <ESPN id> 仅用于预览指定头版比赛
- 头版附 ESPN 赛后头图与视频集锦 (缩略图落地为同源 WebP, 视频只外链), 进球/红牌挂对应视频
- ESPN 详情 (summary/积分榜) 10 秒超时, 连续失败 3 次即停, 只影响装饰内容, 不阻塞发布

v7 调整:
- 版式改为与博客 dusk 主题一致的报纸版 (参照 awesome-design-md 的 Claude 设计规范):
  宋体标题、等宽比分与时间、细线分隔, 不再内联 FotMob 样式;
  样式在 source/css/magazine.css 的 .fd 段, 跟随主题与夜间模式
- 已赛场次补进球者与分钟、红牌 (ESPN summary); 关注队比赛加控球/射门/射正/角球/阵型
- 关注球队改为一行一队: 联赛排名与积分、近五场、下一场


v6 调整:
- 联赛白名单: 只展示 英超/西甲/意甲/德甲/法甲/沙特联/中超/美职联 + 欧冠/欧联
  + 世界杯/欧洲杯/欧国联/国际友谊赛; 小众联赛 (巴甲/阿甲等) 一律剔除,
  但关注球队参加的任何赛事 (如国王杯) 始终保留
- 沙特联/中超不在 sports_skills 覆盖内, 直采 ESPN scoreboard (ksa.1/chn.1) 补齐
- 关注球队赛程弃用 sports_skills get_team_schedule (数据陈旧: 巴萨返回 0 场,
  西班牙只有 2024 欧洲杯), 改直采 ESPN site API schedule (按联赛+赛季合并)
- 关注球队 9 支: 巴萨/西班牙/曼城/曼联/阿森纳/拜仁/巴黎/科莫/迈阿密,
  卡片可点击跳转 /football/teams/<slug>.html (客户端实时拉取 ESPN 数据)
- 联赛分隔条加大 (24px 联赛徽 + 14px 粗体 + 分隔线), 比赛行队徽加大到 30px

v5 重构:
- 弃用世界杯模式与暗色球场风, 全版改用 FotMob 浅色卡片风 (参照用户截图)
- 休赛期以足坛新闻为主: Sky Sports 足球 RSS (逐条配图, feedparser 直解析)
  + BBC Sport / ESPN FC (文字) + Google News (转会/球队动态)
- 修复: 数据源把已踢完的比赛 (如世界杯决赛 西班牙vs阿根廷) 遗留为 not_started,
  旧逻辑把它当"下一场比赛"展示 — 现在一律要求 开球时间 > 当前时间 才算未赛
- 修复: 关注球队 ESPN ID 失效 (81/78/1593/788 → 83/1068/20232/164)
- 图片: 队徽 ESPN CDN teamlogos/500/{id}.png (浏览器 UA 可直链),
        联赛徽 leaguelogos/500/{lid}.png, 新闻图 Sky enclosure (365dm CDN)
- lazyload 共存: Butterfly 的 post_lazyload 会把所有 img 改写为 1x1 占位 + data-lazy-src,
        由 vanilla-lazyload 滚动触发回载; fm 图片必须 loading="eager" — 原生 lazy 会让
        浏览器延迟发请求, 快滚时被 vanilla-lazyload 的 cancel_on_exit 取消, 大图永远空白
- 比赛覆盖: get_daily_schedule 合并关注球队当/昨日比赛 (MLS 等不在 daily 接口的赛事)

输出:
- 早报: source/_posts/football-morning-YYYY-MM-DD.md
- 晚报: source/_posts/football-evening-YYYY-MM-DD.md
- 同时备份到 D:/WorkBuddy-Outputs/Football-Daily/

用法:
  python football_daily_v2.py morning
  python football_daily_v2.py evening
  python football_daily_v2.py morning --preview
  python football_daily_v2.py evening --preview --lead-event 401938080
  python football_daily_v2.py --archive-only
"""

import sys
import os
import re
import json
import html as _html
import argparse
import subprocess
import socket
import tempfile
import unicodedata
from datetime import date, datetime, timezone, timedelta
from pathlib import Path
from football_news import allowed_image, news_thumbnails, translate_news

# feedparser 走 urllib, 默认无 socket 超时 — 慢/半开 RSS 源会挂死整个日报作业。
# _espn_get/call_skill 已各自限流 (20s/45s), 这里全局兜底覆盖 RSS 路径。
socket.setdefaulttimeout(20)


def atomic_write_text(path, content):
    """原子写: 先写同目录临时文件再 os.replace (Windows/POSIX 均原子),
    防止生成中途崩溃 (CI cancel/OOM) 留下截断/空文件被自动 commit 上线。"""
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp = tempfile.mkstemp(dir=str(path.parent), suffix='.tmp')
    try:
        with os.fdopen(fd, 'w', encoding='utf-8', newline='') as f:
            f.write(content)
        os.replace(tmp, path)
    except BaseException:
        try:
            os.unlink(tmp)
        except OSError:
            pass
        raise

# ==================== 路径配置 ====================
SCRIPT_DIR = Path(__file__).parent.resolve()
BLOG_ROOT = SCRIPT_DIR.parent
POSTS_DIR = Path(os.environ.get('POSTS_DIR', BLOG_ROOT / 'source' / '_posts'))
# 本地备份目录: BACKUP_DIR 环境变量可配; 目录不可建 (CI / 无 D 盘机器) 时静默跳过备份
D = Path(os.environ.get('BACKUP_DIR', 'D:/WorkBuddy-Outputs/Football-Daily'))
try:
    D.mkdir(parents=True, exist_ok=True)
except OSError:
    D = None

# 北京时间
BJ = timezone(timedelta(hours=8))

# 关注球队队徽已随站点本地托管，避免 CDN 失败或 lazyload 造成空白。
LOCAL_TEAM_LOGOS = '/football/assets/logos'
ESPN_TEAM_LOGOS = 'https://a.espncdn.com/i/teamlogos/soccer/500'
ESPN_LEAGUE_LOGO = 'https://a.espncdn.com/i/leaguelogos/soccer/500'

# ==================== 关注球队 (ESPN team IDs, 2026-07 逐一实测) ====================
# slug = /football/teams/<slug>.html 球队详情页
# espn = 直采赛程的 (联赛 slug, 赛季年份) 组合; 欧洲球队带欧冠, 赛季跨年用当年
FOLLOWED_TEAMS = {
    '83':    {'name': '巴塞罗那',    'slug': 'barcelona', 'color': '#A50044', 'color2': '#004D98',
              'espn': [('esp.1', '2025'), ('esp.1', '2026'), ('uefa.champions', '2025'), ('uefa.champions', '2026'),
                       ('esp.copa_del_rey', '2025'), ('esp.copa_del_rey', '2026')]},
    '164':   {'name': '西班牙',      'slug': 'spain',     'color': '#B31B1B', 'color2': '#6E0B0B',
              'espn': [('fifa.world', '2026'), ('uefa.nations', '2026'), ('fifa.friendly', '2026')]},
    '382':   {'name': '曼城',        'slug': 'mancity',   'color': '#6CABDD', 'color2': '#1C2C5B',
              'espn': [('eng.1', '2025'), ('eng.1', '2026'), ('uefa.champions', '2025'), ('uefa.champions', '2026'),
                       ('eng.fa', '2025'), ('eng.fa', '2026'), ('eng.league_cup', '2026')]},
    '360':   {'name': '曼联',        'slug': 'manutd',    'color': '#DA291C', 'color2': '#7A0D06',
              'espn': [('eng.1', '2025'), ('eng.1', '2026'),
                       ('eng.fa', '2025'), ('eng.fa', '2026'), ('eng.league_cup', '2026')]},
    '359':   {'name': '阿森纳',      'slug': 'arsenal',   'color': '#EF0107', 'color2': '#8F0000',
              'espn': [('eng.1', '2025'), ('eng.1', '2026'), ('uefa.champions', '2025'), ('uefa.champions', '2026'),
                       ('eng.fa', '2025'), ('eng.fa', '2026'), ('eng.league_cup', '2026')]},
    '132':   {'name': '拜仁慕尼黑',  'slug': 'bayern',    'color': '#DC052D', 'color2': '#7A0219',
              'espn': [('ger.1', '2025'), ('ger.1', '2026'), ('uefa.champions', '2025'), ('uefa.champions', '2026'),
                       ('ger.dfb_pokal', '2025'), ('ger.dfb_pokal', '2026')]},
    '160':   {'name': '巴黎圣日耳曼', 'slug': 'psg',       'color': '#004170', 'color2': '#001829',
              'espn': [('fra.1', '2025'), ('fra.1', '2026'), ('uefa.champions', '2025'), ('uefa.champions', '2026'),
                       ('fra.coupe_de_france', '2025'), ('fra.coupe_de_france', '2026')]},
    '2572':  {'name': '科莫',        'slug': 'como',      'color': '#005DAA', 'color2': '#002C52',
              'espn': [('ita.1', '2025'), ('ita.1', '2026'),
                       ('ita.coppa_italia', '2025'), ('ita.coppa_italia', '2026')]},
    '20232': {'name': '迈阿密国际',  'slug': 'miami',     'color': '#E77FAE', 'color2': '#8A2B56',
              'espn': [('usa.1', '2026'), ('usa.1', '2025')]},
}

# 关注球队新闻关键词 (英文标题匹配, 词边界)
TEAM_KEYWORDS = {
    '83': r'barcelona|barca|barça|flick',
    '164': r'spain|la roja|de la fuente',
    '382': r'man city|manchester city|guardiola',
    '360': r'man utd|man united|manchester united|old trafford',
    '359': r'arsenal|arteta|gunners',
    '132': r'bayern|kompany',
    '160': r'psg|paris saint-germain|paris st-germain|luis enrique',
    '2572': r'\bcomo\b|fabregas|fàbregas',
    '20232': r'inter miami|messi',
}
_FOLLOWED_RE = re.compile(r'\b(?:' + '|'.join(TEAM_KEYWORDS.values()) + r')\b', re.IGNORECASE)

# 赛事 id -> (中文名, ESPN 联赛徽标 id 或 None); 徽标 id 均已实测
COMP_MAP = {
    'premier-league':           ('英超', 23),
    'eng.1':                    ('英超', 23),
    'la-liga':                  ('西甲', 15),
    'esp.1':                    ('西甲', 15),
    'serie-a':                  ('意甲', 12),
    'ita.1':                    ('意甲', 12),
    'bundesliga':               ('德甲', 10),
    'ger.1':                    ('德甲', 10),
    'ligue-1':                  ('法甲', 9),
    'fra.1':                    ('法甲', 9),
    'mls':                      ('美职联', 19),
    'usa.1':                    ('美职联', 19),
    'champions-league':         ('欧冠', 2),
    'uefa.champions':           ('欧冠', 2),
    'uefa.champions-league':    ('欧冠', 2),
    'europa-league':            ('欧联', 2310),
    'uefa.europa':              ('欧联', 2310),
    'world-cup':                ('世界杯', 4),
    'fifa.world':               ('世界杯', 4),
    'european-championship':    ('欧洲杯', 74),
    'uefa.euro':                ('欧洲杯', 74),
    'uefa.nations':             ('欧国联', 2395),
    'international-friendly':   ('国际友谊赛', None),
    'fifa.friendly':            ('国际友谊赛', None),
    'saudi-pro-league':         ('沙特联', 2488),
    'chinese-super-league':     ('中超', 2350),
    # 仅显示名映射 (关注队参加时才出现, 不在白名单)
    'copa-del-rey':             ('国王杯', None),
    'esp.copa_del_rey':         ('国王杯', None),
    'fa-cup':                   ('足总杯', None),
    'eng.fa':                   ('足总杯', None),
    'ger.dfb_pokal':            ('德国杯', None),
    'fra.coupe_de_france':      ('法国杯', None),
    'ita.coppa_italia':         ('意大利杯', None),
    'club-world-cup':           ('世俱杯', None),
    'conference-league':        ('欧协联', None),
    'uefa.europa.conf':         ('欧协联', None),
    'eng.league_cup':           ('联赛杯', None),
}

# 主流赛事白名单 — 小众联赛 (巴甲/阿甲/英冠等) 一律不进日报
MAIN_COMPS = frozenset((
    'premier-league', 'eng.1', 'la-liga', 'esp.1', 'serie-a', 'ita.1',
    'bundesliga', 'ger.1', 'ligue-1', 'fra.1',
    'mls', 'usa.1', 'saudi-pro-league', 'chinese-super-league',
    'champions-league', 'uefa.champions', 'uefa.champions-league',
    'europa-league', 'uefa.europa', 'uefa.europa.conf',
    'eng.league_cup', 'eng.fa', 'esp.copa_del_rey', 'ita.coppa_italia',
    'ger.dfb_pokal', 'fra.coupe_de_france',
    'world-cup', 'fifa.world', 'european-championship', 'uefa.euro',
    'uefa.nations', 'international-friendly', 'fifa.friendly',
))

# 比赛分组展示顺序 (按白名单优先级)
COMP_ORDER = [
    'premier-league', 'la-liga', 'serie-a', 'bundesliga', 'ligue-1',
    'saudi-pro-league', 'chinese-super-league', 'mls',
    'champions-league', 'europa-league', 'uefa.europa.conf',
    'eng.league_cup', 'eng.fa', 'esp.copa_del_rey', 'ita.coppa_italia',
    'ger.dfb_pokal', 'fra.coupe_de_france',
    'world-cup', 'european-championship', 'uefa.nations', 'international-friendly',
]

# ESPN slug 别名 -> COMP_ORDER 规范名 (分组排序前归一化, 否则别名组沉底)
CID_CANON = {
    'eng.1': 'premier-league', 'esp.1': 'la-liga', 'ita.1': 'serie-a',
    'ger.1': 'bundesliga', 'fra.1': 'ligue-1', 'usa.1': 'mls',
    'uefa.champions': 'champions-league', 'uefa.champions-league': 'champions-league',
    'uefa.europa': 'europa-league', 'fifa.world': 'world-cup',
    'uefa.euro': 'european-championship', 'fifa.friendly': 'international-friendly',
}

# 沙特联/中超不在 sports_skills daily 覆盖内, 直采 ESPN scoreboard 补齐
EXTRA_LEAGUES = [
    ('ksa.1', 'saudi-pro-league', '沙特联'),
    ('chn.1', 'chinese-super-league', '中超'),
    # 杯赛与欧战: sports_skills daily 不含, 漏掉联赛杯八强这类焦点战
    ('uefa.champions', 'uefa.champions', '欧冠'),
    ('uefa.europa', 'uefa.europa', '欧联'),
    ('uefa.europa.conf', 'uefa.europa.conf', '欧协联'),
    ('eng.league_cup', 'eng.league_cup', '联赛杯'),
    ('eng.fa', 'eng.fa', '足总杯'),
    ('esp.copa_del_rey', 'esp.copa_del_rey', '国王杯'),
    ('ita.coppa_italia', 'ita.coppa_italia', '意大利杯'),
    ('ger.dfb_pokal', 'ger.dfb_pokal', '德国杯'),
    ('fra.coupe_de_france', 'fra.coupe_de_france', '法国杯'),
]
ESPN_UA = ('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 '
           '(KHTML, like Gecko) Chrome/126.0 Safari/537.36')

# RSS 源 (Sky/BBC/ESPN 均走 feedparser 直解析拿配图; Google News 仅作转会文字补充)
RSS_FEEDS = [
    ('BBC Sport', 'https://feeds.bbci.co.uk/sport/football/rss.xml'),
    ('ESPN FC',   'https://www.espn.com/espn/rss/soccer/news'),
]
SKY_FOOTBALL_RSS = 'https://www.skysports.com/rss/11095'  # 足球频道, 逐条带 enclosure 图

# 明显非足球的内容
NON_FOOTBALL_HINTS = [
    'cricket', 'the hundred', 'nfl', 'tennis', 'rugby', 'golf', 'boxing',
    'darts', 'formula', 'grand prix', 'motogp', 'basketball', 'nba',
    'baseball', 'mlb', 'nhl', 'hockey', 'athletics', 'cycling', 'snooker',
    'ufc', 'wwe', 'fury', 'usyk', 'commonwealth',
]

# ==================== 工具函数 ====================
def esc(s):
    return _html.escape(str(s or ''), quote=True)

def safe_url(url, fallback=''):
    """外部链接与图片只接受 http(s) 或站内绝对路径, 挡住 javascript: 等协议。"""
    url = str(url or '').strip()
    if re.match(r'https?://[^\s/]', url, flags=re.I) or (url.startswith('/') and not url.startswith('//')):
        return url
    return fallback

def now_bj():
    return datetime.now(BJ)

def resolve_report_date(edition, now=None):
    """返回统一的北京刊期日期。

    Actions 整点排队可能把晚报拖到次日凌晨；00:00–05:59 的晚报仍归属
    前一北京日，避免在早报之前生成"次日晚报"。now 仅供确定性测试注入。
    """
    current = now or now_bj()
    if current.tzinfo is None:
        current = current.replace(tzinfo=BJ)
    else:
        current = current.astimezone(BJ)
    target = current.date()
    if edition == 'evening' and current.hour < 6:
        target -= timedelta(days=1)
    return target

def resolve_scheduled_date(edition, created_at):
    """用 GitHub 运行创建时间回推到最近一次同刊期定时点。"""
    created = created_at.astimezone(BJ)
    hour, minute = (6, 23) if edition == 'morning' else (18, 17)
    slot = created.replace(hour=hour, minute=minute, second=0, microsecond=0)
    if slot > created:
        slot -= timedelta(days=1)
    return slot.date()

def bj_date_str(offset=0, target_date=None):
    base = target_date if target_date is not None else now_bj().date()
    if isinstance(base, datetime):
        base = base.date()
    return (base + timedelta(days=offset)).strftime('%Y-%m-%d')

def bj_date_cn(target_date=None):
    d = target_date if target_date is not None else now_bj().date()
    if isinstance(d, datetime):
        d = d.date()
    # Python weekday(): 周一=0 ... 周日=6
    weekdays = ['一', '二', '三', '四', '五', '六', '日']
    return f"{d.year}年{d.month}月{d.day}日 星期{weekdays[d.weekday()]}"

def parse_dt(utc_str):
    """ISO 时间 -> 北京 datetime (失败返回 None)"""
    if not utc_str:
        return None
    try:
        return datetime.fromisoformat(str(utc_str).replace('Z', '+00:00')).astimezone(BJ)
    except Exception:
        return None

def parse_pub_date(item):
    """新闻时间: 兼容 published_iso (ISO) 与 published (RFC822), 返回北京 datetime 或 None"""
    iso = item.get('published_iso') or ''
    dt = parse_dt(iso)
    if dt:
        return dt
    raw = item.get('published') or item.get('pub_date') or ''
    if raw:
        try:
            from email.utils import parsedate_to_datetime
            return parsedate_to_datetime(raw).astimezone(BJ)
        except Exception:
            return None
    return None

def bj_time_str(utc_str):
    dt = parse_dt(utc_str)
    return dt.strftime('%H:%M') if dt else '?'


# ==================== 比赛状态判定 ====================
CLOSED_STATUSES = {'closed', 'finished', 'final', 'status_final', 'full-time', 'ft'}
# 延期/取消/中断: 不算未赛也不算 live, 直接不展示 (sports_skills ESPN_STATUS_MAP 会产出这些状态)
EXCLUDED_STATUSES = {'postponed', 'cancelled', 'canceled', 'suspended'}

def is_excluded(m):
    return str(m.get('status', '')).lower() in EXCLUDED_STATUSES

def is_closed(m):
    return str(m.get('status', '')).lower() in CLOSED_STATUSES

def is_future(m):
    """真正未开球: 非已结束 且 开球时间晚于现在 (5 分钟宽限)。
    数据源会把已踢完的比赛遗留为 not_started (如世界杯决赛), 必须按时间过滤。"""
    if is_closed(m) or is_excluded(m):
        return False
    dt = parse_dt(m.get('start_time'))
    if not dt:
        return False
    return dt > now_bj() - timedelta(minutes=5)

def is_live(m):
    """已开球但未标记结束: 开球时间在 3 小时内"""
    if is_closed(m) or is_excluded(m):
        return False
    dt = parse_dt(m.get('start_time'))
    if not dt:
        return False
    now = now_bj()
    return dt - timedelta(minutes=5) <= now <= dt + timedelta(hours=3)

def match_bj_date(m):
    dt = parse_dt(m.get('start_time'))
    return dt.strftime('%Y-%m-%d') if dt else ''

# ==================== CLI 调用 (sports-skills) ====================
def call_skill(*args):
    """调用 sports-skills CLI 并解析 JSON"""
    python_candidates = ['python3', 'python', sys.executable]
    for py in python_candidates:
        cmd = [py, '-m', 'sports_skills', *args]
        try:
            # sports_skills 输出为 UTF-8; Windows 默认 gbk 解码会乱码甚至崩溃, 强制 UTF-8
            result = subprocess.run(cmd, capture_output=True, text=True, timeout=45,
                                    encoding='utf-8', errors='replace')
            if result.returncode == 0 and result.stdout.strip():
                return json.loads(result.stdout)
        except (FileNotFoundError, json.JSONDecodeError, subprocess.TimeoutExpired):
            continue
        except Exception:
            continue
    return None

def safe(d, *keys, default=None):
    for k in keys:
        if isinstance(d, dict):
            d = d.get(k)
        else:
            return default
        if d is None:
            return default
    return d

# ==================== 数据采集: 比赛 ====================
def get_daily_matches(date_str=None):
    """指定日期的赛程 (所有覆盖赛事); 默认今天"""
    args = ['football', 'get_daily_schedule']
    if date_str:
        args.append(f'--date={date_str}')
    data = call_skill(*args)
    if (not data or not data.get('status')) and date_str:
        # 指定日期失败时不能回退成"今天" — 会把错误日期的比赛混进昨/明日桶
        print(f'   ⚠️ daily 接口未返回 {date_str} 赛程, 该日期按空处理')
        return []
    return safe(data, 'data', 'events', default=[]) or []

# ==================== 数据采集: ESPN 直采 (球队赛程 + 沙特联/中超) ====================
def validate_espn_api_url(url):
    """仅允许 ESPN 公共 API 的 HTTP(S) 地址，拒绝凭据与非 API 主机。"""
    import urllib.parse
    parsed = urllib.parse.urlparse(url)
    host = (parsed.hostname or '').lower().rstrip('.')
    if parsed.scheme not in ('http', 'https') or host not in ('site.api.espn.com', 'site.web.api.espn.com'):
        raise ValueError('拒绝非 ESPN API 请求地址')
    if parsed.username or parsed.password:
        raise ValueError('ESPN API URL 不得内嵌凭据')


def _espn_get(url, timeout=20):
    """ESPN site API GET -> dict (失败返回 None); 必须带浏览器 UA。"""
    import urllib.request
    validate_espn_api_url(url)
    try:
        req = urllib.request.Request(url, headers={'User-Agent': ESPN_UA})
        with urllib.request.urlopen(req, timeout=timeout) as r:
            data = json.loads(r.read().decode('utf-8', 'replace'))
            return data if isinstance(data, dict) else None
    except Exception:
        return None


# 单场 summary 与积分榜只用于装饰: 短超时, 连续失败 3 次后本次运行不再请求, 不拖住发布
EXTRA_TIMEOUT = 10
EXTRA_FAIL_LIMIT = 3
_extra_state = {'fails': 0}


def _espn_extra(url):
    if _extra_state['fails'] >= EXTRA_FAIL_LIMIT:
        return None
    data = _espn_get(url, timeout=EXTRA_TIMEOUT)
    _extra_state['fails'] = 0 if data else _extra_state['fails'] + 1
    if _extra_state['fails'] == EXTRA_FAIL_LIMIT:
        print('   ⚠️ ESPN 详情接口连续失败, 本期不再拉取进球者、统计与积分榜')
    return data

def _espn_score(v):
    """score 字段兼容: {$ref,value,displayValue} / 数字字符串 / 数字 / None"""
    if v is None:
        return None
    if isinstance(v, dict):
        v = v.get('value')
    try:
        return int(float(v))
    except (TypeError, ValueError):
        return None

def normalize_espn_event(e, comp_id, comp_name):
    """ESPN site API 事件 -> 与 sports_skills 一致的内部结构。
    status: scoreboard 在顶层 e.status, schedule 在 competitions[0].status"""
    comp0 = (e.get('competitions') or [{}])[0]
    if not isinstance(comp0, dict):
        comp0 = {}
    st_holder = e.get('status') or comp0.get('status') or {}
    # 脏数据防御: 个别负载 status/type 可能是字符串而非 dict
    if not isinstance(st_holder, dict):
        st_holder = {}
    st = st_holder.get('type') or {}
    if not isinstance(st, dict):
        st = {}
    st_name = str(st.get('name') or '').upper()
    if st.get('completed'):
        status = 'closed'
    elif st.get('state') == 'in':
        status = 'in_progress'
    elif 'POSTPONED' in st_name:
        status = 'postponed'
    elif 'CANCEL' in st_name:
        status = 'cancelled'
    elif 'SUSPEND' in st_name:
        status = 'suspended'
    else:
        status = 'not_started'
    competitors = []
    scores = {}
    for c in comp0.get('competitors') or []:
        t = c.get('team') or {}
        sc = _espn_score(c.get('score'))
        if not st.get('completed') and st.get('state') != 'in':
            sc = None
        qualifier = c.get('homeAway') or ''
        competitors.append({
            'team': {
                'id': str(t.get('id') or ''),
                'name': t.get('displayName') or t.get('name') or '?',
                'short_name': t.get('shortDisplayName') or t.get('displayName') or '?',
                'abbreviation': t.get('abbreviation') or '',
            },
            'qualifier': qualifier,
            'score': sc,
        })
        if qualifier in ('home', 'away'):
            scores[qualifier] = sc
    # 主队排前 (sports_skills 约定 competitors[0]=home)
    competitors.sort(key=lambda c: 0 if c['qualifier'] == 'home' else 1)
    return {
        'id': str(e.get('id') or comp0.get('id') or ''),
        'status': status,
        'start_time': e.get('date') or '',
        'competition': {'id': comp_id, 'name': comp_name},
        'competitors': competitors,
        'scores': scores,
    }

def espn_season(league, today=None):
    """ESPN 赛季参数: 欧洲俱乐部赛事 7 月 1 日起算 (2026-27 赛季 = 2026), MLS 与国家队用自然年。"""
    today = today or now_bj().date()
    if league.startswith(('usa.', 'fifa.', 'uefa.nations', 'uefa.euro')):
        return today.year
    return today.year if today.month >= 7 else today.year - 1

def get_team_events(team_id):
    """球队赛程直采 ESPN site API (sports_skills get_team_schedule 数据陈旧已弃用)。
    schedule 默认只返回已赛场次, 未赛要另拉 fixture=true; 赛季按日期计算, 不写死年份。
    取本赛季与上赛季的已赛 (新赛季初也能凑满近 5 场) + 本赛季的未赛。"""
    info = FOLLOWED_TEAMS.get(str(team_id)) or {}
    leagues = list(dict.fromkeys(league for league, _ in info.get('espn', [])))
    out, seen = [], set()
    for league in leagues:
        season = espn_season(league)
        base = (f'https://site.api.espn.com/apis/site/v2/sports/soccer/{league}'
                f'/teams/{team_id}/schedule')
        for query in (f'season={season}', f'season={season - 1}', f'season={season}&fixture=true'):
            data = _espn_get(f'{base}?{query}')
            for e in (data or {}).get('events') or []:
                try:
                    lg = e.get('league') or {}
                    cid = lg.get('slug') or league
                    cname = lg.get('name') or league
                    m = normalize_espn_event(e, cid, cname)
                    if m['id'] and m['id'] not in seen:
                        seen.add(m['id'])
                        out.append(m)
                except Exception as ex:
                    print(f'   ⚠️ 球队 {team_id} 单条赛程解析失败, 已跳过: {ex}')
    return out

def get_extra_league_events(bj_dates):
    """沙特联/中超: ESPN scoreboard 直采。bj_dates 为北京日期列表 (YYYY-MM-DD);
    每个北京日横跨 UTC 两天 (16:00→16:00), 前后各多拉一天兜底, 靠北京时间重新分桶。"""
    utc_dates = set()
    for ds in bj_dates:
        d = datetime.strptime(ds, '%Y-%m-%d')
        for off in (-1, 0, 1):
            utc_dates.add((d + timedelta(days=off)).strftime('%Y%m%d'))
    out = []
    for slug, cid, cname in EXTRA_LEAGUES:
        for ymd in sorted(utc_dates):
            data = _espn_get(f'https://site.api.espn.com/apis/site/v2/sports/soccer/{slug}'
                             f'/scoreboard?dates={ymd}&limit=200')
            for e in (data or {}).get('events') or []:
                try:
                    out.append(normalize_espn_event(e, cid, cname))
                except Exception as ex:
                    print(f'   ⚠️ {cname} 单条赛程解析失败, 已跳过: {ex}')
    return out

def involves_followed(m):
    """比赛是否有关注球队参与"""
    return any(str(safe(c, 'team', 'id', default='')) in FOLLOWED_TEAMS
               for c in m.get('competitors', []))

def is_main_match(m):
    """主流赛事白名单过滤; 关注球队参加的任何赛事 (国王杯等) 始终保留"""
    cid = (m.get('competition') or {}).get('id') or ''
    return cid in MAIN_COMPS or involves_followed(m)

# ==================== 数据采集: 新闻 ====================
def get_sky_football_news(limit=14):
    """Sky Sports 足球 RSS — feedparser 直解析, 逐条带 enclosure 配图"""
    try:
        import feedparser
    except ImportError:
        return []
    try:
        f = feedparser.parse(SKY_FOOTBALL_RSS)
    except Exception:
        return []
    items = []
    for e in f.entries:
        img = ''
        for enc in getattr(e, 'enclosures', []) or []:
            href = enc.get('href', '') or enc.get('url', '')
            if href:
                img = href
                break
        items.append({
            'title': e.get('title', ''),
            'link': e.get('link', '#'),
            'source': 'Sky Sports',
            'published': e.get('published', ''),
            'published_iso': '',
            'image': img,
            'summary': _html.unescape(re.sub(r'<[^>]+>', '', e.get('summary', '') or '')).strip()[:250],
        })
    return items[:limit]

def get_news_rss(feed_url, source_name, limit=6):
    """RSS 新闻直解析 (feedparser), 提取 enclosure/media_content 配图。

    v6.2: 弃用 sports_skills news.fetch_feed (它丢图), 改走 feedparser 直解析,
    与 get_sky_football_news 一致 — BBC Sport / ESPN FC 的 RSS 均逐条带配图。
    """
    try:
        import feedparser
    except ImportError:
        return []
    try:
        f = feedparser.parse(feed_url)
    except Exception:
        return []
    items = []
    for e in f.entries:
        img = ''
        for enc in getattr(e, 'enclosures', []) or []:
            href = enc.get('href', '') or enc.get('url', '')
            if href:
                img = href
                break
        if not img:
            media = e.get('media_content', []) or e.get('media_thumbnail', []) or []
            if media and media[0].get('url'):
                img = media[0]['url']
        if not img:
            for l in e.get('links', []) or []:
                if 'image' in (l.get('type', '') or ''):
                    img = l.get('href', '')
                    break
        items.append({
            'title': e.get('title', ''),
            'link': e.get('link', '#'),
            'source': source_name,
            'published': e.get('published', ''),
            'published_iso': '',
            'image': img,
            'summary': _html.unescape(re.sub(r'<[^>]+>', '', e.get('summary', '') or '')).strip()[:250],
        })
    return items[:limit]

# ==================== 新闻清洗 ====================
import re as _re

def norm_title(t):
    """标题归一化 (去重: 大小写/标点/空格不敏感)"""
    return _re.sub(r'[^a-z0-9一-鿿]+', '', (t or '').lower())

def is_football_news(item):
    """按标题+链接剔除明显非足球的新闻"""
    text = f"{item.get('title', '')} {item.get('link', '') or item.get('url', '')}".lower()
    return not any(h in text for h in NON_FOOTBALL_HINTS)

_TRANSFER_PATTERN = _re.compile(
    r'transfer|sign(s|ed|ing)?\b|deal\b|rumou?r|bid\b|clause|loan\b|swoop|'
    r'medical|free agent|contract|exit\b|move\b|snap up|join(s|ed)?\b|转会|签约|加盟|官宣',
    _re.IGNORECASE)

_LIVE_PATTERN = _re.compile(r'\bLIVE!|\blive\b:|^[\w .\'-]{2,30} latest:|\bas it happened\b', _re.IGNORECASE)

def is_live_blog(item):
    """直播贴/滚动更新页: 读到时早已过时, 不做头条"""
    link = (item.get('link') or '').lower()
    return bool(_LIVE_PATTERN.search(item.get('title') or '')) or '/live/' in link or '/live-blog/' in link

def is_followed_news(item):
    return bool(_FOLLOWED_RE.search(item.get('title') or ''))

def is_transfer_news(item):
    return bool(_TRANSFER_PATTERN.search(item.get('title', '') or ''))

def split_news_title(item):
    """Google News 标题常带 ' - 来源' 后缀, 拆出来源并清洗标题"""
    title = (item.get('title', '') or '').strip()
    source = (item.get('source', '') or '').strip()
    if ' - ' in title:
        head, _, tail = title.rpartition(' - ')
        if head and 0 < len(tail) <= 30:
            title = head.strip()
            if not source:
                source = tail.strip()
    return title, source

def news_fresh(item, max_days=5):
    """剔除过旧新闻 (无法解析时间则保留)"""
    dt = parse_pub_date(item)
    if not dt:
        return True
    return (now_bj() - dt) <= timedelta(days=max_days)

def dedup_news(items):
    seen, out = set(), []
    for it in items:
        t, s = split_news_title(it)
        if not t:
            continue
        key = norm_title(t)
        if not key or key in seen:
            continue
        seen.add(key)
        it = dict(it)
        it['title'], it['source'] = t, s
        out.append(it)
    return out

# ==================== 渲染: 通用 ====================
def team_logo(tid):
    tid = str(tid or '')
    if not re.fullmatch(r'[0-9]+', tid):
        return f'{LOCAL_TEAM_LOGOS}/_fallback.png'
    directory = LOCAL_TEAM_LOGOS if tid in FOLLOWED_TEAMS else ESPN_TEAM_LOGOS
    return f'{directory}/{tid}.png'


def crest(team_id, abbr='', cls='fd-crest'):
    """队徽: 加载失败时露出缩写占位, 不留破图。"""
    code = esc((abbr or '?').strip().upper()[:3] or '?')
    img = ''
    if team_id:
        img = (f'<img src="{team_logo(team_id)}" referrerpolicy="no-referrer" alt="" '
               f'loading="lazy" onerror="this.remove()">')
    return f'<span class="{cls}" aria-hidden="true"><span>{code}</span>{img}</span>'


def comp_display(m):
    """赛事显示名 + 联赛徽标 id (可能为 None)"""
    comp = m.get('competition') or {}
    cid = comp.get('id', '') or ''
    name = comp.get('name', '') or '其他'
    if cid in COMP_MAP:
        cn, lid = COMP_MAP[cid]
        return cn, lid
    return name, None


def news_meta_html(item):
    """来源 + 绝对时间 (相对时间在构建时算定, 隔天再读就失真)"""
    _, source = split_news_title(item)
    dt = parse_pub_date(item)
    bits = []
    if source:
        bits.append(f'<span>{esc(source)}</span>')
    if dt:
        bits.append(f'<time>{dt.month:02d}.{dt.day:02d} {dt.strftime("%H:%M")}</time>')
    if item.get('english'):
        bits.append('<span class="fd-en">英文原文</span>')
    return f'<span class="fd-meta">{"".join(bits)}</span>'


# ==================== 比赛详情 (ESPN summary) ====================
_SUMMARY_CACHE = {}


def short_player(name):
    """球员名缩成姓: 'Víctor Muñoz' -> 'Muñoz'; 单名原样。"""
    parts = (name or '').split()
    if len(parts) <= 1:
        return name or ''
    particles = {'de', 'da', 'van', 'von', 'der', 'del', 'dos', 'di', 'la', 'le', 'mac', 'ten'}
    out = [parts[-1]]
    for p in reversed(parts[:-1]):
        if p.lower() in particles:
            out.insert(0, p)
        else:
            break
    return ' '.join(out)


def _minute_value(text):
    """"45'+3'" -> (45, 3); 无法解析时 (None, 0)。"""
    nums = [int(n) for n in re.findall(r'\d+', text or '')]
    if not nums:
        return None, 0
    return nums[0], (nums[1] if len(nums) > 1 else 0)


ROUND_CN = (
    ('round of 64', '64 强'), ('round of 32', '32 强'), ('round of 16', '16 强'),
    ('quarterfinal', '四分之一决赛'), ('quarter-final', '四分之一决赛'),
    ('semifinal', '半决赛'), ('semi-final', '半决赛'), ('third place', '季军赛'),
    ('final', '决赛'), ('league phase', '联赛阶段'), ('group stage', '小组赛'),
    ('knockout round playoffs', '附加赛'), ('playoff', '附加赛'),
)


def round_cn(season_name):
    """'2026-27 Spanish Copa del Rey, Round of 32' -> '32 强'; 联赛轮次不显示。"""
    tail = (season_name or '').rsplit(',', 1)[-1].strip().lower() if ',' in (season_name or '') else ''
    for key, cn in ROUND_CN:
        if key in tail:
            return cn
    return ''


def get_match_summary(eid):
    """进球者 / 红黄牌 / 技术统计 / 阵型 / 场馆 / 图片与视频。接口失败或结构异常时返回 None, 比赛行照常渲染。"""
    eid = str(eid or '')
    if not eid.isdigit():
        return None
    if eid in _SUMMARY_CACHE:
        return _SUMMARY_CACHE[eid]
    data = _espn_extra(f'https://site.api.espn.com/apis/site/v2/sports/soccer/all/summary?event={eid}')
    out = None
    if data:
        try:
            out = parse_summary(data)
        except Exception as ex:  # ESPN 偶发脏数据: 只丢掉这一场的详情
            print(f'   ⚠️ 比赛 {eid} 详情解析失败, 已跳过: {type(ex).__name__}')
    _SUMMARY_CACHE[eid] = out
    return out


def parse_summary(data):
    side = {}
    header = (data.get('header') or {})
    comp0 = ((header.get('competitions') or [{}])[0]) or {}
    shootout = {}
    for c in comp0.get('competitors') or []:
        try:
            side[str(c['team']['id'])] = c.get('homeAway')
        except (KeyError, TypeError):
            continue
        if c.get('shootoutScore') is not None:
            shootout[c.get('homeAway')] = c.get('shootoutScore')
    status_type = (comp0.get('status') or {}).get('type') or {}
    out = {'goals': {'home': [], 'away': []}, 'reds': {'home': [], 'away': []},
           'events': [], 'stats': {}, 'formation': {},
           'status': str(status_type.get('name') or ''),
           'round': round_cn((header.get('season') or {}).get('name')),
           'venue': ((data.get('gameInfo') or {}).get('venue') or {}).get('fullName') or '',
           'shootout': shootout if len(shootout) == 2 else {},
           'photo': summary_photo(data), 'clips': summary_clips(data)}
    for k in data.get('keyEvents') or []:
        kind = str((k.get('type') or {}).get('type') or '')
        team = side.get(str((k.get('team') or {}).get('id') or ''))
        people = [(p.get('athlete') or {}).get('displayName', '') for p in k.get('participants') or []]
        minute = str((k.get('clock') or {}).get('displayValue') or '')
        if team not in ('home', 'away') or not people or not people[0] or k.get('shootout'):
            continue
        base, extra = _minute_value(minute)
        event = {'side': team, 'minute': minute, 'base': base, 'extra': extra,
                 'player': people[0], 'assist': ''}
        if k.get('scoringPlay'):
            mark = '点' if 'penalty' in kind else '乌' if 'own' in kind else ''
            out['goals'][team].append((short_player(people[0]), minute, mark))
            event.update(kind='goal', mark=mark, assist=people[1] if len(people) > 1 and not mark else '')
        elif kind == 'red-card' or 'second-yellow' in kind:
            out['reds'][team].append((short_player(people[0]), minute))
            event.update(kind='red', mark='两黄' if 'second-yellow' in kind else '')
        elif kind == 'yellow-card':
            event.update(kind='yellow', mark='')
        else:
            continue
        out['events'].append(event)
    wanted = ('possessionPct', 'totalShots', 'shotsOnTarget', 'wonCorners', 'foulsCommitted', 'saves')
    for t in (data.get('boxscore') or {}).get('teams') or []:
        ha = t.get('homeAway') or side.get(str((t.get('team') or {}).get('id') or ''))
        for st in t.get('statistics') or []:
            if st.get('name') in wanted and ha:
                out['stats'].setdefault(st['name'], {})[ha] = st.get('displayValue')
    for r in data.get('rosters') or []:
        if r.get('homeAway') and r.get('formation'):
            out['formation'][r['homeAway']] = r['formation']
    return out


# ==================== 比赛图片与视频 (ESPN summary) ====================
ESPN_VIDEO_HOSTS = ('www.espn.com', 'espn.com')


def _https_host(url, hosts):
    from urllib.parse import urlsplit
    parsed = urlsplit(str(url or ''))
    return parsed.scheme == 'https' and (parsed.hostname or '') in hosts and not parsed.username


def summary_photo(data):
    """赛后头图 (横幅 16:9), 没有就返回 None。"""
    for img in (data.get('article') or {}).get('images') or []:
        url = str(img.get('url') or '')
        try:
            wide = int(img.get('width') or 0) > int(img.get('height') or 0)
        except (TypeError, ValueError):
            wide = False
        if wide and allowed_image(url):
            return {'image': url, 'title': str(img.get('caption') or img.get('alt') or '').strip(),
                    'credit': str(img.get('credit') or '').strip()}
    return None


def summary_clips(data):
    """ESPN 视频: 只取外链与缩略图, 不嵌入播放。按 id 排序即按发布时间。"""
    clips = []
    for v in data.get('videos') or []:
        href = ((v.get('links') or {}).get('web') or {}).get('href') or ''
        thumb = str(v.get('thumbnail') or '')
        title = re.sub(r'\s+', ' ', str(v.get('headline') or '')).strip()
        if not title or not _https_host(href, ESPN_VIDEO_HOSTS):
            continue
        try:
            duration = max(0, int(v.get('duration') or 0))
        except (TypeError, ValueError):
            duration = 0
        try:
            vid = int(v.get('id') or 0)
        except (TypeError, ValueError):
            vid = 0
        clips.append({'id': vid, 'raw': title, 'title': title, 'href': href, 'duration': duration,
                      'image': thumb if allowed_image(thumb) else ''})
    return sorted(clips, key=lambda c: c['id'])


def _fold(text):
    text = unicodedata.normalize('NFKD', str(text or ''))
    return ''.join(ch for ch in text if not unicodedata.combining(ch)).lower()


_CLIP_GOAL = re.compile(r'goal|scor|net|finish|header|strike|penalty|spot|equali[sz]|winner|brace|hat-trick'
                        r'|slots|fires|curls|volley|tap|double|lead')
_CLIP_RED = re.compile(r'\bred\b|sent off|sending off|dismiss')
_CLIP_NOT_GOAL = re.compile(r'save|stop|denie|miss|chance|\bred\b|disallow|offside|ruled out|highlights')


def clip_kind(title):
    t = _fold(title)
    if _CLIP_RED.search(t) and 'save' not in t:
        return 'red'
    if _CLIP_GOAL.search(t) and not _CLIP_NOT_GOAL.search(t):
        return 'goal'
    if 'highlights' in t:
        return 'highlights'
    return ''


def assign_clips(events, clips):
    """把进球/红牌视频挂到对应事件: 标题含球员姓, 类型一致; 同一球员多球按时间先后对应。"""
    used, out = set(), {}
    ordered = sorted(range(len(events)), key=lambda i: ((events[i].get('base') or 0), events[i].get('extra') or 0))
    for i in ordered:
        e = events[i]
        if e.get('kind') not in ('goal', 'red'):
            continue
        surname = _fold(short_player(e.get('player')))
        if len(surname) < 2:
            continue
        pattern = re.compile(r'(?<![a-z])' + re.escape(surname) + r'(?![a-z])')
        for n, c in enumerate(clips):
            if n not in used and clip_kind(c.get('raw') or c.get('title')) == e['kind'] and pattern.search(_fold(c.get('raw'))):
                used.add(n)
                out[i] = c
                break
    return out


def clip_duration(seconds):
    seconds = int(seconds or 0)
    return f'{seconds // 60}:{seconds % 60:02d}' if seconds > 0 else ''


def lead_media(s, download=True):
    """头版图片与视频: 标题翻译, 缩略图与新闻图一样落地为同源 WebP; 失败时保留原题、去掉图。"""
    if not s:
        return
    items = ([s['photo']] if s.get('photo') else []) + list(s.get('clips') or [])
    if not items:
        return
    translate_news([i for i in items if i.get('title')])
    if download and not os.environ.get('DISABLE_NEWS_IMAGES'):
        directory = POSTS_DIR.parent / 'football/assets/news'
        if s.get('photo'):
            news_thumbnails([s['photo']], directory, size=(1280, 720))
        news_thumbnails(s.get('clips') or [], directory)
    if s.get('photo') and not s['photo'].get('image'):
        s['photo'] = None


def event_from_summary(eid):
    """按 ESPN 比赛 id 取单场 (预览注入头版用), 结构同 normalize_espn_event。"""
    eid = str(eid or '')
    if not eid.isdigit():
        return None
    data = _espn_get(f'https://site.api.espn.com/apis/site/v2/sports/soccer/all/summary?event={eid}')
    header = (data or {}).get('header') or {}
    comps = header.get('competitions') or []
    if not comps:
        return None
    league = header.get('league') or {}
    e = {'id': eid, 'date': comps[0].get('date'), 'competitions': comps}
    return normalize_espn_event(e, league.get('slug') or '', league.get('name') or '')


def scorer_text(goals):
    """同一球员多球合并: Muñoz 40' 50'"""
    order, minutes = [], {}
    for name, minute, mark in goals:
        if name not in minutes:
            order.append(name)
            minutes[name] = []
        minutes[name].append(minute + (f'({mark})' if mark else ''))
    return ' · '.join(f'{esc(n)} {" ".join(esc(x) for x in minutes[n])}' for n in order)


def match_detail_html(m):
    """比分表下挂一行进球者与红牌。"""
    s = get_match_summary(m.get('id'))
    if not s:
        return ''
    h, a = scorer_text(s['goals']['home']), scorer_text(s['goals']['away'])
    for side, red in (('home', s['reds']['home']), ('away', s['reds']['away'])):
        marks = ' · '.join(f'<b class="fd-redtxt">红牌 {esc(n)} {esc(x)}</b>' for n, x in red)
        if marks:
            if side == 'home':
                h = f'{h} · {marks}' if h else marks
            else:
                a = f'{a} · {marks}' if a else marks
    if not (h or a):
        return ''
    comps = m.get('competitors', [])
    tags = [esc(((c.get('team') or {}).get('abbreviation') or '')[:3].upper()) for c in comps[:2]] + ['', '']
    return (f'<div class="fd-row-goals"><span data-t="{tags[0]}">{h}</span>'
            f'<span data-t="{tags[1]}">{a}</span></div>')


def _score_pair(m):
    comps = m.get('competitors', [])
    scores = m.get('scores') or {}
    hs, as_ = scores.get('home'), scores.get('away')
    if hs is None and comps:
        hs = comps[0].get('score')
    if as_ is None and len(comps) > 1:
        as_ = comps[1].get('score')
    return hs, as_


def _team_names(m):
    comps = m.get('competitors', [])
    ht, at = (comps[0].get('team') or {}), (comps[1].get('team') or {})
    return ht, at, (ht.get('short_name') or ht.get('name') or '?'), (at.get('short_name') or at.get('name') or '?')


def _match_link(m):
    eid = str(m.get('id') or '')
    return f'https://www.espn.com/soccer/match/_/gameId/{eid}' if eid.isdigit() else ''


def _date_note(m, reference_date):
    d = match_bj_date(m)
    return d[5:].replace('-', '.') if d and d != reference_date else ''


def status_pill(m, reference_date):
    """紧凑胶囊: 完场为实心, 直播为红色脉冲, 未赛显示北京时间。"""
    if is_closed(m):
        note = _date_note(m, reference_date)
        tone = ' is-strong' if involves_followed(m) else ''
        return f'<span class="fd-pill is-ft{tone}">{esc(note) if note else "完场"}</span>'
    if is_live(m):
        return '<span class="fd-pill is-live"><i aria-hidden="true"></i>直播</span>'
    note = _date_note(m, reference_date)
    when = esc(bj_time_str(m.get('start_time')))
    label = f'<small>{esc(note)}</small>{when}' if note else when
    return f'<span class="fd-pill is-up">{label}</span>'


# ==================== 渲染: 头版大比分 ====================
LEAD_WEIGHT = {'champions-league': 10, 'world-cup': 10, 'european-championship': 9,
               'premier-league': 8, 'la-liga': 8, 'europa-league': 7, 'serie-a': 7,
               'bundesliga': 7, 'ligue-1': 6, 'uefa.nations': 6, 'eng.fa': 5, 'eng.league_cup': 5,
               'esp.copa_del_rey': 5, 'ita.coppa_italia': 4, 'ger.dfb_pokal': 4, 'fra.coupe_de_france': 4,
               'uefa.europa.conf': 4, 'mls': 3, 'saudi-pro-league': 3, 'international-friendly': 2,
               'chinese-super-league': 2}


def _comp_canon(m):
    cid = (m.get('competition') or {}).get('id') or ''
    return CID_CANON.get(cid, cid)


# 主流赛事门槛：五大联赛、欧冠、欧联、世界杯、欧洲杯、欧国联。沙特联、中超、美职联与友谊赛有更好的场次时不上头版。
MAJOR_WEIGHT = 6


def pick_lead_match(finished, upcoming=()):
    """头版: 关注队已赛 (最近一场) > 主流赛事已赛 > 关注队待赛 > 主流赛事待赛 > 其余已赛 > 其余待赛。"""
    def goals(m):
        try:
            return sum(int(x) for x in _score_pair(m))
        except (TypeError, ValueError):
            return 0
    weight = lambda m: LEAD_WEIGHT.get(_comp_canon(m), 0)  # noqa: E731
    finished = [m for m in finished if len(m.get('competitors', [])) >= 2]
    upcoming = [m for m in upcoming if len(m.get('competitors', [])) >= 2]
    mine = [m for m in finished if involves_followed(m)]
    if mine:
        return max(mine, key=lambda m: m.get('start_time', ''))
    major = [m for m in finished if weight(m) >= MAJOR_WEIGHT]
    if major:
        return max(major, key=lambda m: (weight(m), goals(m), m.get('start_time', '')))
    mine = [m for m in upcoming if involves_followed(m)]
    if mine:
        return min(mine, key=lambda m: m.get('start_time', ''))
    major = [m for m in upcoming if weight(m) >= MAJOR_WEIGHT]
    if major:
        return max(major, key=lambda m: (weight(m), m.get('start_time', '')))
    if finished:
        return max(finished, key=lambda m: (weight(m), goals(m), m.get('start_time', '')))
    if upcoming:
        return max(upcoming, key=lambda m: (weight(m), m.get('start_time', '')))
    return None


def _event_position(ev, span):
    base, extra = ev.get('base') or 0, min(ev.get('extra') or 0, 4)
    # 补时 (45'+3', 90'+5') 贴在半场/终场线之前, 不越过中线
    pos = min(base, span) - (0.8 - extra * 0.2 if extra else 0)
    return max(0.0, min(100.0, pos / span * 100))


def fd_timeline(s, tags=('主', '客')):
    """横向时间轴: 主队事件在上, 客队在下; 进球实心点, 红牌竖块, 黄牌细刻度。"""
    events = [e for e in s.get('events') or [] if e.get('base') is not None]
    if not events:
        return ''
    extra_time = 'AET' in s.get('status', '') or 'PEN' in s.get('status', '') or any(
        (e.get('base') or 0) > 90 for e in events)
    span = 120 if extra_time else 90
    marks = []
    kind_cn = {'goal': '进球', 'red': '红牌', 'yellow': '黄牌'}
    for i, e in enumerate(sorted(events, key=lambda x: ((x.get('base') or 0), x.get('extra') or 0))):
        label = f'{e["minute"]} {short_player(e["player"])} {kind_cn[e["kind"]]}'
        tag = f'<b>{esc(e["minute"].replace(chr(39), ""))}</b>' if e['kind'] == 'goal' else ''
        marks.append(f'<span class="fd-tl-ev is-{e["kind"]} {e["side"][0]}" style="--at:{_event_position(e, span):.1f}%;--i:{i}" '
                     f'title="{esc(label)}">{tag}</span>')
    ticks = ''.join(f'<span style="--at:{t / span * 100:.1f}%">{t}\'</span>'
                    for t in ((0, 45, 90, 120) if extra_time else (0, 45, 90)))
    return (f'<figure class="fd-tl" aria-hidden="true"><span class="fd-tl-tag h">{esc(tags[0])}</span>'
            f'<span class="fd-tl-tag a">{esc(tags[1])}</span><div class="fd-tl-track">'
            f'<span class="fd-tl-line"><i></i></span><span class="fd-tl-ht" style="--at:{45 / span * 100:.1f}%"></span>'
            f'{"".join(marks)}</div><div class="fd-tl-axis">{ticks}</div></figure>')


def fd_key_events(s, tags=('', '')):
    """竖向关键事件: 进球与红牌, 主队在左、客队在右, 分钟在中轴圆点上; 有对应视频时挂一个外链。"""
    rows = []
    events = s.get('events') or []
    clips = assign_clips(events, s.get('clips') or [])
    for n, e in enumerate(events):
        if e['kind'] not in ('goal', 'red'):
            continue
        what = '进球' if e['kind'] == 'goal' else '红牌'
        if e.get('mark') == '点':
            what = '点球'
        elif e.get('mark') == '乌':
            what = '乌龙'
        elif e.get('mark') == '两黄':
            what = '两黄变红'
        assist = f' · 助攻 {esc(short_player(e["assist"]))}' if e.get('assist') else ''
        tag = tags[0] if e['side'] == 'home' else tags[1]
        # 窄屏改单列时靠队名缩写区分主客, 宽屏隐藏
        team = f'<span class="fd-ev-team">{esc(tag)}</span>' if tag else ''
        clip = clips.get(n)
        play = ''
        if clip:
            length = clip_duration(clip.get('duration'))
            play = (f'<a class="fd-ev-clip" href="{esc(clip["href"])}" target="_blank" rel="noopener noreferrer" '
                    f'aria-label="在 ESPN 观看 {esc(e["player"])} {what}视频{(" " + length) if length else ""}">'
                    f'<i aria-hidden="true"></i>视频{(" " + esc(length)) if length else ""}</a>')
        who = (f'<span class="fd-ev-body"><b>{esc(e["player"])}</b>'
               f'<small>{team}<span class="fd-ev-kind">{what}</span>{assist}</small>{play}</span>')
        cls = f'is-{e["kind"]} {e["side"][0]}'
        rows.append(f'<li class="{cls}"><span class="fd-ev-side h">{who if e["side"] == "home" else ""}</span>'
                    f'<time>{esc(e["minute"])}</time>'
                    f'<span class="fd-ev-side a">{who if e["side"] == "away" else ""}</span></li>')
    if not rows:
        return ''
    return f'<ol class="fd-events" aria-label="关键事件, 主队在左, 客队在右">{"".join(rows)}</ol>'


def _num(v):
    try:
        return float(str(v).rstrip('%'))
    except (TypeError, ValueError):
        return None


def fd_stat_board(s):
    """控球率分割条 + 镜像条形统计 + 阵型。"""
    stats, out = s.get('stats') or {}, []
    poss = stats.get('possessionPct') or {}
    ph, pa = _num(poss.get('home')), _num(poss.get('away'))
    if ph is not None and pa is not None and ph + pa > 0:
        share = ph / (ph + pa) * 100
        out.append(f'<div class="fd-poss"><div class="fd-poss-nums"><b>{ph:.0f}<small>%</small></b>'
                   f'<span>控球率</span><b>{pa:.0f}<small>%</small></b></div>'
                   f'<div class="fd-poss-bar" role="img" aria-label="控球率 {ph:.0f}% 比 {pa:.0f}%">'
                   f'<i class="h" style="--v:{share:.1f}%"></i><i class="a" style="--v:{100 - share:.1f}%"></i></div></div>')
    rows = []
    for key, label in (('totalShots', '射门'), ('shotsOnTarget', '射正'), ('wonCorners', '角球'),
                       ('foulsCommitted', '犯规'), ('saves', '扑救')):
        v = stats.get(key) or {}
        hv, av = _num(v.get('home')), _num(v.get('away'))
        if hv is None or av is None:
            continue
        top = max(hv, av) or 1
        lead = 'h' if hv > av else 'a' if av > hv else ''
        rows.append(f'<div class="fd-srow{" lead-" + lead if lead else ""}"><b>{hv:.0f}</b>'
                    f'<span class="fd-sbar h"><i style="--v:{hv / top * 100:.0f}%"></i></span>'
                    f'<span class="fd-slabel">{label}</span>'
                    f'<span class="fd-sbar a"><i style="--v:{av / top * 100:.0f}%"></i></span><b>{av:.0f}</b></div>')
    f = s.get('formation') or {}
    if f.get('home') and f.get('away'):
        rows.append(f'<div class="fd-srow is-text"><b>{esc(f["home"])}</b><span class="fd-sbar"></span>'
                    f'<span class="fd-slabel">阵型</span><span class="fd-sbar"></span><b>{esc(f["away"])}</b></div>')
    if rows:
        out.append(f'<div class="fd-srows">{"".join(rows)}</div>')
    return f'<div class="fd-statboard">{"".join(out)}</div>' if out else ''


def _score_digits(v):
    """比分数字: 可滚动的个位数标记 data-fd-to, 两位数原样输出。"""
    text = '-' if v is None else str(v)
    attr = f' data-fd-to="{text}"' if text.isdigit() and len(text) == 1 else ''
    return f'<span class="fd-num"{attr}>{esc(text)}</span>'


# ==================== 首页与栏目首页用的 front matter（PLAN 4.3 契约） ====================
_ZH_NAMES = None


def zh_team_names():
    """source/_data/team_names.yml：ESPN id → 中文简称（与球队页、栏目首页同一份表）。"""
    global _ZH_NAMES
    if _ZH_NAMES is None:
        _ZH_NAMES = {}
        try:
            text = (BLOG_ROOT / 'source' / '_data' / 'team_names.yml').read_text(encoding='utf-8')
        except OSError:
            text = ''
        for line in text.splitlines():
            match = re.match(r'^\s*"?(\d+)"?\s*:\s*(.+?)\s*$', line)
            if match and not line.lstrip().startswith('#'):
                _ZH_NAMES[match[1]] = match[2].strip('"\'')
    return _ZH_NAMES


def zh_team(team):
    """关注队用日报自己的名字，其余查中文表，没收录的保留 ESPN 英文名。"""
    tid = str((team or {}).get('id') or '')
    if tid in FOLLOWED_TEAMS:
        return FOLLOWED_TEAMS[tid]['name']
    return zh_team_names().get(tid) or (team or {}).get('short_name') or (team or {}).get('name') or ''


def kickoff_iso(m):
    dt = parse_dt((m or {}).get('start_time'))
    return dt.isoformat(timespec='seconds') if dt else ''


def digest_lead(m):
    """头版比赛的缩略：首页今日卡与 /football/「最新一期」直接用，不必解析正文。"""
    if not m or len(m.get('competitors', [])) < 2:
        return None
    ht, at, _, _ = _team_names(m)
    hs, as_ = _score_pair(m)
    status = 'ft' if is_closed(m) else 'live' if is_live(m) else 'up'
    cn, _ = comp_display(m)
    summary = _SUMMARY_CACHE.get(str(m.get('id') or '')) if status != 'up' else None
    competition = ' · '.join(x for x in (cn, (summary or {}).get('round')) if x)
    lead = {
        'home': zh_team(ht), 'away': zh_team(at),
        'home_id': str(ht.get('id') or ''), 'away_id': str(at.get('id') or ''),
        'score': f'{hs}-{as_}' if status != 'up' and hs is not None and as_ is not None else '',
        'status': status, 'kickoff': kickoff_iso(m), 'competition': competition,
        'followed': involves_followed(m),
    }
    return lead if lead['home'] and lead['away'] else None


def digest_next(team_events):
    """每支关注队最近一场未赛，按开球时间排序。"""
    rows = []
    for tid, events in team_events.items():
        future = sorted((m for m in events or [] if is_future(m)), key=lambda x: x.get('start_time', ''))
        for m in future:
            comps = m.get('competitors', [])
            if len(comps) < 2:
                continue
            ids = [str(safe(c, 'team', 'id', default='')) for c in comps[:2]]
            if tid not in ids:
                continue
            home = ids[0] == tid
            opponent = (comps[1] if home else comps[0]).get('team') or {}
            cn, _ = comp_display(m)
            rows.append({'team': FOLLOWED_TEAMS[tid]['name'], 'slug': FOLLOWED_TEAMS[tid]['slug'],
                         'opponent': zh_team(opponent), 'home': home,
                         'kickoff': kickoff_iso(m), 'competition': cn})
            break
    return sorted((r for r in rows if r['kickoff']), key=lambda r: r['kickoff'])


def chinese_title(original, translated):
    """头条译成中文时返回译题，否则空串（旧期由 football_titles_zh.py 补）。"""
    value = (translated or '').strip()
    if value and value != (original or '').strip() and re.search(r'[\u3400-\u9fff]', value):
        return value
    return ''


def fd_lead_match(m, report_date=None):
    reference_date = bj_date_str(target_date=report_date)
    if not m or len(m.get('competitors', [])) < 2:
        return ''
    ht, at, hn, an = _team_names(m)
    hs, as_ = _score_pair(m)
    closed, live = is_closed(m), is_live(m)
    s = get_match_summary(m.get('id')) if (closed or live) else None
    cn, _ = comp_display(m)
    eyebrow = ' · '.join(x for x in (cn, (s or {}).get('round')) if x)
    if closed:
        state = 'ft'
        pill = '<span class="fd-pill is-ft is-strong">完场</span>'
        if s and 'PEN' in s.get('status', ''):
            pill = '<span class="fd-pill is-ft is-strong">点球大战</span>'
        elif s and 'AET' in s.get('status', ''):
            pill = '<span class="fd-pill is-ft is-strong">加时</span>'
    elif live:
        state, pill = 'live', '<span class="fd-pill is-live"><i aria-hidden="true"></i>直播</span>'
    else:
        state, pill = 'up', '<span class="fd-pill is-up">待赛</span>'
    try:
        hw, aw = int(hs), int(as_)
    except (TypeError, ValueError):
        hw = aw = None
    if state == 'up' or hw is None:
        center = (f'<span class="fd-big is-time"><span class="fd-num">{esc(bj_time_str(m.get("start_time")))}</span>'
                  f'<small>北京时间开球</small></span>')
    else:
        center = (f'<span class="fd-big" role="img" aria-label="比分 {esc(hn)} {hw} 比 {aw} {esc(an)}">{_score_digits(hw)}'
                  f'<i aria-hidden="true">–</i>{_score_digits(aw)}</span>')
    goals_h = scorer_text(s['goals']['home']).replace(' · ', '<br>') if s else ''
    goals_a = scorer_text(s['goals']['away']).replace(' · ', '<br>') if s else ''

    def side(team, name, cls, goals, won):
        # 拉丁队名标 lang 以便浏览器按词断行加连字符, 不在词中硬断
        lang = '' if re.search(r'[\u3400-\u9fff]', name) else ' lang="en"'
        sc = f'<small class="fd-scorers">{goals}</small>' if goals else ''
        return (f'<span class="fd-side {cls}{" is-win" if won else ""}">'
                f'{crest(team.get("id"), team.get("abbreviation"), cls="fd-crest xl")}'
                f'<b class="fd-side-name{" is-long" if len(name) > 12 else ""}"{lang}>{esc(name)}</b><small class="fd-side-tag">{"主场" if cls == "h" else "客场"}</small>{sc}</span>')

    pens = (s or {}).get('shootout') or {}
    ph, pa = _num(pens.get('home')), _num(pens.get('away'))
    won_h = state == 'ft' and hw is not None and (hw > aw or (hw == aw and ph is not None and pa is not None and ph > pa))
    won_a = state == 'ft' and hw is not None and (aw > hw or (hw == aw and ph is not None and pa is not None and pa > ph))
    meta = []
    dt = parse_dt(m.get('start_time'))
    if dt:
        meta.append(f'{dt.month:02d}.{dt.day:02d} {dt.strftime("%H:%M")} 北京时间')
    if s and s.get('venue'):
        meta.append(esc(s['venue']))
    goal_events = [e for e in (s or {}).get('events') or [] if e['kind'] == 'goal']
    # 只有进球事件与终场比分对得上时才推算半场比分, 缺事件时宁可不写
    if s and closed and hw is not None and len(goal_events) == hw + aw:
        ht_h = sum(1 for e in goal_events if e['side'] == 'home' and (e['base'] or 0) <= 45)
        ht_a = sum(1 for e in goal_events if e['side'] == 'away' and (e['base'] or 0) <= 45)
        meta.append(f'半场 {ht_h}–{ht_a}')
    if s and s.get('shootout'):
        meta.append(f'点球 {esc(s["shootout"].get("home"))}–{esc(s["shootout"].get("away"))}')
    link = _match_link(m)
    more = f'<a class="fd-more" href="{esc(link)}">ESPN 比赛详情</a>' if link else ''
    body = ''
    if s:
        tags = ((ht.get('abbreviation') or '主')[:3].upper(), (at.get('abbreviation') or '客')[:3].upper())
        timeline, key_events, board = fd_timeline(s, tags), fd_key_events(s, tags), fd_stat_board(s)
        if timeline or key_events:
            body += f'<div class="fd-front-col"><h3 class="fd-sub">比赛进程</h3>{timeline}{key_events}</div>'
        if board:
            body += f'<div class="fd-front-col"><h3 class="fd-sub">技术统计</h3>{board}</div>'
    body = f'<div class="fd-front-body">{body}</div>' if body else ''
    photo = fd_match_photo((s or {}).get('photo'), hn, an)
    clips = fd_clips((s or {}).get('clips') or [])
    mine = ' is-mine' if involves_followed(m) else ''
    note = _date_note(m, reference_date)
    kicker = '头版' + (f' · {note}' if note else '')
    return (f'<section class="fd-front is-{state}{mine}" data-fd-reveal>'
            f'<header class="fd-eyebrow"><span class="fd-eyebrow-k">{esc(kicker)}</span>'
            f'<b>{esc(eyebrow)}</b>{pill}</header>'
            f'<div class="fd-board">{side(ht, hn, "h", goals_h, won_h)}{center}{side(at, an, "a", goals_a, won_a)}</div>'
            f'<p class="fd-board-meta">{" · ".join(meta)}{more}</p>{photo}{body}{clips}</section>')


def fd_match_photo(photo, home='', away=''):
    """赛后头图 16:9, 下挂图说与署名; 图片加载失败时整块移除。"""
    src = safe_url((photo or {}).get('image'))
    if not src:
        return ''
    caption = (photo.get('title') or '').strip()
    credit = (photo.get('credit') or '').strip()
    alt = caption or f'{home} 对 {away} 赛后图片'
    credit_html = f'<span class="fd-credit">图 · {esc(credit)}{" / ESPN" if "espn" not in credit.lower() else ""}</span>' if credit else '<span class="fd-credit">图 · ESPN</span>'
    return (f'<figure class="fd-photo"><span class="fd-photo-media"><img src="{esc(src)}" alt="{esc(alt)}" width="1024" height="576" '
            f'loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.closest(\'figure\').remove()"></span>'
            f'<figcaption>{"<span>" + esc(caption) + "</span>" if caption else ""}{credit_html}</figcaption></figure>')


def fd_clips(clips, limit=4):
    """视频集锦: 全场集锦在前, 再按发布时间放进球视频; 只外链到 ESPN, 不嵌入播放。"""
    order = {'highlights': 0, 'goal': 1, 'red': 2}
    picked = sorted((c for c in clips if safe_url(c.get('href'))),
                    key=lambda c: (order.get(clip_kind(c.get('raw') or c.get('title')), 3), c.get('id') or 0))[:limit]
    if not picked:
        return ''
    cards = []
    for c in picked:
        length = clip_duration(c.get('duration'))
        src = safe_url(c.get('image'))
        img = (f'<img src="{esc(src)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" '
               f'onerror="this.remove()">') if src else ''
        dur = f'<time>{esc(length)}</time>' if length else ''
        cards.append(f'<li><a class="fd-clip" href="{esc(c["href"])}" target="_blank" rel="noopener noreferrer">'
                     f'<span class="fd-clip-media">{img}<span class="fd-play" aria-hidden="true"></span>{dur}</span>'
                     f'<span class="fd-clip-title">{esc(c.get("title"))}</span></a></li>')
    return (f'<div class="fd-clips"><div class="fd-clips-head"><h3 class="fd-sub">视频集锦</h3>'
            f'<span>ESPN · 新窗口打开</span></div>'
            f'<ul>{"".join(cards)}</ul></div>')


# ==================== 渲染: 比分表 ====================
def fd_match_row(m, report_date=None):
    """一行一场: 状态胶囊 | 主队 | 比分 | 客队; 已赛下挂进球者与红牌。"""
    reference_date = bj_date_str(target_date=report_date)
    if len(m.get('competitors', [])) < 2:
        return ''
    ht, at, hn, an = _team_names(m)
    hs, as_ = _score_pair(m)
    link = _match_link(m)
    state, detail, hw, aw = 'up', '', 0, 0
    if is_closed(m):
        state = 'ft'
        center = f'{hs if hs is not None else "-"}<i>–</i>{as_ if as_ is not None else "-"}'
        detail = match_detail_html(m)
        try:
            hw, aw = int(hs), int(as_)
        except (TypeError, ValueError):
            hw = aw = 0
    elif is_live(m) and hs is not None and as_ is not None:
        state, center = 'live', f'{hs}<i>–</i>{as_}'
    else:
        center = '<i>vs</i>'
    mine = ' is-mine' if involves_followed(m) else ''
    win_h = ' is-win' if state == 'ft' and hw > aw else ''
    win_a = ' is-win' if state == 'ft' and aw > hw else ''
    tag = 'a' if link else 'div'
    href = f' href="{link}"' if link else ''
    return (f'<li class="fd-row is-{state}{mine}"><{tag} class="fd-row-line"{href}>'
            f'{status_pill(m, reference_date)}'
            f'<span class="fd-team h{win_h}"><span class="nm">{esc(hn)}</span>{crest(ht.get("id"), ht.get("abbreviation"))}</span>'
            f'<span class="fd-sc">{center}</span>'
            f'<span class="fd-team a{win_a}">{crest(at.get("id"), at.get("abbreviation"))}<span class="nm">{esc(an)}</span></span>'
            f'</{tag}>{detail}</li>')


def fd_match_block(events, limit=14, report_date=None):
    """按赛事分组, 组序按 COMP_ORDER; 中文名做组键以合并别名。"""
    groups = {}
    for e in events[:limit]:
        cid = (e.get('competition') or {}).get('id') or ''
        cn, _ = comp_display(e)
        groups.setdefault(cn, {'cid': cid, 'evs': []})['evs'].append(e)

    def _sort_key(k):
        cid = CID_CANON.get(groups[k]['cid'], groups[k]['cid'])
        return COMP_ORDER.index(cid) if cid in COMP_ORDER else len(COMP_ORDER)

    out = []
    for key in sorted(groups, key=_sort_key):
        rows = ''.join(fd_match_row(e, report_date=report_date) for e in groups[key]['evs'])
        out.append(f'<div class="fd-comp"><h3><span>{esc(key)}</span><small>{len(groups[key]["evs"])} 场</small></h3>'
                   f'<ul>{rows}</ul></div>')
    return f'<div class="fd-table">{"".join(out)}</div>'


def fd_section(title, inner, count=0, kicker=''):
    n = f'<span class="fd-n">{count:02d}</span>' if count else ''
    k = f'<span class="fd-k">{esc(kicker)}</span>' if kicker else ''
    return (f'<section class="fd-sec" data-fd-reveal><header class="fd-head"><h2>{esc(title)}</h2>{k}{n}</header>'
            f'{inner}</section>')


# ==================== 渲染: 新闻 ====================
def news_picture(item, hero=False):
    picture = safe_url(item.get('image'))
    if not picture:
        return ''
    cls = 'fd-heroimg' if hero else 'fd-thumb'
    return (f'<img class="{cls}" src="{esc(picture)}" alt="" loading="lazy" '
            f'referrerpolicy="no-referrer" onerror="this.parentNode.classList.add(\'is-noimg\');this.remove()">')


def _news_card(item, size, kicker=''):
    title = esc(item.get('title', ''))
    link = esc(safe_url(item.get('link'), '#'))
    pic = news_picture(item, hero=(size == 'lg'))
    k = f'<span class="fd-k">{esc(kicker)}</span>' if kicker else ''
    summary = f'<span class="fd-sum">{esc(item["summary"])}</span>' if item.get('summary') else ''
    media = f'<span class="fd-card-media">{pic}</span>' if pic else ''
    cls = f'fd-card {size}' + ('' if pic else ' is-noimg') + (' is-long' if len(item.get('title') or '') > 30 else '')
    return (f'<article class="{cls}"><a href="{link}">{media}<span class="fd-card-body">{k}'
            f'<span class="fd-card-title">{title}</span>{summary}{news_meta_html(item)}</span></a></article>')


def fd_news_grid(lead, others):
    """要闻: 一大两小。"""
    cards = [_news_card(lead, 'lg', '头条')] + [_news_card(n, 'sm') for n in others[:2]]
    return f'<div class="fd-news-grid">{"".join(cards)}</div>'


def fd_news_list(items, start=1):
    """密排新闻: 序号 + 标题 + 来源时间, 一行摘要。"""
    rows = []
    for i, item in enumerate(items, start):
        summary = f'<span class="fd-sum">{esc(item["summary"])}</span>' if item.get('summary') else ''
        rows.append(f'<li><a class="fd-story" href="{esc(safe_url(item.get("link"), "#"))}">'
                    f'<span class="fd-idx">{i:02d}</span><span class="fd-story-body">'
                    f'<span class="fd-story-title">{esc(item.get("title", ""))}</span>{summary}'
                    f'{news_meta_html(item)}</span></a></li>')
    return f'<ol class="fd-stories">{"".join(rows)}</ol>'


# ==================== 渲染: 关注球队 ====================
_STANDINGS_CACHE = {}
LEAGUE_CN = {'esp.1': '西甲', 'eng.1': '英超', 'ger.1': '德甲', 'fra.1': '法甲', 'ita.1': '意甲', 'usa.1': '美职联'}


def get_standings(league):
    """联赛积分榜 -> {team_id: (排名, 积分, 场次)}; 杯赛与国家队没有。"""
    if league in _STANDINGS_CACHE:
        return _STANDINGS_CACHE[league]
    table = {}
    data = _espn_extra(f'https://site.web.api.espn.com/apis/v2/sports/soccer/{league}/standings')
    for child in (data or {}).get('children') or ([data] if data else []):
        for e in ((child or {}).get('standings') or {}).get('entries') or []:
            stats = {s.get('name'): s.get('displayValue') for s in e.get('stats') or []}
            tid = str((e.get('team') or {}).get('id') or '')
            if tid and stats.get('rank'):
                table[tid] = (stats.get('rank'), stats.get('points'), stats.get('gamesPlayed'))
    _STANDINGS_CACHE[league] = table
    return table


def team_standing(tid, info):
    """(联赛名, 排名, 积分, 场次) 或 None。"""
    for league in dict.fromkeys(lg for lg, _ in info.get('espn', [])):
        if league in LEAGUE_CN:
            row = get_standings(league).get(str(tid))
            if row and row[2] not in (None, '0'):
                return LEAGUE_CN[league], row[0], row[1], row[2]
    return None


def _form(tid, closed_events, limit=5):
    """近 5 场 (旧→新), 只统计 150 天内。"""
    cutoff = now_bj() - timedelta(days=150)
    recent = sorted([m for m in closed_events if (parse_dt(m.get('start_time')) or cutoff) > cutoff],
                    key=lambda x: x.get('start_time', ''), reverse=True)
    marks = []
    for m in recent[:limit]:
        mine = other = None
        for c in m.get('competitors', []):
            if str(safe(c, 'team', 'id', default='')) == str(tid):
                mine = c
            else:
                other = c
        try:
            ms, os_ = int(mine.get('score')), int(other.get('score'))
        except (AttributeError, TypeError, ValueError):
            continue
        opp = ((other.get('team') or {}).get('short_name') or '')
        res = ('w', '胜') if ms > os_ else ('d', '平') if ms == os_ else ('l', '负')
        marks.append(res + (f'{ms}–{os_} {opp}',))
    marks.reverse()
    return ''.join(f'<i class="{c}" title="{t} {esc(d)}">{t}</i>' for c, t, d in marks)


def fd_team_row(tid, info, events):
    future = sorted([m for m in events if is_future(m)], key=lambda x: x.get('start_time', ''))
    closed = [m for m in events if is_closed(m)]
    if future:
        nxt = future[0]
        opp, ha = '?', ''
        for c in nxt.get('competitors', []):
            if str(safe(c, 'team', 'id', default='')) == str(tid):
                ha = '主' if c.get('qualifier') == 'home' else '客'
            else:
                t = c.get('team') or {}
                opp = t.get('short_name') or t.get('name') or '?'
        dt = parse_dt(nxt.get('start_time'))
        when = dt.strftime('%m.%d %H:%M') if dt else ''
        cn, _ = comp_display(nxt)
        next_html = (f'<span><em>{esc(ha)}</em>{esc(opp)}</span>'
                     f'<small><time>{when}</time> · {esc(cn)}</small>')
    else:
        next_html = '<span class="fd-quiet">暂无已公布的赛程</span>'
    st = team_standing(tid, info)
    if st:
        league, rank, pts, gp = st
        table = (f'<span class="fd-rank"><b>{esc(rank)}</b><small>{esc(league)}</small></span>'
                 f'<span class="fd-pts"><b>{esc(pts)}</b><small>{esc(gp)} 场</small></span>')
    else:
        table = ('<span class="fd-rank is-empty"><b>–</b><small>杯赛/国家队</small></span>'
                 '<span class="fd-pts is-empty"><b>–</b><small>&nbsp;</small></span>')
    form = _form(tid, closed)
    return (f'<li><a class="fd-club" href="/football/teams/{info["slug"]}.html">'
            f'{crest(tid, info["name"][:2], cls="fd-crest lg")}'
            f'<span class="fd-club-name"><b>{esc(info["name"])}</b></span>{table}'
            f'<span class="fd-form" role="group" aria-label="近五场">{form or "<span class=fd-quiet>–</span>"}</span>'
            f'<span class="fd-next">{next_html}</span></a></li>')


def fd_clubs(rows):
    head = ('<li class="fd-clubs-head" aria-hidden="true"><span></span><span>球队</span><span>排名</span>'
            '<span>积分</span><span>近五场</span><span>下一场</span></li>')
    return f'<ul class="fd-clubs">{head}{rows}</ul>'


# ==================== 渲染: 报头 / 页脚 ====================
def fd_masthead(edition_cn, stats, report_date=None):
    """文章页头已有标题与日期, 这里放一条数字快讯。"""
    figures = []
    for k, v, *note in stats:
        if str(v) == '':
            continue
        sub = f'<small>{esc(note[0])}</small>' if note and note[0] else ''
        figures.append(f'<div><b>{esc(str(v))}</b><span>{esc(k)}{sub}</span></div>')
    figures = ''.join(figures)
    return (f'<header class="fd-mast"><div class="fd-figures">{figures}</div>'
            f'<p class="fd-dateline"><span class="fd-eyebrow-k">{esc(edition_cn)}</span>'
            f'数据抓取于 {now_bj().strftime("%H:%M")} 北京时间 · 比分与赛程来自 ESPN</p></header>')


def fd_footer(sources=()):
    names = ['ESPN'] + [name for name in dict.fromkeys(sources) if name and name != 'ESPN']
    return (f'<footer class="fd-foot">数据来源 {esc(" · ".join(names))}'
            f'<br>生成于 {now_bj().strftime("%Y-%m-%d %H:%M")} 北京时间</footer>')


# ==================== 新闻聚合 ====================
def collect_news(recent_keys=frozenset(), recent_links=frozenset()):
    """拉取全部新闻源, 返回 (hero_item, headline_rows, transfers, feed), 均已去重过滤。

    v6.1 配图优先分配: Sky RSS 全量带图, 按转会/非转会预切分后分板块分配,
    保证 时下人气/转会窗/足坛动态 三板块都尽量吃到 Sky 带图条目,
    而不是像旧逻辑那样让转会/动态板块只能落到无图的 Google/BBC 文字源。
    """
    print('🗞️ 拉取 Sky Sports 足球 RSS (带图)...')
    sky = [n for n in get_sky_football_news(25) if is_football_news(n) and news_fresh(n)]
    print(f'   Sky: {len(sky)} 条')

    print('📡 拉取 BBC / ESPN RSS...')
    text_news = []
    for name, url in RSS_FEEDS:
        entries = [n for n in get_news_rss(url, name, 6) if is_football_news(n) and news_fresh(n)]
        print(f'   {name}: {len(entries)} 条')
        text_news.extend(entries)

    # Sky 按转会/非转会预切分 (均带图), BBC/ESPN/Google 作为文字补充源
    sky_all = dedup_news(sky)
    sky_tr = [n for n in sky_all if is_transfer_news(n)]
    sky_gen = [n for n in sky_all if not is_transfer_news(n)]
    text_pool = dedup_news(text_news)
    used = set()

    # 排序: 直播贴沉底, 上一期出现过的沉底; 稳定排序保留来源原有的时间顺序
    def rank(n):
        return (is_live_blog(n), (n.get('link') or '') in recent_links)
    sky_gen.sort(key=rank)
    sky_tr.sort(key=rank)
    text_pool.sort(key=rank)

    # ---- hero (头条大图): 关注球队优先; 不用直播贴, 不重复最近几期的头条 ----
    hero_item = None
    hero_pool = [n for n in (sky_gen + sky_tr + text_pool)
                 if not is_live_blog(n) and norm_title(n['title']) not in recent_keys]
    hero_pool.sort(key=lambda n: (not is_followed_news(n), not n.get('image')))
    for n in hero_pool:
        if norm_title(n['title']) not in used:
            hero_item = n
            used.add(norm_title(n['title']))
            break

    # ---- 我的球队 (至多 4 条): 关注球队相关, 不分来源 ----
    mine = []
    for n in (sky_gen + sky_tr + text_pool):
        if len(mine) >= 4:
            break
        k = norm_title(n['title'])
        if k and k not in used and is_followed_news(n) and not is_live_blog(n):
            used.add(k)
            mine.append(n)

    # ---- 时下人气 (6 条): 优先 Sky 非转会带图, 不足补 BBC/ESPN ----
    headline_rows = []
    for n in (sky_gen + sky_tr + text_pool):
        if len(headline_rows) >= 6:
            break
        k = norm_title(n['title'])
        if k and k not in used:
            used.add(k)
            headline_rows.append(n)

    # ---- 转会窗 (7 条): Sky 转会带图条目 + BBC/ESPN 转会带图条目; 全程只要带图 ----
    # v6.2: 不再用无图的 Google News — 宁可少一条也不要色块占位
    text_tr = [n for n in text_pool if is_transfer_news(n)]
    transfers = []
    for n in (sky_tr + text_tr):
        if len(transfers) >= 7:
            break
        k = norm_title(n['title'])
        if k and k not in used and n.get('image'):
            used.add(k)
            transfers.append(n)

    # ---- 足坛动态 (6 条): Sky 尾部剩余 + BBC/ESPN 带图条目; 全程只要带图 ----
    sky_rest = [n for n in sky_all if norm_title(n['title']) not in used]
    feed = []
    for n in (sky_rest + text_pool):
        if len(feed) >= 6:
            break
        k = norm_title(n['title'])
        if k and k not in used and n.get('image'):
            used.add(k)
            feed.append(n)

    return hero_item, mine, headline_rows, transfers, feed

# ==================== 日报生成 ====================
def make_subtitle(news_items, max_len=90):
    """从当天头条新闻标题提炼副标题: 取前若干条 ' · ' 拼接, 超长截断。
    返回 YAML 双引号标量安全的字符串; 无新闻时返回空串, 由调用方回落固定文案。"""
    parts = []
    for n in news_items:
        t = re.sub(r'\s+', ' ', (n.get('title') or '')).strip()
        if not t:
            continue
        parts.append(t)
        if len(' · '.join(parts)) >= max_len:
            break
    s = ' · '.join(parts)
    if len(s) > max_len:
        cut = s[:max_len]
        sp = cut.rfind(' ')
        if sp > max_len // 2:  # 按词边界截断, 避免切断单词
            cut = cut[:sp]
        s = cut.rstrip() + '…'
    # front matter 用双引号包裹, 这里去掉会破坏 YAML 的字符
    return s.replace('\\', '/').replace('"', "'")
def _issue_files_before(target_date, edition, limit=3):
    """按刊期倒序列出本期之前的日报文件 (同日早报算晚报的上一期)。"""
    order = []
    day = target_date
    if edition == 'evening':
        order.append(POSTS_DIR / f'football-morning-{day.isoformat()}.md')
    for _ in range(limit):
        day = day - timedelta(days=1)
        order.append(POSTS_DIR / f'football-evening-{day.isoformat()}.md')
        order.append(POSTS_DIR / f'football-morning-{day.isoformat()}.md')
    return [path for path in order if path.is_file()][:limit]

def previous_issue_news(target_date, edition):
    """最近三期的头条指纹与新闻链接: 头条不连用, 旧闻排到后面。"""
    keys, links = set(), set()
    for index, path in enumerate(_issue_files_before(target_date, edition)):
        text = path.read_text(encoding='utf-8')
        match = re.search(r'^digest_title_key: "([^"]+)"', text, flags=re.M)
        if match:
            keys.add(match[1])
        if index == 0:
            links.update(_html.unescape(link) for link in re.findall(r'href="(https?://[^"]+)"', text))
    return keys, links

def previous_issue_match_ids(target_date):
    """前一天晚报里已经出现的 ESPN 比赛 id。"""
    path = POSTS_DIR / f'football-evening-{(target_date - timedelta(days=1)).isoformat()}.md'
    if not path.is_file():
        return set()
    return set(re.findall(r'gameId/(\d+)', path.read_text(encoding='utf-8')))

def morning_lead_id(target_date):
    """同日早报头版比赛的 ESPN id, 晚报换一场做头版。"""
    path = POSTS_DIR / f'football-morning-{target_date.isoformat()}.md'
    if not path.is_file():
        return ''
    text = path.read_text(encoding='utf-8')
    start = text.find('<section class="fd-front')
    if start < 0:
        return ''
    match = re.search(r'gameId/(\d+)', text[start:text.find('</section>', start)])
    return match[1] if match else ''

def generate_report(edition, target_date=None, lead_event=None):
    """edition: 'morning' | 'evening' — 同一模版, 比赛板块侧重不同。
    target_date 由 main 统一解析, 保证跨午夜补跑时所有日期字段同源。"""
    target_date = target_date or resolve_report_date(edition)
    today_cn = bj_date_cn(target_date)
    today_str = bj_date_str(target_date=target_date)
    edition_cn = '早报' if edition == 'morning' else '晚报'

    # ---- 1. 比赛数据 ----
    print('📅 拉取赛程 (昨日/今日/明日)...')
    yday_str = bj_date_str(-1, target_date)
    tmrw_str = bj_date_str(1, target_date)
    raw, seen_ids = [], set()
    for ds in (yday_str, today_str, tmrw_str):
        for e in get_daily_matches(ds):
            eid = str(e.get('id') or '')
            # 无 id 事件直接跳过: str(None)='None' 会让多条无 id 事件互相去重丢失
            if eid and eid not in seen_ids:
                seen_ids.add(eid)
                raw.append(e)

    print('🌍 直采沙特联/中超 (ESPN scoreboard)...')
    n_extra = 0
    for m in get_extra_league_events((yday_str, today_str, tmrw_str)):
        if m['id'] and m['id'] not in seen_ids:
            seen_ids.add(m['id'])
            raw.append(m)
            n_extra += 1
    print(f'   沙特联/中超补充 {n_extra} 场')

    print('⭐ 拉取关注球队赛程 (ESPN 直采)...')
    team_events = {}
    for tid in FOLLOWED_TEAMS:
        team_events[tid] = get_team_events(tid)

    # daily 接口缺 MLS 等赛事, 用关注球队赛程补齐三天窗口
    for tev in team_events.values():
        for m in tev:
            mid = str(m.get('id') or '')
            if not mid or mid in seen_ids:
                continue
            if match_bj_date(m) in (yday_str, today_str, tmrw_str):
                seen_ids.add(mid)
                raw.append(m)

    # 小众联赛剔除: 白名单内赛事 + 关注队参加的比赛才保留
    n_before = len(raw)
    raw = [e for e in raw if is_main_match(e)]
    print(f'🔎 联赛白名单过滤: {n_before} -> {len(raw)} 场')

    # 按北京时间重新分桶 (daily 接口按自身时区给日期, 会串天)
    ev_today = sorted([e for e in raw if match_bj_date(e) == today_str], key=lambda x: x.get('start_time', ''))
    ev_tmrw = sorted([e for e in raw if match_bj_date(e) == tmrw_str], key=lambda x: x.get('start_time', ''))

    today_closed = [e for e in ev_today if is_closed(e)]
    today_live = [e for e in ev_today if is_live(e)]
    today_up = [e for e in ev_today if is_future(e)]
    tmrw_up = [e for e in ev_tmrw if is_future(e)]

    # 昨夜今晨: 近 20 小时内已结束的比赛, 关注队优先, 最多 12 场
    cutoff = now_bj() - timedelta(hours=20)
    # 早报不再重复前一天晚报已经报过的比分
    reported = set()
    if edition == 'morning':
        reported = previous_issue_match_ids(target_date)
    recent_closed = sorted(
        [e for e in raw if is_closed(e) and (parse_dt(e.get('start_time')) or now_bj()) >= cutoff
         and str(e.get('id') or '') not in reported],
        key=lambda x: (not involves_followed(x), x.get('start_time', '')))[:12]

    # 头版: 关注队当期已赛优先, 否则当期最大的一场; 预览可用 --lead-event 指定 ESPN 比赛
    if edition == 'morning':
        lead_pool, lead_next = today_live + recent_closed, today_up or tmrw_up
    else:
        lead_pool, lead_next = today_live + today_closed, today_up + tmrw_up
    lead_match = event_from_summary(lead_event) if lead_event else None
    if edition == 'evening' and not lead_match:
        # 早报已经用过的头版比赛, 晚报有别的场次时让位
        used = morning_lead_id(target_date)
        others = [m for m in lead_pool if str(m.get('id') or '') != used]
        if used and others:
            lead_pool = others
    lead_match = lead_match or pick_lead_match(lead_pool, lead_next)
    lead_id = str((lead_match or {}).get('id') or '')
    if lead_id:
        def _drop(evs):
            return [e for e in evs if str(e.get('id') or '') != lead_id]
        recent_closed, today_closed, today_live = _drop(recent_closed), _drop(today_closed), _drop(today_live)
        today_up, tmrw_up = _drop(today_up), _drop(tmrw_up)

    # ---- 2. 新闻数据 ----
    recent_keys, recent_links = previous_issue_news(target_date, edition)
    hero_item, mine, headline_rows, transfers, feed = collect_news(recent_keys, recent_links)
    # 保留原题指纹，翻译后的早晚报仍能识别同一条新闻。
    morning_path = POSTS_DIR / f'football-morning-{today_str}.md'
    if edition == 'evening' and hero_item and morning_path.is_file():
        earlier = morning_path.read_text(encoding='utf-8')
        match = re.search(r'^digest_title_key: "([^"]+)"', earlier, flags=re.M)
        legacy = re.search(r'class="fm-t1"><a [^>]*>([^<]+)</a>', earlier)
        earlier_key = match[1] if match else norm_title(_html.unescape(legacy[1])) if legacy else ''
        if earlier_key and norm_title(hero_item.get('title')) == earlier_key:
            for alternatives in (headline_rows, transfers, feed):
                if alternatives:
                    hero_item = alternatives.pop(0)
                    break

    title_key = norm_title(hero_item.get('title')) if hero_item else ''
    hero_original = hero_item.get('title', '') if hero_item else ''
    news = ([hero_item] if hero_item else []) + mine + headline_rows + transfers + feed
    translate_news(news)
    if not os.environ.get('DISABLE_NEWS_IMAGES'):
        news_thumbnails(news, POSTS_DIR.parent / 'football/assets/news')
    # 头版赛后图与视频: 与新闻图同样落地为同源缩略图; summary 已缓存, 渲染时直接复用
    if lead_match and (is_closed(lead_match) or is_live(lead_match)):
        lead_media(get_match_summary(lead_match.get('id')))



    # 副标题: 自动提炼当天头条 (头条大图 + 时下人气前几条), 无新闻时回落固定文案
    news_tops = ([hero_item] if hero_item else []) + headline_rows
    subtitle = make_subtitle(news_tops) or '足坛新闻 + 转会动态 + 赛程速览'

    # ---- 3. 报头数字 ----
    n_matches = len(ev_today)
    n_news = (1 if hero_item else 0) + len(mine) + len(headline_rows) + len(transfers) + len(feed)
    figures = []
    if edition == 'morning':
        figures.append(('今日比赛', n_matches))
    else:
        figures.append(('今日已赛', len(today_closed)))
    figures.append(('足坛新闻', n_news))
    # 关注队最近的一场未赛 -> 距开赛天数
    nxt_all = []
    for tid, tev in team_events.items():
        fut = sorted([m for m in tev if is_future(m)], key=lambda x: x.get('start_time', ''))
        if fut:
            nxt_all.append((parse_dt(fut[0].get('start_time')), tid))
    if nxt_all:
        dt0, tid0 = min(nxt_all, key=lambda x: x[0])
        days = (dt0.date() - now_bj().date()).days
        figures.append(('下一场', f'{days} 天' if days > 0 else '今天', FOLLOWED_TEAMS[tid0]['name']))
    # 转会窗按季节显示 (夏窗 6-8 月, 冬窗 1 月)
    if target_date.month in (6, 7, 8):
        figures.append(('转会窗', '夏窗'))
    elif target_date.month == 1:
        figures.append(('转会窗', '冬窗'))

    scores = []
    for match in (today_closed or recent_closed):
        teams = match.get('competitors', [])
        if len(teams) < 2:
            continue
        score = match.get('scores') or {}
        hs = score.get('home', teams[0].get('score'))
        aw = score.get('away', teams[1].get('score'))
        clubs = [team.get('team', {}) for team in teams[:2]]
        names = [club.get('short_name') or club.get('name') for club in clubs]
        if hs is not None and aw is not None and all(names):
            scores.append({"teams": " – ".join(names), "score": f"{hs}–{aw}"})
        if len(scores) >= 4:
            break
    digest_title = hero_item.get('title', '') if hero_item else ''
    yamlf = lambda value: json.dumps(value, ensure_ascii=False)
    # 第 4.3 节契约的三个新字段；旧期没有，首页与栏目首页自行降级
    extra_fm = []
    title_zh = chinese_title(hero_original, digest_title)
    if title_zh:
        extra_fm.append(f'digest_title_zh: {yamlf(title_zh)}')
    lead_fm = digest_lead(lead_match)
    if lead_fm:
        extra_fm.append(f'digest_lead: {yamlf(lead_fm)}')
    next_fm = digest_next(team_events)
    if next_fm:
        extra_fm.append(f'digest_next: {yamlf(next_fm)}')
    extra_fm = ''.join(line + '\n' for line in extra_fm)

    # ---- 4. 组装 ----
    html_parts = []
    html_parts.append(f"""---
title: 足球{edition_cn}\u00a0·\u00a0{today_cn}
date: {today_str} {'08:00:00' if edition == 'morning' else '20:00:00'}
excerpt: {yamlf(subtitle)}
description: {yamlf(subtitle)}
digest_title: {yamlf(digest_title)}
digest_title_key: {yamlf(title_key)}
digest_title_english: {yamlf(bool(hero_item and hero_item.get("english")))}
digest_match_count: {n_matches}
digest_news_count: {n_news}
digest_scores: {yamlf(scores)}
{extra_fm}cover_color: '#f5f0e7'
tags:
  - 足球
  - {edition_cn}
  - 转会窗
  - 数据驱动
categories:
  - 足球日报
---
<div class="fd">""")

    html_parts.append(fd_masthead(edition_cn, figures, report_date=target_date))
    if lead_match:
        html_parts.append(fd_lead_match(lead_match, report_date=target_date))

    # 比赛板块 (fd_match_block 默认截断 14 行, 角标场次数同步截断)
    def matches(title, evs, limit=14, kicker='Fixtures'):
        html_parts.append(fd_section(title, fd_match_block(evs, limit=limit, report_date=target_date),
                                     min(len(evs), limit), kicker))
    if edition == 'morning':
        if recent_closed:
            matches('昨夜今晨', recent_closed, kicker='Results')
        if today_live or today_up:
            matches('今日比赛', today_live + today_up)
        # 今日无未赛时预告明晨赛事 (美洲赛事集中在北京时间清晨)
        if not (today_live or today_up) and tmrw_up:
            matches('明晨预告', tmrw_up, limit=10)
    else:
        if today_closed or today_live:
            matches('今日战报', today_live + today_closed, kicker='Results')
        if today_up or tmrw_up:
            matches('待赛', today_up + tmrw_up)
    if not (lead_match or recent_closed or today_closed or today_live or today_up or tmrw_up):
        html_parts.append('<p class="fd-empty">今日没有主流赛事，足坛动态见下方新闻。</p>')

    trending = list(headline_rows)
    if hero_item:
        others = trending[:2]
        trending = trending[2:]
        html_parts.append(fd_section('要闻', fd_news_grid(hero_item, others), 1 + len(others), 'Headlines'))
    if mine:
        html_parts.append(fd_section('球队新闻', fd_news_list(mine), len(mine), 'My Clubs'))

    clubs = ''.join(fd_team_row(tid, info, team_events.get(tid, [])) for tid, info in FOLLOWED_TEAMS.items())
    html_parts.append(fd_section('关注球队', fd_clubs(clubs), 0, 'Following'))
    headline_rows = trending

    if headline_rows:
        html_parts.append(fd_section('时下人气', fd_news_list(headline_rows), len(headline_rows), 'Trending'))
    if transfers:
        html_parts.append(fd_section('转会窗', fd_news_list(transfers), len(transfers), 'Transfers'))
    if feed:
        html_parts.append(fd_section('足坛动态', fd_news_list(feed), len(feed), 'Around the Game'))

    html_parts.append(fd_footer(n.get('source') for n in news))
    html_parts.append('</div>')
    # 微交互脚本只加类名, 无脚本时内容完整显示
    html_parts.append('<script src="/js/football-daily.js" defer></script>')
    return '\n'.join(html_parts)

# ==================== 归档页更新 ====================
ARCHIVE_INDEX = ("---\ntitle: 足球\nlayout: football\n"
                 "description: 足球早报与晚报、关注的 9 支球队和逐月归档。\n---\n")


def update_archive_index():
    """保留归档入口；Hexo 从 front matter 生成逐月页面。"""
    archive_path = POSTS_DIR.parent / "football" / "index.html"
    atomic_write_text(archive_path, ARCHIVE_INDEX)

def export_report_date(target_date):
    """把统一刊期交给 workflow，commit message 不再另取 UTC 日期。"""
    date_str = target_date.strftime('%Y-%m-%d')
    output = os.environ.get('GITHUB_OUTPUT')
    if output:
        runner_temp = Path(os.environ.get('RUNNER_TEMP', tempfile.gettempdir())).resolve()
        output_path = Path(output).resolve()
        try:
            output_path.relative_to(runner_temp)
        except ValueError:
            raise ValueError('GITHUB_OUTPUT 必须位于 RUNNER_TEMP 内')
        with output_path.open('a', encoding='utf-8', newline='') as f:
            f.write(f'report_date={date_str}\n')
    return date_str


def main():
    # Windows 本地 GBK 控制台无法输出 emoji/中文, 强制 UTF-8
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding='utf-8', errors='replace')
        except Exception:
            pass

    parser = argparse.ArgumentParser(description='足球日报 v8')
    parser.add_argument('edition', nargs='?', choices=['morning', 'evening'], help='早报或晚报')
    parser.add_argument('--preview', action='store_true', help='只写到 D:/WorkBuddy-Outputs 备份')
    parser.add_argument('--archive-only', action='store_true', help='只重新生成 /football/ 归档页, 不拉取数据')
    dates = parser.add_mutually_exclusive_group()
    dates.add_argument('--date', type=date.fromisoformat, help='指定北京时间刊期')
    dates.add_argument('--scheduled-at', type=datetime.fromisoformat, help='GitHub 定时运行创建时间')
    parser.add_argument('--lead-event', help='预览用: 指定头版的 ESPN 比赛 id')
    args = parser.parse_args()

    if args.archive_only:
        update_archive_index()
        return

    if not args.edition:
        parser.error('需要指定 edition (morning/evening), 或使用 --archive-only')

    edition = args.edition
    target_date = args.date or resolve_report_date(edition)
    if args.scheduled_at is not None:
        if args.scheduled_at.tzinfo is None:
            parser.error('--scheduled-at 必须包含时区')
        target_date = resolve_scheduled_date(edition, args.scheduled_at)
    today_str = export_report_date(target_date)
    filename = f'football-{edition}-{today_str}.md'
    filepath = POSTS_DIR / filename

    print(f'=== ⚽ 足球日报 v8 · {edition} ===')
    print(f'实际北京时间: {bj_date_cn()} {now_bj().strftime("%H:%M")}')
    print(f'目标刊期(北京): {bj_date_cn(target_date)}')
    print(f'输出目录: {POSTS_DIR}')
    print()

    if not args.preview and filepath.exists():
        print(f'⏭️ {filename} 已存在，跳过重复生成与覆盖。')
        update_archive_index()
        return

    if args.lead_event:
        md = generate_report(edition, target_date=target_date, lead_event=args.lead_event)
    else:
        md = generate_report(edition, target_date=target_date)

    if args.preview:
        filename = f'football-{edition}-preview-{today_str}.md'
        out = (D or BLOG_ROOT) / filename
        atomic_write_text(out, md)
        print(f'\n✅ Preview 写到: {out}')
    else:
        POSTS_DIR.mkdir(parents=True, exist_ok=True)
        atomic_write_text(filepath, md)
        print(f'\n✅ {filename} 生成完成')

        if D is not None:
            try:
                backup = D / filename
                atomic_write_text(backup, md)
                print(f'✅ 备份: {backup}')
            except OSError as ex:
                print(f'⚠️ 备份失败, 已跳过: {ex}')

        update_archive_index()

    print('\n🎉 完成。')

if __name__ == '__main__':
    main()
