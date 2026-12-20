# Publishing on GitHub

The local repository uses `main`. Generated ZIP files, `node_modules/`, caches,
and local settings are excluded from Git.

## Connect the repository

Create an empty public repository on GitHub. Leave its README, license, and
`.gitignore` options unchecked because those files already exist locally.
Then replace `YOUR_USERNAME` and `YOUR_REPOSITORY` below with the actual values:

```sh
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
git push -u origin main
```

GitHub Actions runs syntax checks and DOM tests on Windows and Linux for pushes
to `main` and pull requests. Review the first run on GitHub; it has not run until
the repository is pushed there.

## Release an extension ZIP

Keep the versions in `extension/manifest.json`, `package.json`, and the root
package entry in `package-lock.json` aligned. Update `CHANGELOG.md`, run the checks,
and commit the version changes before creating a tag.

The following PowerShell commands package the current extension with its license
and documentation. Run them from the project root:

```powershell
$releaseVersion = (Get-Content extension/manifest.json -Raw | ConvertFrom-Json).version
New-Item -ItemType Directory -Path artifacts -Force | Out-Null
Compress-Archive -Path extension/*,LICENSE,README.md,README.tr.md,CONTRIBUTING.md,CHANGELOG.md,docs -DestinationPath "artifacts/YouTube-Comments-v$releaseVersion.zip" -Force
```

The ZIP must contain `manifest.json` at its root. Users extract it and load that
directory as an unpacked extension. Node.js and npm are not required to install it.

Create and push a tag matching the packaged version, for example:

```sh
git tag -a v0.2.1 -m "YouTube Comments v0.2.1"
git push origin v0.2.1
```

Create a GitHub Release from that tag and attach the generated ZIP. Keep generated
archives in release assets rather than adding them to the source history.
