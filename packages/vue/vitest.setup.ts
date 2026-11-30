// jsdom lacks the popover and Web Animations APIs that ui-sdk popups call. These stubs, from
// ui-sdk's testing guide, let popups render; check real popup behavior in a browser.
HTMLElement.prototype.showPopover ??= () => {}
HTMLElement.prototype.hidePopover ??= () => {}
Element.prototype.getAnimations ??= () => []
document.head.append(
  Object.assign(document.createElement("style"), {
    textContent: "[popover] { display: block !important }",
  }),
)
