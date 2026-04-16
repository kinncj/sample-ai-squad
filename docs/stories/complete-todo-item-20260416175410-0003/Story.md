---
id: "complete-todo-item-0003"
title: "Complete Todo Item"
epic: "complete-todo-item"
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

# Complete Todo Item

## Scenarios

```gherkin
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
```

## Definition of Done

- [ ] Unit tests green
- [ ] Integration tests green
- [ ] Cucumber scenarios green
- [ ] ADRs linked where required

## ADR Links

(populated by adr-author agent)
