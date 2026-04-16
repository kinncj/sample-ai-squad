from behave import given, when, then


@given("there is an incomplete todo item in the list")
def step_incomplete_todo(context):
    context.page.get_by_label("New todo title").fill("Buy milk")
    context.page.get_by_role("button", name="Add").click()
    context.page.get_by_text("Buy milk").wait_for()
    context.active_title = "Buy milk"


@when("the user clicks the checkbox next to it")
def step_click_checkbox(context):
    context.page.get_by_role("checkbox", name=f"Toggle {context.active_title}").click()


@then("the item is visually marked as complete")
def step_item_visually_complete(context):
    checkbox = context.page.get_by_role("checkbox", name=f"Toggle {context.active_title}")
    assert checkbox.is_checked(), "Checkbox should be checked after toggle"
    title_span = context.page.get_by_test_id("todo-title")
    style = title_span.get_attribute("style") or ""
    assert "line-through" in style, f"Expected line-through style, got: {style!r}"


@then("the completion state is persisted")
def step_state_persisted(context):
    context.page.reload()
    context.page.wait_for_load_state("networkidle")
    checkbox = context.page.get_by_role("checkbox", name=f"Toggle {context.active_title}")
    assert checkbox.is_checked(), "Completed state must survive page reload"


@given("there is a completed todo item in the list")
def step_completed_todo(context):
    context.page.get_by_label("New todo title").fill("Walk dog")
    context.page.get_by_role("button", name="Add").click()
    context.page.get_by_text("Walk dog").wait_for()
    context.page.get_by_role("checkbox", name="Toggle Walk dog").click()
    assert context.page.get_by_role("checkbox", name="Toggle Walk dog").is_checked()
    context.active_title = "Walk dog"


@when("the user clicks its checkbox")
def step_click_its_checkbox(context):
    context.page.get_by_role("checkbox", name=f"Toggle {context.active_title}").click()


@then("the item is marked as incomplete again")
def step_item_incomplete(context):
    checkbox = context.page.get_by_role("checkbox", name=f"Toggle {context.active_title}")
    assert not checkbox.is_checked(), "Checkbox should be unchecked after second toggle"
