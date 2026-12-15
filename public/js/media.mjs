// The media queries shared by scripts and stylesheets. The CSS names
// (@custom-media in site.css, expanded by the build) match these keys.
export const MEDIA = Object.freeze({
  phone: '(max-width:767px)',          // --phone
  smallPhone: '(max-width:599px)',     // --small-phone
  desktop: '(min-width:1024px)',       // --desktop
  reducedMotion: '(prefers-reduced-motion:reduce)', // --reduced-motion
  forcedColors: '(forced-colors:active)',           // --forced-colors
  noHover: '(hover:none)',             // --no-hover
  coarse: '(pointer:coarse)',          // --coarse
  fineHover: '(hover:hover) and (pointer:fine)',    // --fine-hover
  touch: '(hover:none) and (pointer:coarse)',       // --touch
  touchAny: '(hover:none), (pointer:coarse)',
  still: '(prefers-reduced-motion:reduce), (forced-colors:active)',
});
