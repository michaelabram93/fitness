/* Start the app once every module has loaded. */
(function () { 'use strict'; if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => window.APP.init()); else window.APP.init(); })();
