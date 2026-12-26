(() => {
  "use strict";

  const block = (event) => event.preventDefault();

  document.addEventListener("contextmenu", block);
  document.addEventListener("copy", block);
  document.addEventListener("dragstart", block);

  document.addEventListener("keydown", (event) => {
    const protectedKeys = ["c", "u", "s"];
    if (
      (event.ctrlKey || event.metaKey) &&
      protectedKeys.includes(event.key.toLowerCase())
    ) {
      event.preventDefault();
    }
  });
})();
