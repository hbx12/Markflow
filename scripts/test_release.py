"""Offline release policy fixtures. No network, credentials or publishing."""
import unittest
from unittest.mock import patch
import release as r

VERSION = "0.2.0"
HASHES = {name: "sha512-" + name for name in r.PACKAGES}


def records(existing=()):
    result = {}
    for name in r.PACKAGES:
        versions = {"0.1.0": {}, "0.1.1": {}}
        if name in existing:
            versions[VERSION] = {"dist": {"integrity": HASHES[name],
                                          "attestations": {"provenance": {"predicateType": "test"}}}}
        result[name] = {"name": "@markflowjs/" + name, "versions": versions,
                        "dist-tags": {"latest": max(versions)}}
    return result


class ReleaseTests(unittest.TestCase):
    def test_tag(self):
        for tag in ("0.2.0", "v0.2.0-rc", "v0.02.0", "v0.2.0+build", "v999999.1.1"):
            with self.assertRaises(ValueError):
                r.sources(tag)

    @patch.dict(r.os.environ, GITHUB_EVENT_NAME="release", GITHUB_REPOSITORY_ID="1513619630",
                GITHUB_REPOSITORY=r.REPO, GITHUB_ACTOR_ID="107771255", GITHUB_TRIGGERING_ACTOR="hbx12",
                GITHUB_REF="refs/tags/v0.2.0", GITHUB_EVENT_PATH="event", GITHUB_SHA="abc")
    @patch("release.Path.read_bytes", return_value=b'{"action":"published","repository":{"private":false},"release":{"id":1}}')
    @patch("release.subprocess.check_output")
    def test_live_refs(self, output, event):
        release = b'{"author":{"id":107771255},"draft":false,"prerelease":false,"tag_name":"v0.2.0","name":"Markflow v0.2.0"}'
        refs = "abc refs/heads/main\ntag refs/tags/v0.2.0\nabc refs/tags/v0.2.0^{}"
        output.side_effect = [release, refs, "abc", release, refs.replace("abc refs/heads", "def refs/heads")]
        r.live("v0.2.0")
        with self.assertRaises(ValueError):
            r.live("v0.2.0")
        r.os.environ["GITHUB_TRIGGERING_ACTOR"] = "other"
        with self.assertRaises(ValueError):
            r.live("v0.2.0")

    def test_partial(self):
        for length in range(4):
            self.assertEqual(r.prefix(VERSION, HASHES, records(r.PACKAGES[:length])), length)

    def test_conflict(self):
        for existing in (("data",), ("core", "react")):
            with self.assertRaises(ValueError):
                r.prefix(VERSION, HASHES, records(existing))
        for key in ("integrity", "attestations"):
            state = records(("core",))
            state["core"]["versions"][VERSION]["dist"][key] = None if key == "integrity" else {}
            with self.assertRaises(ValueError):
                r.prefix(VERSION, HASHES, state)

    def test_registry_drift(self):
        state = records()
        state["data"]["versions"]["0.3.0"] = {}
        with self.assertRaises(ValueError):
            r.prefix(VERSION, HASHES, state)
        with self.assertRaises(KeyError):
            r.prefix(VERSION, HASHES, {})

    @patch("release.subprocess.run")
    @patch("release.live")
    @patch("release.archives", return_value=([r.Path(x) for x in r.PACKAGES], HASHES, "trusted"))
    @patch("release.sources", return_value=VERSION)
    @patch("release.registry")
    @patch("sys.argv", ["release.py", "v0.2.0", "out", "--publish"])
    @patch.dict(r.os.environ, GITHUB_JOB="publish", RELEASE_ENABLED="true",
                EXPECTED_DIGEST="trusted", GITHUB_RUN_ATTEMPT="1")
    @patch("release.time.sleep")
    def test_visibility(self, sleep, registry, sources, archives, live, run):
        # Core first appears after 90 seconds. Only reads can be repeated.
        registry.side_effect = [0, 0] + [0] * 9 + [1, 1, 2, 2, 3]
        r.main()
        self.assertEqual(sleep.call_count, 9)
        self.assertEqual([r.Path(c.args[0][2]).name for c in run.call_args_list], list(r.PACKAGES))
        for observed, waits in [(0, 15), (2, 0)]:
            with self.subTest(observed=observed):
                sleep.reset_mock()
                run.reset_mock()
                registry.side_effect = [0, 0] + [observed] * 16
                with self.assertRaises(ValueError):
                    r.main()
                run.assert_called_once()
                self.assertEqual(sleep.call_count, waits)

    @patch("release.time.sleep")
    @patch("release.registry", return_value=0)
    @patch("release.time.monotonic", side_effect=[0, 151])
    def test_slow_reads_consume_budget(self, clock, registry, sleep):
        with self.assertRaisesRegex(ValueError, "pending"):
            r.wait_for_visibility(0, VERSION, HASHES)
        sleep.assert_not_called()

    @patch("release.subprocess.run")
    @patch("release.live")
    @patch("release.archives", return_value=([r.Path(x) for x in r.PACKAGES], HASHES, "trusted"))
    @patch("release.sources", return_value=VERSION)
    @patch("release.registry")
    @patch("sys.argv", ["release.py", "v0.2.0", "out", "--publish"])
    @patch.dict(r.os.environ, GITHUB_JOB="publish", RELEASE_ENABLED="true",
                EXPECTED_DIGEST="trusted", GITHUB_RUN_ATTEMPT="1")
    def test_restart(self, registry, sources, archives, live, run):
        registry.return_value = 1
        with self.assertRaises(ValueError):
            r.main()
        run.assert_not_called()
        r.os.environ["GITHUB_RUN_ATTEMPT"] = "2"
        registry.side_effect = [1, 1, 2, 2, 3]
        r.main()
        self.assertEqual([r.Path(call.args[0][2]).name for call in run.call_args_list], ["data", "react"])


if __name__ == "__main__":
    unittest.main()
