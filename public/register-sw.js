// Register the Ultraviolet service worker
async function registerSW() {
  if (!navigator.serviceWorker) {
    console.error("Service workers are not supported in this browser.");
    return false;
  }
  try {
    await navigator.serviceWorker.register("/uv/uv.sw.js", {
      scope: "/service/",
    });
    return true;
  } catch (err) {
    console.error("SW registration failed:", err);
    return false;
  }
}

// Navigate to a proxied URL
async function navigate(url) {
  if (!url) return;
  if (!url.startsWith("http://") && !url.startsWith("https://")) {
    url = "https://" + url;
  }
  const registered = await registerSW();
  if (!registered) {
    alert("Service worker failed to register. Try a different browser.");
    return;
  }
  // Small delay to let SW activate if first time
  await new Promise(r => setTimeout(r, 300));
  location.href = __uv$config.prefix + __uv$config.encodeUrl(url);
}

window.navigate = navigate;
