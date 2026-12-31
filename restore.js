const stylesheetUrl = chrome.runtime.getURL("restore.css");
const styledRoots = new WeakSet();

function installStyles(root) {
  if (styledRoots.has(root)) return;
  styledRoots.add(root);

  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = stylesheetUrl;
  link.dataset.youtubeRestore = "true";
  root.appendChild(link);

  observer.observe(root, { childList: true, subtree: true });
  scan(root);
}

function scan(node) {
  if (
    node.nodeType !== Node.ELEMENT_NODE &&
    node.nodeType !== Node.DOCUMENT_NODE &&
    node.nodeType !== Node.DOCUMENT_FRAGMENT_NODE
  ) {
    return;
  }

  if (node.shadowRoot) installStyles(node.shadowRoot);

  for (const element of node.querySelectorAll("*")) {
    if (element.shadowRoot) installStyles(element.shadowRoot);
  }
}

const observer = new MutationObserver((mutations) => {
  for (const mutation of mutations) {
    for (const node of mutation.addedNodes) {
      scan(node);
    }
  }
});

observer.observe(document, { childList: true, subtree: true });
scan(document);

let startupScans = 0;
const startupScanTimer = setInterval(() => {
  scan(document);
  startupScans += 1;
  if (startupScans === 20) clearInterval(startupScanTimer);
}, 1000);
