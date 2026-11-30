import type { Viewport } from "next";
import { GuidePage } from "./guide-page";

// Android Chrome otherwise lays the keyboard over the page, hiding the chat input.
export const viewport: Viewport = { interactiveWidget: "resizes-content" };

export default GuidePage;
