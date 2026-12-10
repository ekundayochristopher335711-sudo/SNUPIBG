import OpengraphImage from "./opengraph-image";
import { site } from "@/content/site";

export const alt = `${site.brand} — ${site.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-static";

export default OpengraphImage;
