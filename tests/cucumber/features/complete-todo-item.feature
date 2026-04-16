Feature: Todo Completion

  @story @priority:high
  Scenario: User marks a todo as complete
    Given there is an incomplete todo item in the list
    When the user clicks the checkbox next to it
    Then the item is visually marked as complete
    And the completion state is persisted

  Scenario: User unchecks a completed todo
    Given there is a completed todo item in the list
    When the user clicks its checkbox
    Then the item is marked as incomplete again
