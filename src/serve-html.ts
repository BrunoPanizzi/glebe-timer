import Bun from "bun";
import index from "./index.html";

Bun.serve({
  routes: {
    "/": index,
  },
  port: 3333,
});
