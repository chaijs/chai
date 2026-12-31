# Agent guidelines

## Pull requests and issues

- A pull request must reference an existing issue that a maintainer has accepted. If no such issue exists, do not open the pull request; open or propose an issue first.
- Before creating a pull request or issue, ask the user to provide the description. Use their text as-is.
- If the user declines or asks you to write it yourself:
  - Describe what changed and why.
  - Do not include positive validation summaries (e.g. "56 tests passed", "lint clean", "build succeeds"). CI already reports these.
  - Only mention validation when something failed, was skipped, or could not be verified.
