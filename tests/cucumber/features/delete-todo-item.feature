Feature: Todo Deletion

  @story @priority:medium
  Scenario: User deletes a todo item
    Given there is at least one todo item in the list
    When the user clicks the delete button on an item
    Then that item is removed from the list
    And the remaining items are unaffected

  Scenario: User deletes the last todo item
    Given there is exactly one todo item in the list
    When the user deletes it
    Then the list is empty
    And the empty state message is shown
