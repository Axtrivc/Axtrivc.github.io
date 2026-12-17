"""
football_daily_v2.py — 足球日报 v6 · FotMob 版 (2026-07-23)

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
from datetime import date, datetime, timezone, timedelta
from pathlib import Path
from football_news import news_thumbnails, translate_news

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

# 新闻来源头像配色 (浅色底)
SOURCE_COLORS = {
    'BBC Sport': '#B80000', 'BBC': '#B80000',
    'Sky Sports': '#0B62D6', 'Sky': '#0B62D6',
    'ESPN FC': '#DA0202', 'ESPN': '#DA0202',
    'Goal.com': '#00A651', 'Goal': '#00A651',
    'NBC Sports': '#7C3AED',
    'The Athletic': '#B45309',
    'SI': '#1D4ED8',
}

# ==================== 视觉样式 (FotMob 浅色卡片风) ====================
# 作用域限定在 .fm-container 内, 不污染博客全局
# 注意: Butterfly 的 .container img 会给文章内所有 img 注入 display:block + margin:0 auto 20px,
# 特异性与 .fm-* 类打平, 靠文档顺序 (本文 style 块在 body 更靠后) 压制 — .fm-container img{margin:0}
# 是必须存在的防线, 删掉会导致联赛徽标居中/队徽错位/缩略图偏上
FM_CSS = """.fm-container{--fm-bg:#F3F5F7;--fm-card:#FFFFFF;--fm-text:#101828;--fm-sub:#667085;--fm-line:#EEF2F5;--fm-green:#00A651;--fm-green-d:#00843D;--fm-red:#E5484D;max-width:720px;margin:0 auto;background:var(--fm-bg);border-radius:20px;padding:14px 14px 6px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'PingFang SC','Microsoft YaHei',sans-serif;color:var(--fm-text);font-size:14px;line-height:1.5;box-shadow:0 10px 34px rgba(16,24,40,.10)}
.fm-container a{text-decoration:none;color:inherit}
.fm-container a:hover{text-decoration:none}
.fm-container img{margin:0}
.fm-card{background:var(--fm-card);border-radius:16px;margin-bottom:12px;overflow:hidden;box-shadow:0 1px 2px rgba(16,24,40,.05)}
.fm-hero{padding:20px 18px 16px}
.fm-kicker{display:flex;align-items:center;gap:8px;font-size:12px;font-weight:800;letter-spacing:.08em;color:var(--fm-green)}
.fm-pulse{width:9px;height:9px;border-radius:50%;background:var(--fm-green);box-shadow:0 0 0 4px rgba(0,166,81,.14)}
.fm-hero h1{margin:8px 0 4px;font-size:25px;font-weight:800;letter-spacing:.01em;color:var(--fm-text)}
.fm-date{font-size:12.5px;color:var(--fm-sub)}
.fm-chips{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}
.fm-chip{display:inline-flex;align-items:center;gap:6px;padding:5px 12px;border-radius:999px;background:#F2F4F7;font-size:12px;font-weight:600;color:#344054}
.fm-sec-title{display:flex;align-items:center;gap:9px;padding:15px 16px 10px;font-size:16px;font-weight:800}
.fm-sec-title::before{content:'';width:8px;height:8px;border-radius:3px;background:var(--fm-green)}
.fm-count{margin-left:auto;font-size:11px;font-weight:700;color:var(--fm-sub);background:#F2F4F7;border-radius:999px;padding:2px 10px}
.fm-league{display:flex;align-items:center;gap:10px;padding:16px 16px 6px;font-size:14.5px;font-weight:800;color:var(--fm-text);letter-spacing:.02em}
.fm-league img{width:24px;height:24px;object-fit:contain}
.fm-league .fm-lgline{flex:1;height:2px;border-radius:2px;background:linear-gradient(90deg,#E4E7EC,transparent)}
.fm-m{display:grid;grid-template-columns:minmax(0,1fr) 84px minmax(0,1fr);align-items:center;padding:11px 16px;border-top:1px solid var(--fm-line)}
.fm-t{display:flex;align-items:center;gap:10px;min-width:0;font-size:14px;font-weight:600}
.fm-t.r{flex-direction:row-reverse;text-align:right}
.fm-t .nm{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.fm-logo{position:relative;width:30px;height:30px;flex-shrink:0;display:inline-block}
.fm-logo .fm-fp{position:absolute;inset:0;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:9px;font-weight:800;color:#475467;background:#F2F4F7;border:1px solid #E4E7EC}
.fm-logo img{position:relative;width:30px;height:30px;object-fit:contain;display:block}
.fm-c{display:flex;flex-direction:column;align-items:center;gap:2px}
.fm-score{font-weight:800;font-size:16px;color:var(--fm-text);white-space:nowrap}
.fm-time{font-size:13px;font-weight:600;color:var(--fm-sub);white-space:nowrap}
.fm-livepill{display:inline-block;padding:3px 10px;border-radius:999px;background:var(--fm-green);color:#fff;font-size:12px;font-weight:800;animation:fmpulse 2s infinite}
@keyframes fmpulse{0%,100%{opacity:1}50%{opacity:.75}}
.fm-mdate{font-size:10px;color:var(--fm-sub);white-space:nowrap}
.fm-empty{padding:14px 16px;color:var(--fm-sub);font-size:13px}
.fm-heroimg{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;background:#EAECF0}
.fm-nbody{padding:13px 16px 15px}
.fm-t1{font-size:16.5px;font-weight:800;line-height:1.42}
.fm-t1 a:hover{color:var(--fm-green)}
.fm-meta{display:flex;align-items:center;gap:7px;margin-top:9px;font-size:11.5px;color:var(--fm-sub)}
.fm-ava{width:18px;height:18px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:9px;font-weight:800;color:#fff;flex-shrink:0}
.fm-nrow{display:flex;gap:12px;align-items:center;padding:11px 16px;border-top:1px solid var(--fm-line)}
.fm-thumb{width:84px;height:84px;border-radius:12px;object-fit:cover;flex-shrink:0;background:#EAECF0;display:block}
.fm-thumb-fb{width:84px;height:84px;border-radius:12px;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:800;color:#fff}
.fm-nbody2{min-width:0;flex:1}
.fm-t2{font-size:14px;font-weight:700;line-height:1.4;color:var(--fm-text);display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.fm-nrow:hover .fm-t2{color:var(--fm-green)}
.fm-teams{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;padding:2px 16px 16px}
.fm-team{border-radius:16px;padding:13px 12px 11px;color:#fff;position:relative;overflow:hidden;min-height:142px;display:flex;flex-direction:column;text-decoration:none;cursor:pointer;box-shadow:0 2px 8px rgba(16,24,40,.10);transition:transform .18s ease,box-shadow .18s ease}
.fm-container a.fm-team,.fm-container a.fm-team:hover{color:#fff}
.fm-team:hover{transform:translateY(-3px);box-shadow:0 10px 22px rgba(16,24,40,.24);text-decoration:none;color:#fff}
.fm-team::before{content:'';position:absolute;top:-20%;left:-70%;width:45%;height:140%;background:linear-gradient(105deg,transparent,rgba(255,255,255,.30),transparent);transform:skewX(-20deg);transition:left .55s ease;pointer-events:none;z-index:1}
.fm-team:hover::before{left:135%}
.fm-team::after{content:'';position:absolute;inset:0;background:radial-gradient(120% 120% at 100% 0%,rgba(255,255,255,.18),transparent 55%);pointer-events:none}
.fm-team .top{display:flex;align-items:center;gap:10px;position:relative;z-index:2}
.fm-team img{width:44px;height:44px;object-fit:contain;flex-shrink:0;filter:drop-shadow(0 4px 10px rgba(0,0,0,.28))}
.fm-team .nm{font-size:15.5px;font-weight:800;letter-spacing:.01em;line-height:1.25;min-width:0}
.fm-team .nx{position:relative;z-index:2;margin-top:auto;padding-top:8px;font-size:11.5px;opacity:.95;display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.fm-team .ha{font-size:10px;font-weight:800;background:rgba(255,255,255,.22);border-radius:6px;padding:1px 6px;flex-shrink:0}
.fm-team .cta{position:relative;z-index:2;margin-top:8px;padding-top:7px;border-top:1px solid rgba(255,255,255,.24);font-size:11px;font-weight:700;opacity:.95;display:flex;align-items:center;justify-content:space-between;letter-spacing:.02em}
.fm-team .cta .arr{transition:transform .18s;font-size:13px}
.fm-team:hover .cta .arr{transform:translateX(3px)}
.fm-form{display:flex;gap:4px;position:relative;z-index:2;margin-top:8px}
.fm-fb2{width:17px;height:17px;border-radius:50%;font-size:10px;font-weight:800;display:flex;align-items:center;justify-content:center;color:#fff}
.fm-fb2.w{background:#12B76A}
.fm-fb2.d{background:rgba(255,255,255,.35)}
.fm-fb2.l{background:rgba(0,0,0,.30)}
@media(max-width:640px){.fm-teams{grid-template-columns:1fr 1fr}.fm-team .nm{font-size:14px}}
.fm-foot{text-align:center;color:var(--fm-sub);font-size:11px;line-height:1.9;padding:12px 16px 20px}
@media(max-width:560px){.fm-m{grid-template-columns:minmax(0,1fr) 64px minmax(0,1fr)}.fm-hero h1{font-size:21px}.fm-thumb,.fm-thumb-fb{width:70px;height:70px}}"""

# ==================== 工具函数 ====================
def esc(s):
    return _html.escape(str(s or ''), quote=True)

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

def time_ago(dt):
    """北京 datetime -> 'x分钟前 / x小时前 / x天前 / M月d日'"""
    if not dt:
        return ''
    secs = (now_bj() - dt).total_seconds()
    if secs < 0:
        return dt.strftime('%m月%d日').lstrip('0').replace('月0', '月')
    if secs < 3600:
        return f'{max(1, int(secs // 60))}分钟前'
    if secs < 86400:
        return f'{int(secs // 3600)}小时前'
    if secs < 5 * 86400:
        return f'{int(secs // 86400)}天前'
    return f'{dt.month}月{dt.day}日'

def bj_time_str(utc_str):
    dt = parse_dt(utc_str)
    return dt.strftime('%H:%M') if dt else '?'

def bj_full_cn(utc_str):
    """UTC ISO -> '7月25日 周六 03:00' (北京时间)"""
    dt = parse_dt(utc_str)
    if not dt:
        return '?'
    wd = ['一', '二', '三', '四', '五', '六', '日'][dt.weekday()]
    return f'{dt.month}月{dt.day}日 周{wd} {dt.strftime("%H:%M")}'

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
    if parsed.scheme not in ('http', 'https') or host != 'site.api.espn.com':
        raise ValueError('拒绝非 ESPN API 请求地址')
    if parsed.username or parsed.password:
        raise ValueError('ESPN API URL 不得内嵌凭据')


def _espn_get(url):
    """ESPN site API GET -> dict (失败返回 None); 必须带浏览器 UA。"""
    import urllib.request
    validate_espn_api_url(url)
    try:
        req = urllib.request.Request(url, headers={'User-Agent': ESPN_UA})
        with urllib.request.urlopen(req, timeout=20) as r:
            return json.loads(r.read().decode('utf-8', 'replace'))
    except Exception:
        return None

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


def logo_html(team_id, abbr='', size=26):
    """队徽: ESPN CDN 图, 加载失败时露出底下的缩写圆形占位徽章"""
    code = (abbr or '?').strip().upper()[:3] or '?'
    fb = f'<span class="fm-fp">{esc(code)}</span>'
    if team_id:
        return (f'<span class="fm-logo">{fb}'
                f'<img src="{team_logo(team_id)}" referrerpolicy="no-referrer" alt="{esc(abbr)}" '
                f'loading="eager" onerror="this.remove()"></span>')
    return f'<span class="fm-logo">{fb}</span>'

def comp_display(m):
    """赛事显示名 + 联赛徽标 id (可能为 None)"""
    comp = m.get('competition') or {}
    cid = comp.get('id', '') or ''
    name = comp.get('name', '') or '其他'
    if cid in COMP_MAP:
        cn, lid = COMP_MAP[cid]
        return cn, lid
    return name, None

def source_avatar(source):
    """新闻来源圆形字母头像"""
    s = (source or '?').strip()
    letter = esc(s[0].upper()) if s else '?'
    color = SOURCE_COLORS.get(s, '#667085')
    return f'<span class="fm-ava" aria-hidden="true" style="background:{color}">{letter}</span>'

def news_meta_html(item):
    """来源头像 + 来源名 + 相对时间"""
    _, source = split_news_title(item)
    dt = parse_pub_date(item)
    # 绝对时间: 相对时间在构建时算定, 隔天再读就失真
    ago = f'{dt.month:02d}.{dt.day:02d} {dt.strftime("%H:%M")}' if dt else ''
    bits = [source_avatar(source)]
    if source:
        bits.append(f'<span>{esc(source)}</span>')
    if ago:
        bits.append(f'<span>· {ago}</span>')
    return f'<div class="fm-meta">{"".join(bits)}</div>'

# ==================== 渲染: 比赛 ====================
def fm_match_row(m, report_date=None):
    """FotMob 比赛行: 主队名+队徽 | 中央比分/时间 | 队徽+客队名"""
    reference_date = bj_date_str(target_date=report_date)
    comps = m.get('competitors', [])
    if len(comps) < 2:
        return ''
    ht, at = comps[0].get('team') or {}, comps[1].get('team') or {}
    hn = esc(ht.get('short_name') or ht.get('name') or '?')
    an = esc(at.get('short_name') or at.get('name') or '?')
    h_logo = logo_html(ht.get('id'), ht.get('abbreviation', ''))
    a_logo = logo_html(at.get('id'), at.get('abbreviation', ''))

    scores = m.get('scores') or {}
    hs, as_ = scores.get('home'), scores.get('away')
    if hs is None:
        hs = comps[0].get('score')
    if as_ is None:
        as_ = comps[1].get('score')

    eid = m.get('id', '')
    link = f'https://www.espn.com/soccer/match/_/gameId/{eid}' if eid else '#'

    sub = ''
    if is_closed(m):
        # 比分缺失时回落 "-", 避免渲染 "None - None"
        hs_d = hs if hs is not None else '-'
        as_d = as_ if as_ is not None else '-'
        center = f'<a href="{link}" class="fm-score">{hs_d} - {as_d}</a>'
        if match_bj_date(m) != reference_date:
            sub = f'<span class="fm-mdate">{esc(match_bj_date(m)[5:].replace("-", "/"))}</span>'
    elif is_live(m):
        if hs is None or as_ is None:
            # 数据源遗留的假 not_started (无比分): 降级为开球时间, 不渲染 "None - None LIVE"
            center = f'<span class="fm-time">{bj_time_str(m.get("start_time"))}</span>'
        else:
            center = f'<a href="{link}" class="fm-livepill">{hs} - {as_} LIVE</a>'
    else:
        center = f'<span class="fm-time">{bj_time_str(m.get("start_time"))}</span>'
        d = match_bj_date(m)
        if d and d != reference_date:
            dt = parse_dt(m.get('start_time'))
            sub = f'<span class="fm-mdate">{dt.month}/{dt.day}</span>' if dt else ''
    return (f'<div class="fm-m">'
            f'<div class="fm-t">{h_logo}<span class="nm">{hn}</span></div>'
            f'<div class="fm-c">{center}{sub}</div>'
            f'<div class="fm-t r"><span class="nm">{an}</span>{a_logo}</div></div>')

def fm_match_block(events, limit=14, report_date=None):
    """按赛事分组的比赛列表 HTML — 按中文名合并别名组 (如 uefa.champions/champions-league),
    组序固定为 COMP_ORDER 白名单优先级; report_date 统一跨午夜补跑的刊期。"""
    groups = {}
    for e in events[:limit]:
        comp = e.get('competition') or {}
        cid = comp.get('id') or ''
        cn, lid = comp_display(e)
        key = cn  # 中文显示名为组键, 自动合并别名
        if key not in groups:
            groups[key] = {'lid': lid, 'cid': cid, 'evs': []}
        groups[key]['evs'].append(e)
        if groups[key]['lid'] is None and lid:
            groups[key]['lid'] = lid

    def _sort_key(k):
        cid = CID_CANON.get(groups[k]['cid'], groups[k]['cid'])
        return COMP_ORDER.index(cid) if cid in COMP_ORDER else len(COMP_ORDER)

    out = []
    for key in sorted(groups.keys(), key=_sort_key):
        g = groups[key]
        logo = (f'<img src="{ESPN_LEAGUE_LOGO}/{g["lid"]}.png" alt="" loading="eager" '
                f'onerror="this.remove()">') if g['lid'] else ''
        out.append(f'<div class="fm-league">{logo}<span>{esc(key)}</span>'
                   f'<span class="fm-lgline"></span></div>')
        out.extend(fm_match_row(e, report_date=report_date) for e in g['evs'])
    return ''.join(out)

def fm_section(title, inner, count=0):
    chip = f'<span class="fm-count">{count}</span>' if count else ''
    return f'<div class="fm-card"><div class="fm-sec-title">{esc(title)}{chip}</div>{inner}</div>'

# ==================== 渲染: 新闻 ====================
def news_picture(item, hero=False):
    picture = item.get('image') or ''
    title = item.get('title') or ''
    label = '配图暂不可用' if hero else (item.get('source') or '?')[:1]
    cls = 'fm-heroimg' if hero else 'fm-thumb'
    fallback = f'<span class="fm-thumb-fb" aria-hidden="true"{" hidden" if picture else ""}>{esc(label)}</span>'
    if not picture:
        return fallback
    return (f'<span class="fm-news-picture"><img class="{cls}" src="{esc(picture)}" '
            f'alt="{esc(title)}" loading="eager" referrerpolicy="no-referrer" '
            f'onerror="this.hidden=true; this.nextElementSibling.hidden=false">{fallback}</span>')


def fm_news_hero(item):
    title = item.get('title', '')
    summary = f'<p class="fm-news-summary">{esc(item["summary"])}</p>' if item.get('summary') else ''
    language = '<span class="fm-lang">英</span>' if item.get('english') else ''
    return (f'<div class="fm-card">{news_picture(item, hero=True)}'
            f'<div class="fm-nbody"><div class="fm-t1"><a href="{esc(item.get("link", "#"))}">'
            f'{esc(title)}</a>{language}</div>{summary}{news_meta_html(item)}</div></div>')


def fm_news_row(item):
    title = item.get('title', '')
    summary = f'<p class="fm-news-summary">{esc(item["summary"])}</p>' if item.get('summary') else ''
    language = '<span class="fm-lang">英</span>' if item.get('english') else ''
    return (f'<a class="fm-nrow" href="{esc(item.get("link", "#"))}">{news_picture(item)}'
            f'<div class="fm-nbody2"><div class="fm-t2">{esc(title)}{language}</div>'
            f'{summary}{news_meta_html(item)}</div></a>')


# ==================== 渲染: 关注球队 ====================
def _form_badges(tid, closed_events, limit=5):
    """近 N 场胜/平/负圆点 (最新在右; 只统计 150 天内的比赛)"""
    cutoff = now_bj() - timedelta(days=150)
    recent = []
    for m in closed_events:
        dt = parse_dt(m.get('start_time'))
        if dt and dt >= cutoff:
            recent.append(m)
    recent.sort(key=lambda x: x.get('start_time', ''), reverse=True)
    badges = []
    for m in recent[:limit]:
        mine, other = None, None
        for c in m.get('competitors', []):
            if str(safe(c, 'team', 'id', default='')) == str(tid):
                mine = c
            else:
                other = c
        if mine is None or other is None:
            continue
        try:
            ms, os_ = int(mine.get('score', 0) or 0), int(other.get('score', 0) or 0)
        except (TypeError, ValueError):
            continue
        if ms > os_:
            badges.append('<span class="fm-fb2 w">胜</span>')
        elif ms == os_:
            badges.append('<span class="fm-fb2 d">平</span>')
        else:
            badges.append('<span class="fm-fb2 l">负</span>')
    badges.reverse()
    return ''.join(badges)

def fm_team_card(tid, info, events):
    """FotMob 关注队卡: 队色底 + 大队徽 + 队名 + 近 5 场战绩 + 下一场"""
    future = sorted([m for m in events if is_future(m)], key=lambda x: x.get('start_time', ''))
    closed = [m for m in events if is_closed(m)]
    form_html = _form_badges(tid, closed)

    if future:
        nxt = future[0]
        opp, ha = '?', ''
        for c in nxt.get('competitors', []):
            if str(safe(c, 'team', 'id', default='')) == str(tid):
                ha = '主' if c.get('qualifier') == 'home' else '客'
            else:
                t = c.get('team') or {}
                opp = t.get('short_name') or t.get('name') or '?'
        ha_html = f'<span class="ha">{ha}</span>' if ha else ''
        next_html = f'{ha_html}<span>{esc(opp)}</span><span>{esc(bj_full_cn(nxt.get("start_time")))}</span>'
    else:
        next_html = '<span>暂无已公布的赛程</span>'

    form_row = f'<div class="fm-form">{form_html}</div>' if form_html else ''
    return (f'<a class="fm-team" href="/football/teams/{info["slug"]}.html" '
            f'style="background:linear-gradient(135deg,{info["color"]} 0%,{info["color2"]} 100%)">'
            f'<div class="top"><img src="{team_logo(tid)}" referrerpolicy="no-referrer" alt="{esc(info["name"])}" '
            f'loading="eager" onerror="this.remove()">'
            f'<div class="nm">{esc(info["name"])}</div></div>{form_row}'
            f'<div class="nx">{next_html}</div>'
            f'<div class="cta"><span>球队详情 · 实时数据</span><span class="arr">›</span></div></a>')

# ==================== 渲染: Hero / 页脚 ====================
def fm_hero(edition_cn, chips, report_date=None):
    chips_html = ''.join(f'<span class="fm-chip">{c}</span>' for c in chips if c)
    return (f'<div class="fm-card fm-hero">'
            f'<div class="fm-kicker"><span class="fm-pulse"></span><span>足球日报 · {edition_cn}</span></div>'
            f'<h1>⚽ 足球{edition_cn}</h1>'
            f'<div class="fm-date">{bj_date_cn(report_date)} · 抓取于 {now_bj().strftime("%H:%M")} (GMT+8)</div>'
            f'<div class="fm-chips">{chips_html}</div></div>')

def fm_footer(sources=()):
    names = ['ESPN'] + [name for name in dict.fromkeys(sources) if name and name != 'ESPN']
    return (f'<div class="fm-foot">数据来源 {esc(" · ".join(names))}<br>'
            f'生成于 {now_bj().strftime("%Y-%m-%d %H:%M")} 北京时间</div>')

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

def generate_report(edition, target_date=None):
    """edition: 'morning' | 'evening' — 同一 FotMob 模版, 比赛板块侧重不同。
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
    ev_yday = sorted([e for e in raw if match_bj_date(e) == yday_str], key=lambda x: x.get('start_time', ''))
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
    news = ([hero_item] if hero_item else []) + mine + headline_rows + transfers + feed
    translate_news(news)
    if not os.environ.get('DISABLE_NEWS_IMAGES'):
        news_thumbnails(news, POSTS_DIR.parent / 'football/assets/news')



    # 副标题: 自动提炼当天头条 (头条大图 + 时下人气前几条), 无新闻时回落固定文案
    news_tops = ([hero_item] if hero_item else []) + headline_rows
    subtitle = make_subtitle(news_tops) or '足坛新闻 + 转会动态 + 赛程速览 (FotMob 风)'

    # ---- 3. Hero chips ----
    n_matches = len(ev_today)
    n_news = (1 if hero_item else 0) + len(mine) + len(headline_rows) + len(transfers) + len(feed)
    chips = []
    if edition == 'morning' and n_matches:
        chips.append(f'⚽ 今日比赛 {n_matches} 场')
    elif edition == 'evening' and today_closed:
        chips.append(f'⚽ 今日已赛 {len(today_closed)} 场')
    chips.append(f'🗞️ 足坛新闻 {n_news} 条')
    # 关注队最近的一场未赛 -> 距开赛天数
    nxt_all = []
    for tid, tev in team_events.items():
        fut = sorted([m for m in tev if is_future(m)], key=lambda x: x.get('start_time', ''))
        if fut:
            nxt_all.append((parse_dt(fut[0].get('start_time')), tid))
    if nxt_all:
        dt0, tid0 = min(nxt_all, key=lambda x: x[0])
        days = (dt0.date() - now_bj().date()).days
        if days > 0:
            chips.append(f'🗓️ 距{FOLLOWED_TEAMS[tid0]["name"]}下一场 {days} 天')
    # 转会窗 chip 按季节显示 (夏窗 6-8 月, 冬窗 1 月), 非窗口期不展示
    _month = target_date.month
    if _month in (6, 7, 8):
        chips.append('🪟 夏季转会窗进行中')
    elif _month == 1:
        chips.append('🪟 冬季转会窗进行中')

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
cover_color: '#F3F5F7'
tags:
  - 足球
  - {edition_cn}
  - 转会窗
  - 数据驱动
categories:
  - 足球日报
---
<style>{FM_CSS}</style>
<div class="fm-container">""")

    html_parts.append(fm_hero(edition_cn, chips, report_date=target_date))

    # 比赛板块 (fm_match_block 默认截断 14 行, 角标场次数同步截断)
    if edition == 'morning':
        if recent_closed:
            html_parts.append(fm_section('昨夜今晨', fm_match_block(recent_closed, report_date=target_date), min(len(recent_closed), 14)))
        if today_live or today_up:
            evs = today_live + today_up
            html_parts.append(fm_section('今日比赛', fm_match_block(evs, report_date=target_date), min(len(evs), 14)))
        # 今日无未赛时预告明晨赛事 (美洲赛事集中在北京时间清晨)
        if not (today_live or today_up) and tmrw_up:
            html_parts.append(fm_section('明晨预告', fm_match_block(tmrw_up[:10], report_date=target_date), len(tmrw_up[:10])))
    else:
        if today_closed or today_live:
            evs = today_live + today_closed
            html_parts.append(fm_section('今日战报', fm_match_block(evs, report_date=target_date), min(len(evs), 14)))
        upcoming = today_up + tmrw_up
        if upcoming:
            html_parts.append(fm_section('待赛', fm_match_block(upcoming, report_date=target_date), min(len(upcoming), 14)))
    if not (recent_closed or today_closed or today_live or today_up or tmrw_up):
        html_parts.append('<div class="fm-card"><div class="fm-empty">🏖️ 休赛期 — 今日无主流赛事, 足坛动态详见下方新闻。</div></div>')

    # 头条
    if hero_item:
        html_parts.append(fm_news_hero(hero_item))
    if mine:
        html_parts.append(fm_section('我的球队', ''.join(fm_news_row(n) for n in mine), len(mine)))
    if headline_rows:
        html_parts.append(fm_section('时下人气', ''.join(fm_news_row(n) for n in headline_rows), len(headline_rows)))

    # 转会窗
    if transfers:
        html_parts.append(fm_section('转会窗', ''.join(fm_news_row(n) for n in transfers), len(transfers)))

    # 关注球队
    team_cards = ''.join(fm_team_card(tid, info, team_events.get(tid, []))
                         for tid, info in FOLLOWED_TEAMS.items())
    html_parts.append(fm_section('我的关注', f'<div class="fm-teams">{team_cards}</div>'))

    # 足坛动态
    if feed:
        html_parts.append(fm_section('足坛动态', ''.join(fm_news_row(n) for n in feed), len(feed)))

    html_parts.append(fm_footer(n.get('source') for n in news))
    html_parts.append('</div>')
    return '\n'.join(html_parts)

# ==================== 归档页更新 ====================
def update_archive_index():
    """保留归档入口；Hexo 从 front matter 生成逐月页面。"""
    archive_path = POSTS_DIR.parent / "football" / "index.html"
    atomic_write_text(archive_path, "---\ntitle: 足球日报\nlayout: football\n---\n")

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

    parser = argparse.ArgumentParser(description='足球日报 v6 · FotMob 版')
    parser.add_argument('edition', nargs='?', choices=['morning', 'evening'], help='早报或晚报')
    parser.add_argument('--preview', action='store_true', help='只写到 D:/WorkBuddy-Outputs 备份')
    parser.add_argument('--archive-only', action='store_true', help='只重新生成 /football/ 归档页, 不拉取数据')
    dates = parser.add_mutually_exclusive_group()
    dates.add_argument('--date', type=date.fromisoformat, help='指定北京时间刊期')
    dates.add_argument('--scheduled-at', type=datetime.fromisoformat, help='GitHub 定时运行创建时间')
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

    print(f'=== ⚽ 足球日报 v6 · FotMob 版 · {edition} ===')
    print(f'实际北京时间: {bj_date_cn()} {now_bj().strftime("%H:%M")}')
    print(f'目标刊期(北京): {bj_date_cn(target_date)}')
    print(f'输出目录: {POSTS_DIR}')
    print()

    if not args.preview and filepath.exists():
        print(f'⏭️ {filename} 已存在，跳过重复生成与覆盖。')
        update_archive_index()
        return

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

    print(f'\n🎉 完成。')

if __name__ == '__main__':
    main()
