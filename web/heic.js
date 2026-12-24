// Yalnız iPhone fotoğrafı (HEIC) yüklenince indirilir.
import { _ } from "../src/dil.mjs";
import yap from "libheif-js/libheif-wasm/libheif-bundle.mjs";
window.heicCoz = async (blob) => {
  const L = await yap(), g = new L.HeifDecoder().decode(new Uint8Array(await blob.arrayBuffer()))[0]; if (!g) throw new Error(_`Could not open the HEIC file`);
  const en = g.get_width(), boy = g.get_height(), v = new ImageData(en, boy); await new Promise((c, x) => g.display(v, (o) => (o ? c() : x(new Error(_`Could not decode the HEIC file`)))));
  const t = document.createElement("canvas"); t.width = en; t.height = boy; t.getContext("2d").putImageData(v, 0, 0); return t;
};
