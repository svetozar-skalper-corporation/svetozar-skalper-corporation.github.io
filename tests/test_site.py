import importlib.util
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
_spec = importlib.util.spec_from_file_location("verify_site", ROOT / "scripts" / "verify_site.py")
vs = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(vs)


class SiteChecks(unittest.TestCase):
    def test_anchors(self):
        self.assertEqual(vs.check_anchors(), [])

    def test_assets_exist(self):
        self.assertEqual(vs.check_assets_exist(), [])

    def test_images(self):
        self.assertEqual(vs.check_images(), [])

    def test_asset_sizes(self):
        self.assertEqual(vs.check_asset_sizes(), [])

    def test_tidy(self):
        self.assertEqual(vs.check_tidy() or [], [])

    def test_node_syntax(self):
        self.assertEqual(vs.check_node_syntax() or [], [])


class RequiredFiles(unittest.TestCase):
    def test_robots(self):
        self.assertTrue((ROOT / "robots.txt").is_file())

    def test_cname(self):
        self.assertTrue((ROOT / "CNAME").is_file())

    def test_index(self):
        self.assertTrue((ROOT / "index.html").is_file())


if __name__ == "__main__":
    unittest.main()
