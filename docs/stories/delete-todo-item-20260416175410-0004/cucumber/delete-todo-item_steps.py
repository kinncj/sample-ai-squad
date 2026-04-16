from behave import given, when, then


@given("there is at least one todo item in the list")
def step_at_least_one_item(context):
    for title in ["Buy milk", "Walk dog"]:
        context.page.get_by_label("New todo title").fill(title)
        context.page.get_by_role("button", name="Add").click()
    context.page.get_by_text("Walk dog").wait_for()


@when("the user clicks the delete button on an item")
def step_click_delete(context):
    context.page.get_by_role("button", name="Delete Buy milk").click()


@then("that item is removed from the list")
def step_item_removed(context):
    context.page.locator("[data-testid='todo-item']").first.wait_for()
    assert not context.page.get_by_text("Buy milk").is_visible(), \
        "'Buy milk' should no longer be in the list"


@then("the remaining items are unaffected")
def step_remaining_items(context):
    context.page.get_by_text("Walk dog").wait_for()


@given("there is exactly one todo item in the list")
def step_exactly_one_item(context):
    context.page.get_by_label("New todo title").fill("Only todo")
    context.page.get_by_role("button", name="Add").click()
    context.page.get_by_text("Only todo").wait_for()
    count = context.page.locator("[data-testid='todo-item']").count()
    assert count == 1, f"Expected 1 item, got {count}"


@when("the user deletes it")
def step_delete_it(context):
    context.page.get_by_role("button", name="Delete Only todo").click()


@then("the list is empty")
def step_list_empty(context):
    context.page.wait_for_selector("[data-testid='empty-state']")


@then("the empty state message is shown")
def step_empty_state_shown(context):
    assert context.page.get_by_test_id("empty-state").is_visible()
