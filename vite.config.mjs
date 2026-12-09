import { defineConfig, transformWithOxc } from "vite";
import react from "@vitejs/plugin-react";

// Most files under src/ use the .js extension but contain JSX. Vite 8
// (Oxc/Rolldown) picks the parser from the file extension and has no option to
// force JSX for .js, so this pre-plugin compiles the JSX in src/**/*.js itself
// before any other stage sees it. Renaming ~200 files to .jsx isn't worth it.
const SRC_JS = /[\/]src[\/].*\.js$/;
const jsxInJs = () => {
  let isDev = true;
  return {
    name: "jsx-in-js",
    enforce: "pre",
    configResolved(config) {
      isDev = config.command === "serve";
    },
    transform: {
      filter: { id: SRC_JS },
      async handler(code, id) {
        const result = await transformWithOxc(code, id, {
          lang: "jsx",
          jsx: { runtime: "automatic", development: isDev },
          sourcemap: true,
        });
        return { code: result.code, map: result.map };
      },
    },
  };
};

// react-input-mask (3.0.0-alpha.2, unmaintained) calls ReactDOM.findDOMNode in
// its input ref callback; React 19 removed findDOMNode. The app only renders
// <InputMask> without children, so the ref is already the <input> element and
// findDOMNode(x) was a no-op: replace the call with its argument. Applied both
// to the dev pre-bundle (optimizeDeps) and the production build.
const INPUT_MASK = /[\/]react-input-mask[\/]lib[\/].*\.js$/;
const inputMaskNoFindDOMNode = () => ({
  name: "react-input-mask-no-finddomnode",
  transform: {
    filter: { id: INPUT_MASK },
    handler(code) {
      const patched = code.replace(/\b\w+\.findDOMNode\((\w+)\)/g, "$1");
      if (patched === code) {
        this.error("react-input-mask: findDOMNode call not found; re-check the patch");
      }
      return { code: patched, map: null };
    },
  },
});

export default defineConfig({
  plugins: [jsxInJs(), inputMaskNoFindDOMNode(), react()],
  optimizeDeps: {
    rolldownOptions: {
      plugins: [inputMaskNoFindDOMNode()],
    },
  },
  css: {
    preprocessorOptions: {
      less: {
        javascriptEnabled: true,
      },
    },
  },
  server: {
    port: 3000,
    open: true,
  },
  preview: {
    port: 3000,
  },
});
