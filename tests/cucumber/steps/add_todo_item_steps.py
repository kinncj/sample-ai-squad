from behave import given, when, then


@given("the todo list is open")
def step_todo_list_open(context):
    context.page.wait_for_selector("h1")


@when("the user types a title in the input field")
def step_type_title(context):
    context.todo_title = "Buy milk"
    context.page.get_by_label("New todo title").fill(context.todo_title)


@when("clicks the Add button")
def step_click_add(context):
    context.page.get_by_role("button", name="Add").click()


@then("a new todo item appears in the list")
def step_new_item_appears(context):
    context.page.get_by_text(context.todo_title).wait_for()


@then("the input field is cleared")
def step_input_cleared(context):
    value = context.page.get_by_label("New todo title").input_value()
    assert value == "", f"Expected empty input, got: {value!r}"


@when("the user submits the form with an empty input")
def step_submit_empty(context):
    context.page.get_by_label("New todo title").fill("")
    context.page.get_by_role("button", name="Add").click()


@then("no item is added to the list")
def step_no_item_added(context):
    context.page.wait_for_selector("[data-testid='empty-state']")


@then("the input field shows a validation error")
def step_validation_error(context):
    context.page.wait_for_selector("[role='alert']")
    assert context.page.locator("[role='alert']").is_visible()
