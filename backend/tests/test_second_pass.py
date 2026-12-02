from __future__ import annotations

import unittest

from app.models.models import RewriteJob
from app.routers.rewrite import _second_pass_state


class SecondPassStateTest(unittest.TestCase):
    def test_done_job_is_eligible(self) -> None:
        row = RewriteJob(id=1, status="done", rewritten="改写结果")
        state = _second_pass_state(row, None)
        self.assertTrue(state["can_second_pass"])
        self.assertIsNone(state["second_pass_job_id"])

    def test_second_pass_job_is_not_eligible(self) -> None:
        row = RewriteJob(id=2, status="done", rewritten="二次结果", parent_job_id=1)
        state = _second_pass_state(row, None)
        self.assertFalse(state["can_second_pass"])
        self.assertEqual(state["parent_job_id"], 1)

    def test_source_with_child_is_not_eligible(self) -> None:
        row = RewriteJob(id=1, status="done", rewritten="一次结果")
        child = RewriteJob(id=2, status="running", parent_job_id=1)
        state = _second_pass_state(row, child)
        self.assertFalse(state["can_second_pass"])
        self.assertEqual(state["second_pass_job_id"], 2)

    def test_running_or_empty_result_is_not_eligible(self) -> None:
        running = RewriteJob(id=3, status="running", rewritten="处理中")
        empty = RewriteJob(id=4, status="done", rewritten="   ")
        self.assertFalse(_second_pass_state(running, None)["can_second_pass"])
        self.assertFalse(_second_pass_state(empty, None)["can_second_pass"])


if __name__ == "__main__":
    unittest.main()
