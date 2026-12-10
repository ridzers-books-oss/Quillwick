(() => {
  const S = window.SITE || {};
  document.getElementById("discordLink").href = S.discord || "#";
  const app = document.getElementById("appLink");
  if (S.appDownload) app.href = S.appDownload; else app.parentElement.hidden = true;   // no app link set: hide the button
})();
