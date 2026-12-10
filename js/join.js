(() => {
  const S = window.SITE || {};
  document.getElementById("discordLink").href = S.discord || "#";

  // Running inside the installed app (PWABuilder APK / Trusted Web Activity)?
  // A TWA opens with referrer "android-app://<package>", so remember it for the session.
  try {
    if (document.referrer.startsWith("android-app://")) sessionStorage.setItem("inApp", "1");
  } catch (e) {}
  let inApp = false;
  try { inApp = sessionStorage.getItem("inApp") === "1"; } catch (e) {}
  if (inApp || window.navigator.standalone ||
      matchMedia("(display-mode: standalone), (display-mode: fullscreen), (display-mode: minimal-ui)").matches) {
    document.documentElement.classList.add("in-app");
  }

  const app = document.getElementById("appLink");
  if (S.appDownload) app.href = S.appDownload; else app.parentElement.hidden = true;   // no app link set: hide the button
})();
