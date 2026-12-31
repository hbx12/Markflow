"""Validate locally by default. Writes require the owner release job and its environment."""
import argparse
import base64
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import tarfile
import time
from urllib.request import urlopen

PACKAGES = ("core", "data", "react")
REGISTRY = "https://registry.npmjs.org/"
REPO = "hbx12/Markflow"


def require(ok, message):
    if not ok:
        raise ValueError(message)


def stable(version):
    require(re.fullmatch(r"(?:0|[1-9][0-9]*)(?:\.(?:0|[1-9][0-9]*)){2}", version),
            "Expected stable X.Y.Z")
    return tuple(map(int, version.split(".")))


def sources(tag):
    require(tag.startswith("v"), "Expected vX.Y.Z")
    version = tag[1:]
    stable(version)
    for name in PACKAGES:
        folder = Path("packages", name)
        manifest = json.loads((folder / "package.json").read_bytes())
        lock = json.loads((folder / "package-lock.json").read_bytes())
        for meta in (manifest, lock, lock["packages"][""]):
            require(meta["name"] == "@markflowjs/" + name and meta["version"] == version,
                    f"{name} version or name mismatch")
        require(manifest.get("publishConfig") == {"access": "public"} and
                "private" not in manifest, "Invalid publication metadata")
        if name == "react":
            for meta in (manifest, lock["packages"][""]):
                require(meta["peerDependencies"]["@markflowjs/core"] == version, "Wrong Core peer")
    return version


def archives(folder, version):
    files = [folder / f"markflowjs-{name}-{version}.tgz" for name in PACKAGES]
    require(set(folder.iterdir()) == set(files), "Expected only three tested tarballs")
    hashes = {}
    for name, path in zip(PACKAGES, files):
        require(path.is_file() and not path.is_symlink(), "Invalid archive path")
        with tarfile.open(path) as tar:
            require(tar.extractfile("package/package.json").read() ==
                    Path("packages", name, "package.json").read_bytes(), "Unexpected manifest")
        hashes[name] = "sha512-" + base64.b64encode(hashlib.sha512(path.read_bytes()).digest()).decode()
        print(name, hashes[name], flush=True)
    digest = hashlib.sha256(json.dumps(hashes, sort_keys=True).encode()).hexdigest()
    return files, hashes, digest


def live(tag):
    env = os.environ
    require(env["GITHUB_EVENT_NAME"] == "release" and env["GITHUB_REPOSITORY_ID"] == "1513619630"
            and env["GITHUB_REPOSITORY"] == REPO and env["GITHUB_ACTOR_ID"] == "107771255"
            and env["GITHUB_TRIGGERING_ACTOR"] == "hbx12" and env["GITHUB_REF"] == "refs/tags/" + tag
            and stable(tag[1:]) > (0, 1, 0), "Not an owner release after bootstrap")
    event = json.loads(Path(env["GITHUB_EVENT_PATH"]).read_bytes())
    require(event["action"] == "published" and event["repository"]["private"] is False, "Wrong event")
    release = json.loads(subprocess.check_output([
        "gh", "api", f"repos/{REPO}/releases/{int(event['release']['id'])}"]))
    require(release["author"]["id"] == 107771255 and release["draft"] is False
            and release["prerelease"] is False and release["tag_name"] == tag
            and release["name"] == "Markflow " + tag, "Release changed or not approved")
    ref = "refs/tags/" + tag
    lines = subprocess.check_output(["git", "ls-remote", f"https://github.com/{REPO}.git",
                                     "refs/heads/main", ref, ref + "^{}"], text=True)
    refs = {key: sha for sha, key in map(str.split, lines.splitlines())}
    require(refs["refs/heads/main"] == refs.get(ref + "^{}", refs[ref]) == env["GITHUB_SHA"]
            == subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip(),
            "Release, checkout and current main must match")


def prefix(version, hashes, records):
    """Accept only an exact, ordered prefix. Missing package metadata is never bootstrap."""
    count = 0
    for index, name in enumerate(PACKAGES):
        record = records[name]
        versions = record["versions"]
        latest = record["dist-tags"]["latest"]
        require(record["name"] == "@markflowjs/" + name and latest in versions and
                stable(latest) <= stable(version), f"Unexpected {name} latest")
        for old in versions:
            if "-" not in old:
                require(stable(old) <= stable(version), f"Newer {name} exists")
        if version in versions:
            dist = versions[version]["dist"]
            require(count == index and latest == version and dist["integrity"] == hashes[name]
                    and dist.get("attestations", {}).get("provenance"),
                    f"Check order, integrity, latest and provenance for {name}")
            count += 1
    return count


def registry(version, hashes, deadline=None):
    records = {}
    for name in PACKAGES:
        timeout = 20 if deadline is None else min(20, deadline - time.monotonic())
        require(timeout > 0, "Registry verification timed out. Stop and inspect.")
        with urlopen(REGISTRY + "@markflowjs%2f" + name, timeout=timeout) as response:
            records[name] = json.load(response)
    return prefix(version, hashes, records)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("tag")
    parser.add_argument("folder", type=Path, nargs="?")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--guard", action="store_true")
    mode.add_argument("--publish", action="store_true")
    args = parser.parse_args()
    version = sources(args.tag)
    if args.guard or args.publish:
        live(args.tag)
    if args.guard:
        return
    if not args.folder:
        parser.error("Supply an archive directory")
    files, hashes, digest = archives(args.folder, version)
    print("digest=" + digest, flush=True)
    if not args.publish:
        return
    require(os.environ["GITHUB_JOB"] == "publish" and os.environ["EXPECTED_DIGEST"] == digest
            and os.environ["RELEASE_ENABLED"] == "true", "Environment or artifact mismatch")
    count = registry(version, hashes)
    require(count == 0 or int(os.environ["GITHUB_RUN_ATTEMPT"]) > 1,
            "Existing release requires manual review and owner rerun")
    print("Verified existing prefix:", PACKAGES[:count], flush=True)
    for index in range(count, len(files)):
        live(args.tag)
        require(registry(version, hashes) == index, "Registry drift before publish")
        subprocess.run(["npm", "publish", str(files[index].resolve()), "--registry=" + REGISTRY,
                        "--access=public", "--tag=latest", "--ignore-scripts", "--provenance",
                        "--fetch-retries=0"], check=True,
                       env={key: val for key, val in os.environ.items() if key != "GH_TOKEN"})
        wait_for_visibility(index, version, hashes)


def wait_for_visibility(index, version, hashes):
    """Retry only a still-unchanged prefix. Reserve four minutes of the job for other work."""
    deadline = time.monotonic() + 160
    for attempt in range(16):
        observed = registry(version, hashes, deadline)
        if observed == index + 1:
            return
        require(observed == index, "Registry drift after publish")
        remaining = deadline - time.monotonic()
        require(attempt < 15 and remaining > 10, "Registry verification pending. Stop and inspect.")
        time.sleep(10)


if __name__ == "__main__":
    main()
