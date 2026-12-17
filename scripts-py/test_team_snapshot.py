#!/usr/bin/env python3
"""球队快照与归档标题的离线回归测试（不访问任何数据源）。

  python -m unittest discover -s scripts-py -p "test_*.py"
"""

import json
import os
import re
import sys
import tempfile
import unittest
from datetime import datetime, timedelta, timezone
from pathlib import Path
from unittest import mock

_TEST_BACKUP = tempfile.TemporaryDirectory()
os.environ["BACKUP_DIR"] = _TEST_BACKUP.name
sys.path.insert(0, str(Path(__file__).resolve().parent))

import football_titles_zh as titles  # noqa: E402
import team_snapshot as ts  # noqa: E402

BJ = timezone(timedelta(hours=8))
NOW = datetime(2026, 12, 17, 16, 30, tzinfo=BJ)
ARSENAL = "359"


def event(eid, when, home_id, away_id, state="post", home_score=None, away_score=None,
          league="eng.1", season_type="", status_name=""):
    """一场 ESPN schedule 事件的最小结构。"""
    def side(tid, ha, score):
        return {"homeAway": ha, "team": {"id": tid, "shortDisplayName": f"Team {tid}", "abbreviation": f"T{tid}"},
                "score": {"value": score, "displayValue": str(score)} if score is not None else None}
    return {
        "id": eid, "date": when.astimezone(timezone.utc).isoformat().replace("+00:00", "Z"),
        "league": {"slug": league, "name": league},
        "seasonType": {"name": season_type},
        "status": {"type": {"state": state, "name": status_name}},
        "competitions": [{"competitors": [side(home_id, "home", home_score), side(away_id, "away", away_score)],
                          "venue": {"fullName": "Emirates Stadium"}}],
        "links": [{"href": f"https://www.espn.com/soccer/match/_/gameId/{eid}"}],
    }


def standings(rows):
    return {"name": "English Premier League", "seasons": [{"displayName": "2026-27 English Premier League"}],
            "children": [{"name": "", "standings": {"entries": [
                {"team": {"id": tid, "shortDisplayName": f"Team {tid}"},
                 "stats": [{"name": "rank", "value": rank}, {"name": "gamesPlayed", "value": played},
                           {"name": "wins", "value": 10}, {"name": "ties", "value": 4}, {"name": "losses", "value": 1},
                           {"name": "pointsFor", "value": 25}, {"name": "pointsAgainst", "value": 12},
                           {"name": "pointDifferential", "displayValue": "+13"},
                           {"name": "points", "value": points}]}
                for rank, tid, played, points in rows]}}]}


class ParseTests(unittest.TestCase):
    def test_parse_event_from_team_view(self):
        names = {"360": "曼联"}
        away = ts.parse_event(event("1", NOW, "360", ARSENAL, "post", 1, 3), ARSENAL, names)
        self.assertFalse(away["home"])
        self.assertEqual((away["gf"], away["ga"], away["result"]), (3, 1, "W"))
        self.assertEqual(away["opp"]["name"], "曼联")
        self.assertEqual(away["comp_zh"], "英超")
        self.assertIsNone(ts.parse_event(event("2", NOW, "1", "2"), ARSENAL, names))

    def test_unknown_opponent_keeps_english_name(self):
        m = ts.parse_event(event("3", NOW, ARSENAL, "99999", "pre"), ARSENAL, {})
        self.assertEqual(m["opp"]["name"], "Team 99999")

    def test_postponed_is_not_upcoming(self):
        m = ts.parse_event(event("4", NOW + timedelta(days=2), ARSENAL, "1", "pre", status_name="STATUS_POSTPONED"),
                           ARSENAL, {})
        self.assertEqual(m["state"], "off")
        live, recent, upcoming = ts.split_events([m], NOW)
        self.assertEqual(upcoming, [])

    def test_cup_round_and_non_espn_link(self):
        raw = event("5", NOW, ARSENAL, "1", league="eng.league_cup", season_type="Quarterfinals")
        raw["links"] = [{"href": "https://evil.example/x"}]
        m = ts.parse_event(raw, ARSENAL, {})
        self.assertEqual(m["round"], "1/4 决赛")
        self.assertEqual(m["link"], "")

    def test_split_and_form_order(self):
        events = ts.merge_events([{"events": [
            event("10", NOW - timedelta(days=9), ARSENAL, "1", "post", 2, 2),
            event("11", NOW - timedelta(days=5), ARSENAL, "2", "post", 0, 1),
            event("12", NOW - timedelta(days=2), ARSENAL, "3", "post", 4, 1),
            event("13", NOW + timedelta(days=3), ARSENAL, "4", "pre"),
            event("13", NOW + timedelta(days=3), ARSENAL, "4", "pre"),  # 两份赛程重复，只留一场
            event("14", NOW - timedelta(hours=1), ARSENAL, "5", "pre"),  # 数据源遗留的「未赛」，已过开球时间
        ]}], ARSENAL, {})
        live, recent, upcoming = ts.split_events(events, NOW)
        self.assertIsNone(live)
        self.assertEqual([m["id"] for m in recent], ["12", "11", "10"])
        self.assertEqual(ts.form_string(recent), "DLW")
        self.assertEqual([m["id"] for m in upcoming], ["13"])

    def test_standings_pick_group_and_summary(self):
        table = ts.parse_standings(standings([(2, "382", 15, 28), (1, ARSENAL, 15, 34)]), ARSENAL, {ARSENAL: "阿森纳"})
        self.assertEqual([r["id"] for r in table["rows"]], [ARSENAL, "382"])
        me = ts.summary_from_table(table)
        self.assertEqual((me["rank"], me["points"], me["gd"], me["of"]), (1, 34, 13, 2))
        self.assertIsNone(ts.parse_standings(standings([(1, "1", 1, 3)]), ARSENAL, {}))

    def test_season_rules(self):
        self.assertEqual(ts.season_year("eng.1", NOW.date()), 2026)
        self.assertEqual(ts.season_year("eng.1", NOW.date().replace(month=6)), 2025)
        self.assertEqual(ts.season_year("usa.1", NOW.date().replace(month=3)), 2026)
        self.assertEqual(ts.season_label("eng.1", 2026), "2026-27")
        self.assertEqual(ts.season_label("uefa.nations", 2026), "2026")


class BuildTests(unittest.TestCase):
    def fake_get(self, fixtures):
        def get(url):
            for key, value in fixtures.items():
                if key in url:
                    return value
            return None
        return get

    def test_build_team_and_row(self):
        get = self.fake_get({  # 按顺序匹配：积分榜和名单的地址里也带 season=
            "standings?season=2026": standings([(1, ARSENAL, 15, 34), (2, "382", 15, 28)]),
            "/roster": {"athletes": []},
            "/news": {"articles": []},
            "fixture=true": {"events": [event("21", NOW + timedelta(days=3, hours=8), ARSENAL, "360", "pre")]},
            "schedule?season=2026": {"events": [event("20", NOW - timedelta(days=4), "1", ARSENAL, "post", 1, 4)]},
        })
        snap = ts.build_team("arsenal", now=NOW, get=get, names={"360": "曼联"})
        self.assertEqual(snap["next"]["opp"]["name"], "曼联")
        self.assertEqual(snap["form"], "W")
        self.assertEqual(snap["summary"]["rank"], 1)
        self.assertIn("squad", snap["errors"])
        row = ts.team_row(snap)
        self.assertEqual(set(row), {"slug", "id", "name", "league", "rank", "points", "played", "form", "next"})
        self.assertEqual(row["next"]["opponent"], "曼联")
        self.assertTrue(row["next"]["kickoff"].endswith("+08:00"))
        self.assertTrue(row["next"]["home"])

    def test_failed_fetch_keeps_previous_snapshot(self):
        previous = {
            "recent": [{"id": "9", "result": "W"}],
            "upcoming": [{"id": "old", "date": (NOW - timedelta(days=1)).isoformat()},
                         {"id": "new", "date": (NOW + timedelta(days=1)).isoformat()}],
            "table": {"rows": [{"me": True, "rank": 3, "points": 20, "played": 10, "won": 6, "drawn": 2, "lost": 2,
                                "gf": 1, "ga": 1, "gd": 0}], "year": 2026},
            "squad": [{"id": "p", "name": "P", "pos": "F", "goals": 2, "assists": 0}], "news": [{"title": "x"}],
        }
        snap = ts.build_team("arsenal", previous=previous, now=NOW, get=lambda url: None, names={})
        self.assertEqual(set(snap["errors"]), {"schedule", "standings", "squad", "news"})
        self.assertEqual([m["id"] for m in snap["upcoming"]], ["new"])  # 已过开球时间的不再算下一场
        self.assertEqual(snap["summary"]["rank"], 3)
        self.assertEqual(snap["news"], [{"title": "x"}])


class SeasonArchiveTests(unittest.TestCase):
    def match(self, eid, days, result, comp="eng.1", gf=1, ga=0):
        return {"id": eid, "date": (NOW + timedelta(days=days)).isoformat(), "comp": comp, "comp_zh": "英超",
                "round": "", "state": "post", "home": True, "opp": {"id": "1", "name": "对手"},
                "gf": gf, "ga": ga, "result": result, "link": "", "venue": "x"}

    def test_merge_accumulates_by_id_and_keeps_old_matches(self):
        first = ts.merge_season(None, "arsenal", "eng.1", 2026, [self.match("1", -20, "W"), self.match("2", -10, "D")], NOW)
        # 下一次只拉到最近一场：之前的比赛留在档案里，同 id 的新数据覆盖旧数据
        again = ts.merge_season(first, "arsenal", "eng.1", 2026, [self.match("2", -10, "L", gf=0, ga=1),
                                                                   self.match("3", -3, "W")], NOW)
        matches = again["seasons"]["2026-27"]["matches"]
        self.assertEqual([m["id"] for m in matches], ["1", "2", "3"])
        self.assertEqual(matches[1]["result"], "L")
        self.assertNotIn("venue", matches[0])
        self.assertEqual(again["current"], "2026-27")

    def test_merge_skips_other_seasons_and_unplayed(self):
        old = self.match("9", -400, "W")
        pre = dict(self.match("8", 2, "W"), state="pre")
        archive = ts.merge_season(None, "arsenal", "eng.1", 2026, [old, pre, self.match("1", -1, "W")], NOW)
        self.assertEqual([m["id"] for m in archive["seasons"]["2026-27"]["matches"]], ["1"])
        kept = ts.merge_season({"seasons": {"2025-26": {"matches": [old]}}}, "arsenal", "eng.1", 2026, [], NOW)
        self.assertIn("2025-26", kept["seasons"])

    def test_points_progress_counts_league_only(self):
        matches = [self.match("1", -9, "W"), self.match("2", -8, "W", comp="uefa.champions"),
                   self.match("3", -7, "D"), self.match("4", -6, "L")]
        self.assertEqual(ts.points_progress(matches, "eng.1"), [(1, 3), (2, 4), (3, 4)])

    def test_calendar_fixtures_are_future_and_limited(self):
        events = [{"state": "pre", "date": (NOW + timedelta(days=d)).isoformat()} for d in (-1, 1, 2, 3)]
        self.assertEqual(len(ts.calendar_fixtures(events, NOW, limit=2)), 2)
        self.assertTrue(all(ts.parse_time(m["date"]) > NOW for m in ts.calendar_fixtures(events, NOW)))


class CrestTests(unittest.TestCase):
    def test_crest_ids_are_numeric(self):
        snap = {"id": ARSENAL, "recent": [{"opp": {"id": "360"}}], "upcoming": [{"opp": {"id": ""}}],
                "table": {"rows": [{"id": "382"}, {"id": "x"}]}}
        self.assertEqual(ts.crest_ids(snap), {ARSENAL, "360", "382"})

    def test_missing_crest_is_remembered_and_not_retried(self):
        from urllib.error import HTTPError
        with tempfile.TemporaryDirectory() as tmp:
            calls = []

            def not_found(request, timeout=0):
                calls.append(request.full_url)
                raise HTTPError(request.full_url, 404, "Not Found", {}, None)

            with mock.patch("urllib.request.urlopen", not_found):
                self.assertEqual(ts.cache_crests({"134087"}, Path(tmp)), 0)
                self.assertEqual(json.loads((Path(tmp) / "missing.json").read_text()), ["134087"])
                ts.cache_crests({"134087"}, Path(tmp))
            self.assertEqual(len(calls), 1)


class TitleCacheTests(unittest.TestCase):
    """旧期标题被转义过两次（&amp;#x27;），归档页曾直接露出实体。"""

    def test_double_escaped_entities_decode(self):
        self.assertEqual(titles.clean("Gary Neville on Man Utd&amp;#x27;s team &amp;amp; fears"),
                         "Gary Neville on Man Utd's team & fears")

    def test_key_matches_archive_helper(self):
        # 与 scripts/football-archive.js 的 headlineKey 相同：NFKC、小写、只留字母和数字
        self.assertEqual(titles.headline_key("Ødegaard: 'needed' big win!"), "ødegaardneededbigwin")
        self.assertEqual(titles.headline_key("曼联 2-1"), "曼联21")

    def test_post_headlines_skip_translated_and_chinese(self):
        post = ('---\ndigest_title: "Arsenal agree deal"\ndigest_title_zh: "阿森纳达成协议"\n---\n'
                '<div class="fm-t2"><a href="#">Cunha&amp;#x27;s mindset<span class="fm-lang">英</span></a></div>'
                '<div class="fm-t2"><a href="#">曼联官宣新帅</a></div>')
        self.assertEqual(titles.post_headlines(post), ["Cunha's mindset"])


class DigestFrontMatterTests(unittest.TestCase):
    """日报 front matter 的 digest_lead / digest_next / digest_title_zh（PLAN 4.3 契约）。"""

    def match(self, eid, when, home, away, status="closed", hs=None, as_=None):
        return {"id": eid, "start_time": when.astimezone(timezone.utc).isoformat(), "status": status,
                "competition": {"id": "eng.1", "name": "Premier League"},
                "competitors": [{"team": {"id": home, "short_name": f"Team {home}"}, "score": hs},
                                {"team": {"id": away, "short_name": f"Team {away}"}, "score": as_}],
                "scores": {"home": hs, "away": as_}}

    def test_lead_uses_chinese_names_and_iso_kickoff(self):
        fd = ts.fd
        with mock.patch.object(fd, "zh_team_names", return_value={"364": "利物浦"}):
            lead = fd.digest_lead(self.match("1", NOW - timedelta(hours=12), "364", ARSENAL, "closed", 1, 2))
        self.assertEqual((lead["home"], lead["away"], lead["score"], lead["status"]), ("利物浦", "阿森纳", "1-2", "ft"))
        self.assertTrue(lead["followed"])
        self.assertTrue(lead["kickoff"].endswith("+08:00"))
        self.assertIsNone(fd.digest_lead(None))

    def test_next_is_one_row_per_team_sorted(self):
        fd = ts.fd
        with mock.patch.object(fd, "now_bj", return_value=NOW), \
                mock.patch.object(fd, "zh_team_names", return_value={}):
            rows = fd.digest_next({
                ARSENAL: [self.match("2", NOW + timedelta(days=4), ARSENAL, "360", "not_started"),
                          self.match("3", NOW + timedelta(days=9), "1", ARSENAL, "not_started")],
                "382": [self.match("4", NOW + timedelta(days=2), "9", "382", "not_started")],
                "83": [self.match("5", NOW - timedelta(days=1), "83", "9", "closed", 1, 0)],
            })
        self.assertEqual([(r["slug"], r["opponent"], r["home"]) for r in rows],
                         [("mancity", "Team 9", False), ("arsenal", "曼联", True)])

    def test_title_zh_only_when_translated(self):
        fd = ts.fd
        self.assertEqual(fd.chinese_title("Arsenal win", "阿森纳取胜"), "阿森纳取胜")
        self.assertEqual(fd.chinese_title("Arsenal win", "Arsenal win"), "")
        self.assertEqual(fd.chinese_title("曼联官宣", "曼联官宣"), "")


class PublicBuildTests(unittest.TestCase):
    """构建产物回归：没有二次转义的实体。需先 npx hexo generate；没有 public/ 时跳过。"""

    PUBLIC = Path(__file__).resolve().parents[1] / "public"

    @unittest.skipUnless((Path(__file__).resolve().parents[1] / "public" / "football" / "index.html").is_file(),
                         "未构建 public/")
    def test_no_double_escaped_entities(self):
        bad = re.compile(r"&amp;#(?:x[0-9a-f]+|\d+);", re.I)
        offenders = [str(p.relative_to(self.PUBLIC)) for p in self.PUBLIC.rglob("*")
                     if p.suffix in {".html", ".xml", ".json"} and bad.search(p.read_text(encoding="utf-8", errors="ignore"))]
        self.assertEqual(offenders, [])
        archives = [self.PUBLIC / "football" / "index.html", *self.PUBLIC.glob("football/[0-9]*/[0-9]*/index.html")]
        self.assertEqual([str(p) for p in archives if "&#x27;" in p.read_text(encoding="utf-8")], [])


if __name__ == "__main__":
    unittest.main()
