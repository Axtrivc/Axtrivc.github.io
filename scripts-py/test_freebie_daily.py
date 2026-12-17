#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""白嫖日报规整与检查的离线单元测试。"""

import unittest
from datetime import date

import freebie_daily as freebie

HEAD = """---
title: 白嫖日报 · 2026年12月16日 星期三
date: 2026-12-16 08:00:00
tags:
  - 白嫖日报
  - 免费试用
categories:
  - 白嫖日报
---
"""


def section(i, extra=""):
    return (f"### 服务{i:02d} 免费 ${i} 额度\n\n"
            f"官网核实：注册即送 ${i}，免绑卡。{extra}\n\n"
            f"🔍 跟进中 · 来源：@someone · [官网](https://example{i}.com/pricing)\n\n")


def muse(count, extra=""):
    intro = "> 🆓 免费薅羊毛日报\n\n今日新增 **%d** 条。\n\n## 试用额度\n\n" % count
    return HEAD + "\n" + intro + "".join(section(i, extra) for i in range(1, count + 1))


class FreebieNormalizeTests(unittest.TestCase):
    def test_free_form_becomes_capped_four_column_table(self):
        out = freebie.normalize(muse(43))
        rows = freebie.TABLE_ROW.findall(out.split("\n---\n", 1)[1])
        self.assertEqual(len(rows), 15)
        self.assertIn("| 名称 | 额度 | 门槛 | 来源 |", out)
        self.assertIn('description: "当天新发现 43 条免费额度与试用，表中列出 15 条。"', out)
        self.assertIn("title: 白嫖日报 · 12月16日", out)
        self.assertNotIn("###", out)
        self.assertNotRegex(out, freebie.ICONS)
        self.assertNotIn("@someone", out)
        self.assertEqual(freebie.problems(out), [])

    def test_row_fields_are_extracted(self):
        out = freebie.normalize(muse(1))
        self.assertIn("| 服务01 免费 $1 额度 | $1 额度 | 免绑卡 | [example1.com](<https://example1.com/pricing>) |", out)
        self.assertIn("全部列在表中", out)

    def test_parenthetical_without_amount_goes_to_terms(self):
        text = HEAD + "\n### OpenVPS $100 VPS 额度（须先绑卡）\n\n说明。\n\n🔍 跟进中 · [官网](https://openvps.dev)\n"
        out = freebie.normalize(text)
        self.assertIn("| OpenVPS $100 VPS 额度 | $100 | 须绑卡 |", out)

    def test_doubtful_terms_are_not_claimed(self):
        self.assertEqual(freebie.requirements("是否绑卡/手机验证未核实"), "未核实")
        self.assertEqual(freebie.requirements("全程未手机验证，无需绑卡"), "免绑卡")
        self.assertEqual(freebie.requirements("可能须绑卡，还要实名认证"), "须绑卡、实名认证")

    def test_personal_details_are_dropped(self):
        extra = "表单填了姓名 Axtrivc Lee、China；GitHub 会话 Axtrivc 授权通过。"
        out = freebie.normalize(muse(3, extra))
        self.assertNotIn("Axtrivc", out)
        self.assertNotIn("Lee", out)
        self.assertTrue(freebie.private("姓名 Axtrivc Lee、China、Independent"))
        self.assertTrue(freebie.private("已登录的 GitHub 会话 Axtrivc"))
        self.assertFalse(freebie.private("注册须填姓名、邮箱、电话"))

    def test_private_heading_drops_the_row(self):
        text = muse(2) + "### 账号被封申诉进度\n\n内部。\n"
        out = freebie.normalize(text)
        self.assertNotIn("申诉", out)
        self.assertEqual(len(freebie.TABLE_ROW.findall(out)), 2)

    def test_normalize_is_idempotent(self):
        once = freebie.normalize(muse(20))
        self.assertEqual(freebie.normalize(once), once)

    def test_duplicate_names_after_truncation_collapse(self):
        long = "### Ultralytics Platform 新号 $5 额度再加工作邮箱 $25\n\n免绑卡。\n\n"
        out = freebie.normalize(HEAD + "\n" + long + long.replace("$25", "$30"))
        self.assertEqual(len(freebie.TABLE_ROW.findall(out)), 1)

    def test_check_flags_long_and_free_form_posts(self):
        self.assertIn("不是四列表格", freebie.problems(muse(3)))
        rows = "\n".join(f"| 条目{i} | $1 | 免绑卡 | — |" for i in range(16))
        bloated = HEAD + "\n" + "\n".join(freebie.HEADER) + "\n" + rows + "\n"
        self.assertTrue(any("超过 15" in p for p in freebie.problems(bloated)))
        huge = HEAD + "\n" + "\n".join(freebie.HEADER) + "\n| a | b | c | — |\n" + "长" * 5000
        self.assertTrue(any("正文" in p for p in freebie.problems(huge)))

    def test_json_input_uses_same_table_and_cap(self):
        records = [{"name": f"服务{i}", "quota": "$5", "requirements": "免绑卡",
                    "url": f"https://s{i}.example.com/x?ref=me"} for i in range(30)]
        out = freebie.make_report(records, date(2026, 12, 17))
        self.assertEqual(len(freebie.TABLE_ROW.findall(out)), 15)
        self.assertIn("[example.com](<https://s0.example.com/x>)", out)
        self.assertEqual(freebie.domain("https://help.aliyun.com/x"), "aliyun.com")
        self.assertEqual(freebie.domain("https://www.qoder.com.cn/a"), "qoder.com.cn")
        self.assertEqual(freebie.problems(out), [])


if __name__ == "__main__":
    unittest.main()
