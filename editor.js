const editor = $("#editor"),
  preview = $("#preview"),
  pen = preview.getContext("2d"),
  original = circuits["Pine Valley"];
let draft,
  drag = -1;
function renderDraft() {
  pen.fillStyle = "#175548";
  pen.fillRect(0, 0, 1040, 620);
  pen.beginPath();
  draft.forEach(([x, y]) => pen.lineTo(x / 2, y / 2));
  pen.closePath();
  pen.lineWidth = 86;
  pen.lineJoin = "round";
  pen.strokeStyle = "#293341";
  pen.stroke();
  draft.forEach(([x, y], i) =>
    dot(
      pen,
      i < 2 || i === draft.length - 1 ? "#aaa" : "#dcff42",
      x / 2,
      y / 2,
      19,
    ),
  );
  $("#data").value = JSON.stringify(draft);
  $("#msg").textContent = validTrack(draft)
    ? "Strecke bereit"
    : "Mehr Abstand zwischen den Punkten nötig.";
}
$("#edit").onclick = () => {
  draft = structuredClone(circuits.Eigenbau || original);
  renderDraft();
  editor.showModal();
};
function coord(e) {
  let r = preview.getBoundingClientRect();
  return [
    Math.round(((e.clientX - r.left) * 2080) / r.width),
    Math.round(((e.clientY - r.top) * 1240) / r.height),
  ];
}
preview.onpointerdown = (e) => {
  let [x, y] = coord(e);
  drag = draft.findIndex(
    ([a, b], i) =>
      i >= 2 && i < draft.length - 1 && Math.hypot(a - x, b - y) < 75,
  );
  preview.setPointerCapture(e.pointerId);
};
preview.onpointermove = (e) => {
  if (drag < 0) return;
  draft[drag] = coord(e).map((v, i) =>
    clamp(
      v,
      Math.max(122, original[drag][i] - 115),
      Math.min(i ? 1118 : 1958, original[drag][i] + 115),
    ),
  );
  renderDraft();
};
preview.onlostpointercapture = () => (drag = -1);
$("#undo").onclick = () => {
  draft = structuredClone(original);
  renderDraft();
};
$("#load").onclick = () => {
  try {
    let data = JSON.parse($("#data").value);
    if (validTrack(data)) {
      draft = data;
      renderDraft();
      return;
    }
  } catch {}
  $("#msg").textContent =
    "Ungültige Koordinaten. Prüfe Abstand und Startgerade.";
};
$("#save").onclick = () => {
  if (!validTrack(draft)) return;
  if (!circuits.Eigenbau) $("#track").add(new Option("Eigenbau", "Eigenbau"));
  circuits.Eigenbau = draft;
  try {
    localStorage.apexCircuit = JSON.stringify(draft);
  } catch {
    alert("Speicherung nur für diese Sitzung möglich.");
  }
  $("#track").value = "Eigenbau";
  setup();
  editor.close();
};
