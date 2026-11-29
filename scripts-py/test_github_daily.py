#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""GitHub 日报的离线单元测试（不访问 GitHub API）。"""

import os
import tempfile
import unittest
from datetime import date, datetime
from pathlib import Path
from unittest import mock

import github_daily as daily


def commit_item(sha, when="2026-11-28T02:00:00+08:00", bot=False):
    identity = "github-actions[bot]" if bot else "Axtrivc"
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
            "message": "feat: test coverage",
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

    def test_active_branch_results_are_deduplicated_by_full_sha(self):
        target = date(2026, 11, 28)
        first = daily.normalize_commit(commit_item("1" * 40), target)
        duplicate = daily.normalize_commit(commit_item("1" * 40), target)
        non_default = daily.normalize_commit(commit_item("2" * 40), target)
        with mock.patch.object(daily, "search_commits", return_value=[first]), \
             mock.patch.object(daily, "commits_from_active_branches", return_value=[duplicate, non_default]):
            commits = daily.collect_commits("Axtrivc", target, {})
        self.assertEqual(len(commits), 2)
        self.assertEqual({c["full_sha"] for c in commits}, {"1" * 40, "2" * 40})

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
