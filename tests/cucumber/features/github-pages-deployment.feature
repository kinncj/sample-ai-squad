Feature: Continuous Deployment to GitHub Pages

  @story @priority:high
  Scenario: Application is accessible via GitHub Pages
    Given the repository is pushed to github.com/kinncj/sample-ai-squad
    When a new commit is merged to the main branch
    Then the GitHub Pages site is automatically updated
    And the latest version of the todo app is live

  Scenario: Deployment fails with a broken build
    Given a commit introduces a build error
    When the CI pipeline runs
    Then the deployment is blocked
    And the previously deployed version remains live
