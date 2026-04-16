from behave import given, when, then

_PERSIST_TITLES = ["Buy milk", "Walk dog", "Read book"]


@given("the user has added several todo items")
def step_add_several_todos(context):
    for title in _PERSIST_TITLES:
        context.page.get_by_label("New todo title").fill(title)
        context.page.get_by_role("button", name="Add").click()
    context.page.get_by_text(_PERSIST_TITLES[-1]).wait_for()


@when("the user refreshes the page")
def step_refresh_page(context):
    context.page.reload()
    context.page.wait_for_load_state("networkidle")


@then("all previously added items are still visible")
def step_items_still_visible(context):
    for title in _PERSIST_TITLES:
        context.page.get_by_text(title).wait_for()


@then("their completion states are preserved")
def step_completion_states_preserved(context):
    checkboxes = context.page.locator("input[type='checkbox']").all()
    for cb in checkboxes:
        assert not cb.is_checked(), "All items were added incomplete; they should remain so"


@given("the user has marked a todo as complete")
def step_mark_complete(context):
    context.page.get_by_label("New todo title").fill("Done todo")
    context.page.get_by_role("button", name="Add").click()
    context.page.get_by_text("Done todo").wait_for()
    context.page.get_by_role("checkbox", name="Toggle Done todo").click()
    assert context.page.get_by_role("checkbox", name="Toggle Done todo").is_checked()


@then("that item is still shown as complete")
def step_still_complete(context):
    assert context.page.get_by_role("checkbox", name="Toggle Done todo").is_checked(), \
        "Completed state must survive page reload"
