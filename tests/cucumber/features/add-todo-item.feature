Feature: Todo Creation

  @story @priority:high
  Scenario: User adds a new todo item
    Given the todo list is open
    When the user types a title in the input field
    And clicks the Add button
    Then a new todo item appears in the list
    And the input field is cleared

  Scenario: User tries to add an empty todo
    Given the todo list is open
    When the user submits the form with an empty input
    Then no item is added to the list
    And the input field shows a validation error
