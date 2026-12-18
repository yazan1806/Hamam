# Code signing policy

**Status** · Hamam 2.3.0 has no Windows Authenticode signature. We have applied to the [SignPath Foundation](https://signpath.org/). No approval or endorsement is implied. SHA-256 checks detect differences from the published files. They do not authenticate the publisher.

## Update verification

Since 2.1.0, installed copies check a project-signed manifest against the bundled P-256 public key. The maintainer signs the release version, application ID, package lengths and SHA-256 hashes for both architectures. Clients accept only newer stable versions from this repository and verify the archive before extraction. A missing or invalid signature stops the update. This mechanism does not confer Windows publisher trust.

## Who can sign

- Repository owner, committer and reviewer — [@yazan1806](https://github.com/yazan1806)
- Release and signing approver — [@yazan1806](https://github.com/yazan1806)

Only the maintainer may request release signatures. Access to GitHub and SignPath requires multi-factor authentication. The maintainer reviews outside contributions before merging, including dependency, workflow and installation changes. Each signing request requires manual approval. Pull requests cannot submit signing requests.

## Release checks

1. Review the release commit, locked dependencies and [Windows build workflow](.github/workflows/windows.yml). Run the tests and build both Windows architectures from the reviewed source on GitHub Actions.
2. Confirm the repository, workflow run, commit, version, architecture and intended files before approving. Only project-owned output is eligible. Upstream Electron and Chromium components retain their own licenses and must not be submitted individually for Foundation signatures.
3. For an approved signing integration, restrict product metadata and version, verify the returned Authenticode signatures and timestamps, then assemble the release and generate checksums. Verify the installer against those final packages before publishing.
4. Label each release with its signing status. Do not describe a release as signed until it has passed these checks.

If the application is accepted, the attribution for Foundation-signed releases will be “Free code signing provided by [SignPath.io](https://signpath.io/), certificate by [SignPath Foundation](https://signpath.org/).”

## Privacy and reporting

Read the [privacy policy](PRIVACY.md) before installation. If an archive fails verification, stop installation. Report the affected release and filename through [GitHub Issues](https://github.com/yazan1806/Hamam/issues). Avoid posting personal details, secrets or unredacted logs.
