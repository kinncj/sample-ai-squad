Feature: Todo List Display

  @story @priority:high
  Scenario: User sees their todo items on load
    Given the todo list application is open
    When the page loads
    Then the user sees a list of all existing todo items
    And each item shows its title and completion status

  Scenario: User sees an empty state when no todos exist
    Given the todo list application is open
    And there are no todo items
    When the page loads
    Then the user sees an empty state message
    And a prompt to add their first todo
