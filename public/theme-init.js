(function () {
  try {
    var rawCms = window.localStorage.getItem('kala-roastery-cms-v1');
    var theme = 'artisan';
    var mode = 'light';
    if (rawCms) {
      var parsedCms = JSON.parse(rawCms);
      var state = parsedCms && parsedCms.state ? parsedCms.state : null;
      if (state) {
        theme = state.visitorTheme || (state.cms && state.cms.defaultTheme) || 'artisan';
        mode = state.visitorColorMode || (state.cms && state.cms.defaultColorMode) || 'light';
      }
    }
    var root = document.documentElement;
    root.setAttribute('data-theme', theme === 'lab' ? 'lab' : 'artisan');
    if (mode === 'dark') {
      root.classList.add('dark');
      root.style.colorScheme = 'dark';
    } else {
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
    }

    var rawUi = window.localStorage.getItem('kala-roastery-ui-v1');
    if (rawUi) {
      var parsedUi = JSON.parse(rawUi);
      var lang = parsedUi && parsedUi.state && parsedUi.state.lang;
      if (lang === 'en' || lang === 'id') {
        root.setAttribute('lang', lang);
      }
    }
  } catch (_err) {
    document.documentElement.setAttribute('data-theme', 'artisan');
    document.documentElement.style.colorScheme = 'light';
  }
})();
