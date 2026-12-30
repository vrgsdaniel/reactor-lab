import runpy
import unittest
from pathlib import Path

resolve = runpy.run_path(str(Path(__file__).with_name("release-version.py")))["resolve"]


def release(tag, apk=False, **extra):
    return {"tag_name": tag, "prerelease": False, "draft": False,
            "assets": [{"name": f"Reactor-Lab-{tag}.apk"}] if apk else [], **extra}


class ReleaseTest(unittest.TestCase):
    def test_first_release(self):
        self.assertEqual(resolve("v0.1.0", [release("v0.1.0")]), (1002, ""))

    def test_numeric_order_ignores_previews_and_unpublished_assets(self):
        releases = [release("v1.2.0", True), release("v1.10.0", True),
                    release("v1.11.0"), release("v2.0.0"), release("v3.0.0", True, prerelease=True)]
        self.assertEqual(resolve("v2.0.0", releases), (2000002, "v1.10.0"))

    def test_reject_unsafe_tags_and_nonstable_releases(self):
        for tag in ["v2.0", "v2.0.0-rc1", "v1.002.0", "v1.1000.0", "v1.0.0+build"]:
            with self.assertRaises(ValueError):
                resolve(tag, [release(tag)])
        for flags in [{"draft": True}, {"prerelease": True}]:
            with self.assertRaises(ValueError):
                resolve("v1.0.0", [release("v1.0.0", **flags)])

    def test_never_replace_or_downgrade(self):
        for tag in ["v1.0.0", "v1.0.1"]:
            with self.assertRaises(ValueError):
                resolve("v1.0.0", [release("v1.0.0"), release(tag, True)])


if __name__ == "__main__":
    unittest.main()
