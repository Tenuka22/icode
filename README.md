# icode

An AI coding harness that gives the functionality real developers need. Built with [Blood](https://github.com/anomalyco/blood).

> Status: early pre-alpha. Blood is pre-1.0; APIs will change.

## Repository layout (monorepo)

```
icode/
├── workspace.blood          # Blood workspace manifest
├── app/                     # CLI entry package (icode.main)
│   ├── package.blood
│   └── main.blood
├── pkg/
│   └── core/                # Shared library package
│       ├── package.blood
│       └── lib.blood
├── .github/workflows/       # CI and release automation
├── README.md
├── CONTRIBUTING.md
└── LICENSE
```

## Prerequisites

- Blood 0.0.25+ (`blood --version`). See https://github.com/anomalyco/blood.
- Clang 16+ (Blood's compiler driver).

## Build and test

From the repository root:

```sh
blood check          # type/ownership check all members
blood test           # run all tests
blood build icode.main   # build the CLI
blood run icode.main     # run the CLI
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). All changes go through pull requests; direct pushes to `main` are disabled.

## License

MIT. See [LICENSE](LICENSE).
