# Contributing to ClawingMoney

## Commit Convention

We use [Conventional Commits](https://www.conventionalcommits.org/):

```
feat(vault):    add rebalancing threshold parameter
fix(sdk):       correct NAV calculation precision
test(vault):    add edge case for dust deposits
docs(readme):   update quick start instructions
chore(ci):      upgrade Anchor to 0.30.1
```

Types: `feat` `fix` `test` `docs` `chore` `refactor` `perf` `security`

## Branch Strategy

```
main        — production only, protected
develop     — staging, all PRs target here
feat/*      — new features
fix/*       — bug fixes
security/*  — security patches (private until disclosed)
```

## Pull Request Checklist

- [ ] `anchor build` passes with no warnings
- [ ] `anchor test` passes on localnet
- [ ] TypeScript `typecheck` passes
- [ ] New instructions have corresponding tests
- [ ] Events emitted for all state changes
- [ ] No hardcoded secrets or keypaths
- [ ] CHANGELOG.md updated

## Security Issues

**Do not open public issues for security vulnerabilities.**
See [SECURITY.md](SECURITY.md) for responsible disclosure process.
