export const MOVEN_THEME_STORAGE_KEY = "moven-theme";

const THEME_BOOTSTRAP_SCRIPT = `(function(){try{var k="${MOVEN_THEME_STORAGE_KEY}";var s=window.localStorage.getItem(k);var t=(s==="dark"||s==="light")?s:"light";document.documentElement.dataset.theme=t;}catch(e){document.documentElement.dataset.theme="light";}})();`;

export function ThemeBootstrap() {
  return (
    <script
      id="moven-theme-bootstrap"
      dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP_SCRIPT }}
    />
  );
}
