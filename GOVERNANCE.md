# Governance

PortaKit is currently maintained by its creator with an open, documented decision process.

## Project Stage

PortaKit is in the `0.x` experimental phase. The public SDK is intended for feedback, prototypes, and early adopters while the manifest and runtime contracts settle.

## Roles

- **Maintainer**: reviews changes, owns releases, manages security reports, and makes final calls when consensus is not clear.
- **Contributor**: submits issues, discussions, documentation, examples, tests, or code.
- **Reviewer**: provides technical review on pull requests and RFCs. Reviewers can be regular contributors without being maintainers.

## Decision Making

Most decisions happen through issues, pull requests, and RFCs. The project favors:

- standards-first browser runtime contracts
- manifest-driven discovery
- explicit security boundaries
- framework-neutral APIs
- async event contracts over shared mutable state
- AI-native capability metadata that still works in normal web hosts

Small implementation decisions can happen in pull requests. Larger changes should use an RFC.

## RFCs

Use `rfcs/` for changes that affect architecture, public APIs, governance, compatibility, or long-term direction.

An RFC should describe:

- problem
- goals and non-goals
- proposed design
- security and privacy impact
- compatibility and migration impact
- alternatives considered

## Maintainer Changes

As the community grows, maintainers can be added based on sustained, trusted contributions. Future governance may introduce a maintainer group or technical steering committee.

## Conduct

All project spaces follow the [Code of Conduct](CODE_OF_CONDUCT.md).
