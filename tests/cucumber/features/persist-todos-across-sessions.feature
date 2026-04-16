Feature: Todo Persistence

  @story @priority:medium
  Scenario: Todos survive a page refresh
    Given the user has added several todo items
    When the user refreshes the page
    Then all previously added items are still visible
    And their completion states are preserved

  Scenario: Completed items remain complete after refresh
    Given the user has marked a todo as complete
    When the user refreshes the page
    Then that item is still shown as complete
