// AI-drawn art (Scenario / Retro Diffusion), inlined by esbuild as data URLs so the game is one file.
import mole from "../assets/mole.png";
import t_clay from "../assets/t_clay.png";
import t_mush from "../assets/t_mush.png";
import t_ice from "../assets/t_ice.png";
import t_crystal from "../assets/t_crystal.png";

const URLS = { mole, t_clay, t_mush, t_ice, t_crystal };

export function loadImages() {
  const out = {};
  return Promise.all(
    Object.entries(URLS).map(
      ([k, url]) =>
        new Promise((res) => {
          const im = new Image();
          im.onload = () => { out[k] = im; res(); };
          im.onerror = () => res(); // art falls back to code-drawn versions
          im.src = url;
        }),
    ),
  ).then(() => out);
}
