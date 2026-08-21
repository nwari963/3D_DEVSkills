# Contributing to 3D DEVSkills

Thanks for helping make 3D work more repeatable and easier to hand off.

## What belongs here

Add a workflow when it solves a recurring 3D production problem, such as:

- preparing a character for deformation;
- producing a modular environment kit;
- creating a reliable baking or UV workflow;
- preparing a render-pass package;
- validating an engine export;
- opening and reviewing artifacts consistently.

Do not add a one-off task narrative, a private project assumption, or a tool requirement that the workflow does not need.

## Workflow quality bar

A workflow should state:

- when to use it;
- the first intake questions;
- required inputs and defaults;
- phase gates and approval points;
- artifact paths and review method;
- validation checks;
- deliberate simplifications and their limits.

For rendering workflows, document the render purpose, engine, aspect ratio, resolution, pass package, output format, and whether compositing is required.

## Contribution process

1. Read [`PROJECT.md`](PROJECT.md) and [`MILESTONES.md`](MILESTONES.md).
2. Open an issue or milestone discussion for a new workflow family when the scope is not obvious.
3. Keep the smallest useful change.
4. Update the README or project definition when the repository’s mission changes.
5. Exercise the workflow against a real or representative asset.
6. Include actual outputs or validation evidence when practical.
7. Commit with a clear message and open a pull request.

## Naming

- Use lowercase kebab-case for workflow names.
- Keep user-facing titles plain and descriptive.
- Keep studio and product names exactly as canon specifies.
- Do not silently rename or retire a workflow; record the change.

## Review checklist

Before opening a pull request:

- [ ] The workflow has a clear trigger.
- [ ] Intake questions do not invent missing requirements.
- [ ] Defaults are stated.
- [ ] The workflow has a visible approval gate.
- [ ] Primary artifacts are opened and inspected.
- [ ] Exports are validated or the limitation is documented.
- [ ] Documentation is friendly to a new contributor.
- [ ] No secrets, private paths, or unrelated generated files are included.

## License

Contributions are made under the repository’s MIT license.
