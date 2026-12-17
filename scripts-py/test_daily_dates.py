#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""足球日报刊期的离线轻量回归测试（不访问任何数据源）。"""

import os
import sys
import tempfile
import unittest
from datetime import date, datetime
from pathlib import Path
from unittest import mock

# 避免导入生成器时在本机默认备份目录创建目录。
_TEST_BACKUP = tempfile.TemporaryDirectory()
os.environ["BACKUP_DIR"] = _TEST_BACKUP.name

import football_daily_v2 as football  # noqa: E402


class FootballReportDateTests(unittest.TestCase):
    def test_evening_rolls_back_between_midnight_and_0559(self):
        midnight = datetime(2026, 11, 29, 0, 0, tzinfo=football.BJ)
        early = datetime(2026, 11, 29, 1, 55, tzinfo=football.BJ)
        boundary = datetime(2026, 11, 29, 5, 59, tzinfo=football.BJ)
        self.assertEqual(football.resolve_report_date("evening", midnight), date(2026, 11, 28))
        self.assertEqual(football.resolve_report_date("evening", early), date(2026, 11, 28))
        self.assertEqual(football.resolve_report_date("evening", boundary), date(2026, 11, 28))

    def test_evening_at_0600_and_morning_keep_current_date(self):
        at_six = datetime(2026, 11, 29, 6, 0, tzinfo=football.BJ)
        early = datetime(2026, 11, 29, 1, 55, tzinfo=football.BJ)
        self.assertEqual(football.resolve_report_date("evening", at_six), date(2026, 11, 29))
        self.assertEqual(football.resolve_report_date("morning", early), date(2026, 11, 29))

    def test_scheduled_evening_delayed_past_morning_keeps_previous_edition(self):
        created = datetime.fromisoformat("2026-12-11T03:36:00+00:00")
        self.assertEqual(football.resolve_scheduled_date("evening", created), date(2026, 12, 10))
        self.assertEqual(football.resolve_scheduled_date("morning", created), date(2026, 12, 11))

    def test_all_report_date_fields_use_the_same_target(self):
        target = date(2026, 11, 28)
        with mock.patch.object(football, "get_daily_matches", return_value=[]), \
             mock.patch.object(football, "get_extra_league_events", return_value=[]), \
             mock.patch.object(football, "get_team_events", return_value=[]), \
             mock.patch.object(football, "get_standings", return_value={}), \
             mock.patch.object(football, "collect_news", return_value=(None, [], [], [], [])):
            md = football.generate_report("evening", target_date=target)

        self.assertIn("title: 足球晚报", md)
        self.assertIn("2026年11月28日 星期六", md)
        self.assertIn('<div class="fd">', md)
        self.assertNotIn("<style>", md)
        self.assertIn("date: 2026-11-28 20:00:00", md)
        self.assertNotIn("date: 2026-11-29 20:00:00", md)

    def test_preview_preserves_existing_post_and_uses_rollback_date(self):
        actual = datetime(2026, 11, 29, 0, 0, tzinfo=football.BJ)
        target = date(2026, 11, 28)
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            posts = root / "posts"
            backup = root / "backup"
            posts.mkdir()
            backup.mkdir()
            existing = posts / "football-evening-2026-11-28.md"
            existing.write_text("keep-existing-report", encoding="utf-8")
            with mock.patch.object(football, "POSTS_DIR", posts), \
                 mock.patch.object(football, "D", backup), \
                 mock.patch.object(football, "now_bj", return_value=actual), \
                 mock.patch.object(football, "generate_report", return_value="preview-body") as generate, \
                 mock.patch.object(football, "update_archive_index") as update_archive, \
                 mock.patch.dict(os.environ, {"GITHUB_OUTPUT": ""}), \
                 mock.patch.object(sys, "argv", ["football_daily_v2.py", "evening", "--preview"]):
                football.main()

            preview = backup / "football-evening-preview-2026-11-28.md"
            self.assertEqual(preview.read_text(encoding="utf-8"), "preview-body")
            self.assertEqual(existing.read_text(encoding="utf-8"), "keep-existing-report")
            self.assertFalse((backup / "football-evening-2026-11-28.md").exists())
            generate.assert_called_once_with("evening", target_date=target)
            update_archive.assert_not_called()

    def test_existing_report_is_not_overwritten(self):
        target = date(2026, 11, 28)
        with tempfile.TemporaryDirectory() as tmp:
            posts = Path(tmp)
            path = posts / "football-evening-2026-11-28.md"
            path.write_text("keep-existing-report", encoding="utf-8")
            old_posts = football.POSTS_DIR
            try:
                football.POSTS_DIR = posts
                with mock.patch.object(football, "resolve_report_date", return_value=target), \
                     mock.patch.object(football, "generate_report", side_effect=AssertionError("不应重新生成")), \
                     mock.patch.object(football, "update_archive_index"), \
                     mock.patch.object(sys, "argv", ["football_daily_v2.py", "evening"]):
                    football.main()
            finally:
                football.POSTS_DIR = old_posts
            self.assertEqual(path.read_text(encoding="utf-8"), "keep-existing-report")

    def test_espn_api_url_validation(self):
        football.validate_espn_api_url("https://site.api.espn.com/apis/site/v2/sports/soccer/eng.1/scoreboard")
        with self.assertRaises(ValueError):
            football.validate_espn_api_url("http://localhost/apis/site/v2/sports/soccer/eng.1/scoreboard")


if __name__ == "__main__":
    try:
        unittest.main()
    finally:
        _TEST_BACKUP.cleanup()
