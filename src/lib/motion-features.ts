/**
 * Motion's full feature set (animations, gestures, drag, layout), loaded on demand by <LazyMotion>
 * so it is not part of the initial JavaScript. Drag (swipe galleries) and layout (filtered lists)
 * need domMax rather than the smaller domAnimation.
 */
export { domMax as default } from "motion/react";
