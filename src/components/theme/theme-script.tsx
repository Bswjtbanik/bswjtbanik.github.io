/**
 * Runs before first paint to apply the stored theme and avoid a flash.
 * OLED dark is the primary experience, so it is the default when nothing is stored.
 */
const script = `(function(){try{var t=localStorage.getItem('theme');if(t!=='light'&&t!=='dark'){t='dark'}document.documentElement.dataset.theme=t}catch(e){}})();`;

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
