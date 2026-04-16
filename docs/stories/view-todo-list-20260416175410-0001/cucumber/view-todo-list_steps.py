import json
from behave import given, when, then

_SEED_TODOS = [
    {"id": "seed-1", "title": "Buy groceries", "completed": False, "createdAt": "2026-01-01T00:00:00.000Z"},
    {"id": "seed-2", "title": "Walk the dog", "completed": True, "createdAt": "2026-01-01T00:00:00.000Z"},
]


@given("the todo list application is open")
def step_app_open_with_todos(context):
    context.page.evaluate(
        f"localStorage.setItem('todos', JSON.stringify({json.dumps(_SEED_TODOS)}))"
    )
    context.page.reload()
    context.page.wait_for_load_state("networkidle")


@when("the page loads")
def step_page_loads(context):
    context.page.wait_for_selector("h1")


@then("the user sees a list of all existing todo items")
def step_see_todo_list(context):
    context.page.wait_for_selector("[data-testid='todo-list']")
    count = context.page.locator("[data-testid='todo-item']").count()
    assert count == len(_SEED_TODOS), f"Expected {len(_SEED_TODOS)} items, got {count}"


@then("each item shows its title and completion status")
def step_items_show_title_and_status(context):
    items = context.page.locator("[data-testid='todo-item']").all()
    for item in items:
        assert item.locator("[data-testid='todo-title']").is_visible()
        assert item.locator("input[type='checkbox']").is_visible()


@given("there are no todo items")
def step_no_todos(context):
    context.page.evaluate("localStorage.clear()")
    context.page.reload()
    context.page.wait_for_load_state("networkidle")


@then("the user sees an empty state message")
def step_sees_empty_state(context):
    context.page.wait_for_selector("[data-testid='empty-state']")


@then("a prompt to add their first todo")
def step_prompt_to_add(context):
    text = context.page.locator("[data-testid='empty-state']").text_content()
    assert "No todos yet" in text, f"Expected 'No todos yet' in empty state, got: {text!r}"
