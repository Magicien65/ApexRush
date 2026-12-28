const circuits = {
  "Pine Valley": [
    [950, 1080],
    [440, 1080],
    [208, 951],
    [191, 678],
    [422, 554],
    [345, 297],
    [538, 151],
    [950, 170],
    [1135, 465],
    [1405, 463],
    [1650, 244],
    [1870, 345],
    [1874, 710],
    [1640, 862],
    [1430, 1074],
  ],
  "Sunset Bay": [
    [950, 1080],
    [440, 1080],
    [190, 880],
    [190, 370],
    [470, 160],
    [900, 390],
    [1430, 155],
    [1850, 350],
    [1630, 670],
    [1790, 940],
    [1430, 1080],
  ],
  "Ice Peak": [
    [950, 1080],
    [440, 1080],
    [170, 810],
    [520, 540],
    [500, 190],
    [950, 215],
    [1400, 175],
    [1850, 455],
    [1710, 885],
    [1300, 740],
    [1190, 1030],
    [1080, 1080],
  ],
};
const garage = {
  "Viper • Sprint": ["#ddff33", 355, 170, 2.65],
  "Comet • Grip": ["#54daff", 326, 195, 3.15],
  "Blaze • Turbo": ["#ff663d", 390, 145, 2.4],
};
function validTrack(list) {
  if (!Array.isArray(list) || list.length !== circuits["Pine Valley"].length)
    return false;
  return list.every(
    (p, i) =>
      Array.isArray(p) &&
      p.length === 2 &&
      p.every(Number.isFinite) &&
      p.every(
        (v, k) =>
          Math.abs(v - circuits["Pine Valley"][i][k]) <=
          (i < 2 || i === list.length - 1 ? 0 : 115),
      ) &&
      list.every(
        (q, j) =>
          i === j ||
          (Array.isArray(q) && Math.hypot(p[0] - q[0], p[1] - q[1]) >= 240),
      ),
  );
}
if (typeof module !== "undefined")
  module.exports = { circuits, garage, validTrack };
