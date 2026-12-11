/**
 * Arka plan: yavaşça yükselen yıldızlar ve kalpler.
 * Bu dosya en ağır parçadır. Yalnız en az 4 çekirdekli cihazda iner.
 */
import { tsParticles } from "@tsparticles/engine";
import { loadSlim } from "@tsparticles/slim";

const css = getComputedStyle(document.documentElement);
const color = (name: string) => css.getPropertyValue(name).trim();

await loadSlim(tsParticles);
await tsParticles.load({
  id: "fx-bg",
  options: {
    fullScreen: { enable: true, zIndex: 0 },
    background: { color: { value: "transparent" } },
    style: { pointerEvents: "none" },
    fpsLimit: 30,
    pauseOnBlur: true,
    pauseOnOutsideViewport: true,
    detectRetina: true,
    particles: {
      number: { value: 34, density: { enable: true } },
      paint: {
        fill: {
          enable: true,
          color: {
            value: [color("--accent"), color("--ink"), color("--muted")],
          },
        },
      },
      shape: { type: ["star", "circle"] },
      opacity: {
        value: { min: 0.12, max: 0.55 },
        animation: { enable: true, speed: 0.5, sync: false },
      },
      size: { value: { min: 1, max: 4 } },
      move: {
        enable: true,
        direction: "top",
        speed: { min: 0.15, max: 0.7 },
        outModes: "out",
      },
    },
  },
});
