# Contributing to icode

Thank you for your interest. Please read this before you open a pull request.

## Ground rules

- Do not push to `main` directly. Open a pull request.
- Keep changes small and focused. One pull request should solve one problem.
- Run `blood check` and `blood test` before you open a pull request.
- Follow the Blood style in `AGENTS.md` and the Blood skill (`blood guide`, `blood guide style`).

## How to contribute

1. Fork the repository and clone your fork.
2. Create a branch from `main`: `git checkout -b feat/short-name`.
3. Make your change.
4. Run the checks:
   ```sh
   blood check
   blood test
   ```
5. Commit with a clear message that explains why.
6. Push your branch and open a pull request.

## Pull request checklist

- [ ] `blood check` passes.
- [ ] `blood test` passes (or you explain why a test is not possible).
- [ ] The change is described in the pull request.
- [ ] New behavior has a test when practical.

## Reporting bugs

Open an issue. Include:
- what you did,
- what you expected,
- what happened instead,
- your `blood --version` and OS.

## Code of conduct

Be respectful and constructive. Harassment and personal attacks are not accepted.
