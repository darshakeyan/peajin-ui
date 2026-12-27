// Configuration for `pnpm review` (scripts/review.mjs).

/**
 * Steps that put a story into its "open" state before the screenshot,
 * so overlays (dialogs, menus, popovers, toasts) get reviewed too.
 * Key: Storybook story id. Value: receives a Playwright page.
 */
export const interactions = {
  "components-overlays--dialog-form": (page) => page.getByRole("button", { name: "Edit profile" }).click(),
  "components-overlays--confirm-delete": (page) => page.getByRole("button", { name: "Delete project" }).click(),
  "components-overlays--account-menu": (page) => page.getByRole("button", { name: "Account" }).click(),
  "components-overlays--tooltips": (page) => page.getByRole("button", { name: "Hover me" }).hover(),
  "components-overlays--toasts": (page) => page.getByRole("button", { name: "Success" }).click(),
  "components-form-controls--select-menu": (page) => page.getByRole("combobox").click(),
  "components-navigation--collapsible-section": (page) =>
    page.getByRole("button", { name: /Advanced options/ }).click(),
}

/**
 * Axe findings caused by third-party library behavior, not by Peajin.
 * They are reported as "known" and do not fail the run.
 */
export const knownViolations = [
  {
    rule: "aria-hidden-focus",
    when: (storyId) => /select|menu|dropdown|combobox|popover/.test(storyId),
    reason:
      "Radix hides the rest of the page with aria-hidden while a menu is open; focus is trapped inside the menu, so the trigger is unreachable.",
  },
  {
    rule: "label-content-name-mismatch",
    when: (storyId) => storyId.includes("calendar"),
    reason:
      'react-day-picker labels day buttons with the full date ("Sunday, November 29th, 2026") while showing "29"; this is richer for screen readers.',
  },
]

/** Axe rules that don't apply to isolated component stories. */
export const disabledAxeRules = ["region", "landmark-one-main", "page-has-heading-one"]
