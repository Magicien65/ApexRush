let peer = null,
  channel,
  rival,
  lastSent = 0;
const lobby = $("#online"),
  code = $("#code"),
  notice = $("#status");
$("#duel").onclick = () => lobby.showModal();
$("#cancel").onclick = () => lobby.close();
lobby.onclose = () => {
  if (state === "menu") disconnect();
};
function disconnect() {
  let old = peer;
  peer = null;
  rival = null;
  old?.close();
}
$("#copy").onclick = async () => {
  code.select();
  try {
    await navigator.clipboard.writeText(code.value);
    notice.textContent = "Kopiert";
  } catch {
    notice.textContent = "Bitte manuell kopieren";
  }
};
function attach(ch) {
  channel = ch;
  ch.onclose = () => {
    if (ch === channel && peer && state !== "end") {
      disconnect();
      alert("Verbindung getrennt");
      location.reload();
    }
  };
  ch.onmessage = (e) => {
    if (ch !== channel || typeof e.data !== "string" || e.data.length > 500)
      return;
    if (e.data === "start" && state === "menu") {
      launch();
      return;
    }
    try {
      let data = JSON.parse(e.data);
      if (
        !Array.isArray(data) ||
        data.length !== 5 ||
        !data.every(Number.isFinite) ||
        !rival
      )
        return;
      let [x, y, a, progress, finish] = data;
      Object.assign(rival, { x, y, a, progress, finish });
    } catch {}
  };
}
function launch() {
  begin();
  cars = [me];
  rival = { ...me, color: "#ff4e96" };
  lobby.close();
}
async function signal(action) {
  try {
    let input = action === "host" ? null : JSON.parse(atob(code.value.trim()));
    if (action === "connect") {
      if (input.type !== "answer" || !peer) throw Error();
      await peer.setRemoteDescription(input);
      notice.textContent = "Verbinde …";
      return;
    }
    disconnect();
    notice.textContent = "Erstelle Code …";
    let pc = (peer = new RTCPeerConnection({
      iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
    }));
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === "failed")
        notice.textContent =
          "Verbindung fehlgeschlagen. Anderes Netzwerk versuchen.";
    };
    if (action === "host") {
      attach(pc.createDataChannel("race"));
      channel.onopen = () => {
        if (peer === pc) {
          channel.send("start");
          launch();
        }
      };
    } else {
      if (
        input.type !== "offer" ||
        (!Object.hasOwn(circuits, input.track) && input.track !== "Eigenbau")
      )
        throw Error();
      if (input.track === "Eigenbau") {
        if (!validTrack(input.points)) throw Error();
        if (!circuits.Eigenbau)
          $("#track").add(new Option("Eigenbau", "Eigenbau"));
      }
      $("#track").value = input.track;
      setup(input.track === "Eigenbau" ? input.points : null);
      pc.ondatachannel = (e) => attach(e.channel);
      await pc.setRemoteDescription(input);
    }
    await pc.setLocalDescription();
    if (pc.iceGatheringState !== "complete")
      await new Promise((resolve) => {
        pc.onicegatheringstatechange = () => {
          if (pc.iceGatheringState === "complete") resolve();
        };
        setTimeout(resolve, 4500);
      });
    if (pc !== peer) return;
    let out = pc.localDescription.toJSON();
    if (action === "host") {
      out.track = $("#track").value;
      if (out.track === "Eigenbau") out.points = circuits.Eigenbau;
    }
    code.value = btoa(JSON.stringify(out));
    notice.textContent =
      action === "host"
        ? "Einladung teilen, danach durch Antwort ersetzen."
        : "Antwort teilen und hier warten.";
  } catch {
    notice.textContent = "Code oder Verbindung ungültig. Bitte neu einladen.";
  }
}
for (let id of ["host", "join", "connect"])
  $("#" + id).onclick = () => signal(id);
function syncRace() {
  if (
    (time - lastSent < 0.05 && !me.finish) ||
    channel.readyState !== "open" ||
    channel.bufferedAmount > 16384
  )
    return;
  lastSent = time;
  channel.send(JSON.stringify([me.x, me.y, me.a, me.progress, me.finish]));
}
function finishDuel() {
  if (!rival.finish) {
    hud.textContent = fmt(me.finish) + " · Warte auf Zielankunft";
    return;
  }
  state = "end";
  ui();
  $("#info").textContent =
    (me.finish < rival.finish
      ? "Sieg"
      : me.finish === rival.finish
        ? "Gleichstand"
        : "Platz 2") +
    " · " +
    fmt(me.finish) +
    " / " +
    fmt(rival.finish);
  start.textContent = "ZUM MENÜ";
  start.onclick = () => location.reload();
}
requestAnimationFrame(frame);
