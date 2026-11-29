export function scrollToPortfolioSection(event, targetId) {
  event.preventDefault();
  const target = document.getElementById(targetId);
  if (!target) return;

  const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  const previewScroller = target.closest(".preview-canvas");
  if (previewScroller && previewScroller.scrollHeight > previewScroller.clientHeight + 1) {
    const top = previewScroller.scrollTop + target.getBoundingClientRect().top - previewScroller.getBoundingClientRect().top;
    previewScroller.scrollTo({ top, behavior });
    return;
  }
  window.scrollTo({ top: window.scrollY + target.getBoundingClientRect().top, behavior });
}

export function scrollToPortfolioContact(event) {
  scrollToPortfolioSection(event, "portfolio-contact");
}
