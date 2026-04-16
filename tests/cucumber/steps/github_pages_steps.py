"""
Story 0006 — GitHub Pages Deployment

These scenarios describe CI/CD behaviour that cannot execute locally (no live GitHub
Actions runner or Pages environment). The steps validate the workflow YAML structure
and configuration that guarantees the described behaviour when run in CI:

  - deploy.yml fires only on push to main
  - ci.yml fires on every push / PR (acts as the merge gate via branch protection)
  - Both files parse as valid YAML with the expected job structure

"Deployment is blocked on a broken build" is enforced by GitHub branch protection
requiring ci.yml to pass before a PR can be merged to main — not by an explicit
`needs:` dependency in deploy.yml. The tests here verify the structural preconditions
that make that enforcement possible.
"""
import os
import yaml
from behave import given, when, then

_WORKFLOWS = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "../../../.github/workflows")
)
_CI_PATH = os.path.join(_WORKFLOWS, "ci.yml")
_DEPLOY_PATH = os.path.join(_WORKFLOWS, "deploy.yml")


def _load_workflows(context):
    assert os.path.exists(_CI_PATH), f"ci.yml not found at {_CI_PATH}"
    assert os.path.exists(_DEPLOY_PATH), f"deploy.yml not found at {_DEPLOY_PATH}"
    with open(_CI_PATH) as f:
        context.ci = yaml.safe_load(f)
    with open(_DEPLOY_PATH) as f:
        context.deploy = yaml.safe_load(f)


@given("the repository is pushed to github.com/kinncj/sample-ai-squad")
def step_repo_pushed(context):
    _load_workflows(context)
    assert context.ci is not None, "ci.yml must be valid YAML"
    assert context.deploy is not None, "deploy.yml must be valid YAML"


@when("a new commit is merged to the main branch")
def step_commit_merged(context):
    # PyYAML 1.1 parses the YAML key `on` as Python True
    triggers = context.deploy.get(True, context.deploy.get("on", {}))
    push = triggers.get("push", {})
    branches = push.get("branches", [])
    context.deploys_on_main = "main" in branches


@then("the GitHub Pages site is automatically updated")
def step_pages_updated(context):
    assert context.deploys_on_main, \
        "deploy.yml must trigger on push to main — check the 'on.push.branches' key"


@then("the latest version of the todo app is live")
def step_latest_version_live(context):
    jobs = context.deploy.get("jobs", {})
    assert len(jobs) > 0, "deploy.yml must define at least one job"
    job = next(iter(jobs.values()))
    steps = job.get("steps", [])
    uses_values = [s.get("uses", "") for s in steps]
    assert any("deploy-pages" in u for u in uses_values), \
        "deploy.yml must include an actions/deploy-pages step"


@given("a commit introduces a build error")
def step_build_error(context):
    _load_workflows(context)


@when("the CI pipeline runs")
def step_ci_runs(context):
    triggers = context.ci.get(True, context.ci.get("on", {}))
    context.ci_runs_on_push = "push" in triggers
    context.ci_runs_on_pr = "pull_request" in triggers


@then("the deployment is blocked")
def step_deploy_blocked(context):
    assert context.ci_runs_on_push or context.ci_runs_on_pr, \
        "ci.yml must run on push or pull_request to act as a merge gate"
    ci_jobs = context.ci.get("jobs", {})
    assert len(ci_jobs) > 0, "ci.yml must define at least one job"
    job = next(iter(ci_jobs.values()))
    step_names = [s.get("name", s.get("run", "")) for s in job.get("steps", [])]
    has_build = any("build" in n.lower() for n in step_names)
    assert has_build, "ci.yml job must include a build step to catch build errors"


@then("the previously deployed version remains live")
def step_previous_version_live(context):
    triggers = context.deploy.get(True, context.deploy.get("on", {}))
    push_branches = triggers.get("push", {}).get("branches", [])
    assert push_branches == ["main"], \
        f"deploy.yml must only trigger on main, got: {push_branches}"
