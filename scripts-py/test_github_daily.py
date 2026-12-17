#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""GitHub 日报的离线单元测试（不访问 GitHub API）。"""

import io
import os
import sys
import tempfile
import unittest
from contextlib import redirect_stdout
from datetime import date, datetime
from pathlib import Path
from unittest import mock

import github_daily as daily


def commit_item(sha, when="2026-11-28T02:00:00+08:00", bot=False, message="feat: test coverage"):
    identity = bot if isinstance(bot, str) else ("github-actions[bot]" if bot else "Axtrivc")
    return {
        "sha": sha,
        "html_url": f"https://github.com/Axtrivc/example/commit/{sha}",
        "author": {"login": identity},
        "committer": {"login": identity},
        "repository": {
            "name": "example",
            "full_name": "Axtrivc/example",
            "html_url": "https://github.com/Axtrivc/example",
        },
        "commit": {
            "message": message,
            "author": {"name": identity},
            "committer": {"name": identity, "date": when},
        },
    }


class GithubDailyTests(unittest.TestCase):
    def test_activity_token_has_priority_and_only_name_is_returned(self):
        env = {
            "GH_ACTIVITY_TOKEN": "placeholder-pat",
            "GH_TOKEN": "placeholder-legacy",
            "GITHUB_TOKEN": "placeholder-actions",
        }
        with mock.patch.dict(os.environ, env, clear=True):
            headers, source = daily.github_auth_headers()
        self.assertEqual(source, "GH_ACTIVITY_TOKEN")
        self.assertNotIn(source, headers["Authorization"])

    def test_beijing_day_maps_to_exact_utc_bounds(self):
        start, end = daily.beijing_day_bounds(date(2026, 11, 28))
        self.assertEqual(start.isoformat(), "2026-11-27T16:00:00+00:00")
        self.assertEqual(end.isoformat(), "2026-11-28T16:00:00+00:00")

    def test_normalize_filters_bot_and_wrong_beijing_date(self):
        target = date(2026, 11, 28)
        self.assertIsNone(daily.normalize_commit(commit_item("a" * 40, bot=True), target))
        self.assertIsNone(daily.normalize_commit(commit_item("b" * 40, "2026-11-29T02:00:00+08:00"), target))
        valid = daily.normalize_commit(commit_item("c" * 40), target)
        self.assertEqual(valid["full_sha"], "c" * 40)
        self.assertEqual(valid["time"].date(), target)

    def test_any_bot_author_is_excluded(self):
        target = date(2026, 11, 28)
        for login in ("dependabot[bot]", "renovate[bot]", "github-actions[bot]"):
            with self.subTest(login=login):
                self.assertIsNone(daily.normalize_commit(commit_item("d" * 40, bot=login), target))

    def test_automated_commit_messages_are_excluded_even_from_own_account(self):
        target = date(2026, 11, 28)
        automated = [
            "feat(freebie): 白嫖日报 2026-12-16（43 条）",
            "chore(football): 足球日报 2026-12-16 晚报",
            "chore(github): GitHub 日报 2026-12-15",
            "docs: 自动更新 README",
            "Merge branch 'main' into refactor-d",
        ]
        for message in automated:
            with self.subTest(message=message):
                self.assertIsNone(daily.normalize_commit(commit_item("e" * 40, message=message), target))
        for message in ("fix(freebie): 清理历史隐私内容", "feat(football): 头版加入集锦", "chore: 升级依赖"):
            with self.subTest(message=message):
                self.assertIsNotNone(daily.normalize_commit(commit_item("f" * 40, message=message), target))

    def test_render_has_short_title_and_no_emoji(self):
        target = date(2026, 12, 16)
        commit = daily.normalize_commit(commit_item("9" * 40, "2026-12-16T10:00:00+08:00",
                                                    message="fix(tools): 修复 GPA 输入"), target)
        md = daily.render(target, [commit])
        title = next(line for line in md.splitlines() if line.startswith("title:"))
        self.assertEqual(title, "title: GitHub 日报 · 12月16日")
        self.assertLessEqual(len(title) - len("title: "), 18)
        self.assertNotRegex(md, "[\U0001F300-\U0001FAFF\u2600-\u27BF\u2B50]")
        self.assertNotIn("#0D1117", md)
        self.assertIn("1 修复", md)

    def test_no_report_when_only_automated_commits(self):
        target = date(2026, 12, 16)
        items = [commit_item("a" * 40, "2026-12-16T09:18:00+08:00", message="feat(freebie): 白嫖日报 2026-12-15（59 条）"),
                 commit_item("b" * 40, "2026-12-16T09:27:00+08:00", bot=True, message="chore(football): 日报")]
        with tempfile.TemporaryDirectory() as tmp:
            commits = [c for c in (daily.normalize_commit(i, target) for i in items) if c]
            with mock.patch.object(daily, "POSTS_DIR", tmp), \
                 mock.patch.object(sys, "argv", ["github_daily.py", "2026-12-16"]), \
                 mock.patch.dict(os.environ, {}, clear=True), \
                 mock.patch.object(daily, "collect_commits", return_value=commits), \
                 redirect_stdout(io.StringIO()):
                daily.main()
            self.assertEqual(list(Path(tmp).iterdir()), [])

    def test_active_branch_results_are_deduplicated_by_full_sha(self):
        target = date(2026, 11, 28)
        first = daily.normalize_commit(commit_item("1" * 40), target)
        duplicate = daily.normalize_commit(commit_item("1" * 40), target)
        non_default = daily.normalize_commit(commit_item("2" * 40), target)
        stdout = io.StringIO()
        with mock.patch.object(daily, "search_commits", return_value=[first]), \
             mock.patch.object(daily, "commits_from_active_branches", return_value=[duplicate, non_default]), \
             redirect_stdout(stdout):
            commits = daily.collect_commits("Axtrivc", target, {})
        self.assertEqual(len(commits), 2)
        self.assertEqual({c["full_sha"] for c in commits}, {"1" * 40, "2" * 40})
        output = stdout.getvalue()
        self.assertIn("Search Commits 命中(过滤后): 1 条", output)
        self.assertIn("最终去重命中: 2 条", output)

    def test_main_logs_token_type_and_search_range_without_values(self):
        cases = [
            ({"GH_ACTIVITY_TOKEN": "placeholder-pat"}, "GH_ACTIVITY_TOKEN"),
            ({"GITHUB_TOKEN": "placeholder-actions"}, "GITHUB_TOKEN"),
            ({}, "无"),
        ]
        for env, source in cases:
            with self.subTest(source=source):
                stdout = io.StringIO()
                with mock.patch.dict(os.environ, env, clear=True), \
                     mock.patch.object(sys, "argv", ["github_daily.py", "2026-11-28"]), \
                     mock.patch.object(daily, "collect_commits", return_value=[]), \
                     redirect_stdout(stdout):
                    daily.main()

                output = stdout.getvalue()
                self.assertIn(f"Token 来源: {source}", output)
                self.assertIn("查询北京时间区间: 2026-11-28 00:00:00 → 2026-11-29 00:00:00", output)
                self.assertIn("对应 UTC 区间: 2026-11-27 16:00:00Z → 2026-11-28 16:00:00Z", output)
                self.assertIn("均为 0", output)
                for token_value in env.values():
                    self.assertNotIn(token_value, output)

    def test_api_url_validation_and_safe_actions_output(self):
        daily.validate_github_api_url("https://api.github.com/users/Axtrivc/events")
        with self.assertRaises(ValueError):
            daily.validate_github_api_url("http://localhost/users/Axtrivc/events")
        with tempfile.TemporaryDirectory() as tmp:
            output = Path(tmp) / "set_output"
            with mock.patch.dict(os.environ, {"RUNNER_TEMP": tmp, "GITHUB_OUTPUT": str(output)}, clear=True):
                daily.export_report_date(date(2026, 11, 28))
            self.assertEqual(output.read_text(encoding="utf-8"), "report_date=2026-11-28\n")


if __name__ == "__main__":
    unittest.main()
