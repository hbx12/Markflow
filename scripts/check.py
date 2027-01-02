"""Check a trusted checkout, including the same tarballs installed by the guides."""
import argparse
import json
import os
import shutil
from pathlib import Path
import subprocess
import sys
import tarfile
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "site"


def run(folder, *args, capture=False):
    print(f"[{folder.relative_to(ROOT)}]", *args, flush=True)
    return subprocess.run(args, cwd=folder, check=True, text=True,
                          stdout=subprocess.PIPE if capture else None).stdout


def package(name, archives):
    folder = ROOT / "packages" / name
    run(folder, "npm", "ci")
    run(folder, "npm", "test")
    def unique_keys(pairs):
        obj = dict(pairs)
        assert len(obj) == len(pairs), f"Duplicate key in {name} manifest"
        return obj

    meta = json.loads((folder / "package.json").read_text(), object_pairs_hook=unique_keys)
    assert len(set(meta["files"])) == len(meta["files"])
    assert meta["name"] == "@markflowjs/" + name
    assert "private" not in meta and meta["version"] == "0.3.0"
    assert meta["publishConfig"] == {"access": "public"}
    assert meta["homepage"] == f"https://github.com/hbx12/Markflow/blob/main/reference/{name}.md"
    assert meta["license"] == "Apache-2.0"
    assert meta["repository"] == dict(type="git", directory="packages/" + name,
                                      url="git+https://github.com/hbx12/Markflow.git")
    for field in ("dependencies", "peerDependencies", "optionalDependencies"):
        assert not any(v.startswith(("file:", "link:", "workspace:")) for v in meta.get(field, {}).values())
    if name == "react":
        assert meta["peerDependencies"]["@markflowjs/core"] == "0.3.0"
        assert meta["peerDependencies"]["react"] == "^18.3.1 || ^19.0.0"
        assert meta["peerDependenciesMeta"]["shiki"]["optional"] is True

    expected = {"package.json", "README.md", "NOTICE", "LICENSE"}
    if name == "react":
        expected.add("LUCIDE-LICENSE")
        assert (folder / "LUCIDE-LICENSE").read_bytes() == (SITE / "public/lucide-license.txt").read_bytes()
    for path in meta["files"]:
        if path == "src":
            expected.update("src/" + p.name for p in (folder / path).glob("*.js"))
            expected.update("src/" + p.name for p in (folder / path).glob("*.d.ts"))
        elif path not in expected:
            assert Path(path).name == path and path.endswith((".js", ".d.ts", ".css"))
            expected.add(path)
    for entry in meta["exports"].values():
        targets = [entry] if isinstance(entry, str) else [entry["types"], entry["import"]]
        assert all(t.startswith("./") and t[2:] in expected for t in targets), entry
    for option in (["--dry-run"], []):
        result, = json.loads(run(folder, "npm", "pack", "--json", "--pack-destination",
                                 str(archives), *option, capture=True))
        paths = {f["path"] for f in result["files"]}
        assert paths == expected, paths ^ expected
    with tarfile.open(archives / f"markflowjs-{name}-0.3.0.tgz") as tar:
        assert sorted(tar.getnames()) == sorted("package/" + p for p in expected)
        readme = tar.extractfile("package/README.md").read().decode()
        names = "@markflowjs/core @markflowjs/react" if name == "react" else "@markflowjs/" + name
        assert readme.split("```sh\n", 1)[1].splitlines()[0] == "npm install " + names
        assert "npx npm@latest install " + names in readme and "#docs/start/upgrade" in readme
        assert "--save-exact" not in readme and "0.1.1" not in readme
        for member in tar:
            assert member.isfile()
            path = member.name.removeprefix("package/")
            base = ROOT if path in ("LICENSE", "NOTICE") else folder
            assert tar.extractfile(member).read() == (base / path).read_bytes(), path
    print(name, len(expected), result["integrity"], flush=True)


def main():
    if not __debug__ or os.getenv("PYTHONOPTIMIZE"):
        sys.exit("Checks require Python assertions")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--packages", action="store_true", help="Only unit and archive checks")
    parser.add_argument("--artifacts", type=Path, help="Save tested archives in a new directory")
    args = parser.parse_args()
    if args.packages and args.artifacts:
        parser.error("Archive export requires full checks")
    os.environ.update(npm_config_ignore_scripts="true", npm_config_audit="false", npm_config_fund="false")
    with TemporaryDirectory() as temp:
        archives = Path(temp)
        for name in ("core", "data", "react"):
            package(name, archives)
        if args.packages:
            return
        run(SITE, "npm", "ci")
        run(SITE, "node", "docs/reference.mjs", "--check")
        for option in ([], ["--prior"]):
            queries = run(ROOT, "node", "scripts/reference-tasks.mjs", *option, capture=True)
            assert len(queries.splitlines()) == 64
        run(SITE, "node", "check_charts.mjs")
        config = json.loads((ROOT / "context7.json").read_text())
        assert config["folders"] == ["reference"] and "reference" not in config["excludeFolders"]
        assert config["$schema"] == "https://context7.com/schema/context7.json"
        run(SITE, "npm", "run", "build")
        copies = archives / "copies"
        copies.mkdir()
        for arg in (copies, "--lab", "--experiments"):
            run(SITE, sys.executable, "check.py", str(arg))
        run(SITE, sys.executable, "check_eol.py")
        run(SITE, sys.executable, "check_tutorial.py", str(copies), str(archives))
        if args.artifacts:
            args.artifacts.mkdir()
            for path in archives.glob("*.tgz"):
                shutil.copyfile(path, args.artifacts / path.name)


if __name__ == "__main__":
    main()
