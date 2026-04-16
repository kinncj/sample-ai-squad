---
id: "delete-todo-item-0004"
title: "Delete Todo Item"
epic: "delete-todo-item"
priority: "medium"
ui: false
adr_required: false
milestone: null
labels:
  - "type:feature"
  - "priority:medium"
  - "phase:discover"
issue_number: null
issue_url: null
created_at: "2026-04-16T17:54:10-04:00"
---

# Delete Todo Item

## Scenarios

```gherkin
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
```

## Definition of Done

- [ ] Unit tests green
- [ ] Integration tests green
- [ ] Cucumber scenarios green
- [ ] ADRs linked where required

## ADR Links

(populated by adr-author agent)
