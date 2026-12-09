const portfolioLanguage = document.documentElement.lang;
window.dispatchEvent(new CustomEvent('portfolio-language', { detail: portfolioLanguage }));
