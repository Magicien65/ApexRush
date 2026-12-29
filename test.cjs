const assert = require("node:assert/strict"),
  fs = require("node:fs"),
  vm = require("node:vm");
const { circuits, garage, validTrack } = require("./tracks");
assert(validTrack(circuits["Pine Valley"]));
assert(!validTrack([]));
assert(!validTrack(circuits["Pine Valley"].map(() => [0, 0])));
for (const route of Object.keys(circuits)) {
  const noop = () => {},
    ctx = new Proxy({}, { get: () => noop }),
    elements = {};
  const env = {
    document: {
      querySelector: (id) =>
        (elements[id] ??= {
          value: id === "#track" ? route : Object.keys(garage)[0],
          add: noop,
          append: noop,
          blur: noop,
          children: [],
          getContext: () => ctx,
        }),
      createElement: () => ({
        getContext: () => ctx,
        setAttribute: noop,
        style: {},
      }),
    },
    localStorage: {},
    structuredClone,
    Option: function () {},
    performance: { now: noop },
    matchMedia: () => ({ matches: false }),
    innerWidth: 1000,
    innerHeight: 750,
    devicePixelRatio: 1,
    requestAnimationFrame: noop,
    assert,
  };
  vm.runInNewContext(
    ["tracks", "game", "editor", "duel"]
      .map((name) => fs.readFileSync(__dirname + "/" + name + ".js", "utf8"))
      .join("\n;\n") +
      `
draft = structuredClone(original);
assert.equal(handles.filter(Boolean).length, original.length - 3);
const nudge = (key) => handles[2].onkeydown({ key, preventDefault() {} });
nudge("ArrowRight");
assert.equal(draft[2][0], original[2][0] + 5);
assert.equal($("#data").value, JSON.stringify(draft));
for (let n = 0; n < 60; n++) {
  nudge("ArrowLeft");
  nudge("ArrowDown");
}
assert.equal(draft[2][0], 122);
assert.equal(draft[2][1], original[2][1] + 115);
$("#undo").onclick();
assert.equal($("#data").value, JSON.stringify(original));
draw();begin();assert.equal(screenEl.hidden,true)
for(let n=0;n<15000 && state!=='end';n++){
 let p=at(ahead(me.i,70)),a=Math.atan2(p.y-me.y,p.x-me.x)-me.a
 a=Math.atan2(Math.sin(a),Math.cos(a));keys={w:me.v<156,d:a>.02,a:a<-.02}
 step(.01)
 if(n===500){pause();assert.equal(screenEl.hidden,false);assert.equal(state,'pause');begin();draw()}
}
assert.equal(state,'end');assert(cars.every(c=>c.finish>0));assert(best>0);assert.equal(screenEl.hidden,false)
begin();assert.equal(state,'ready');assert(me.progress<0)
`,
    env,
  );
  console.log(route, "passed");
}

