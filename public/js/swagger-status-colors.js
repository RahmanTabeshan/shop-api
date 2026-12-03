(function () {
  'use strict';

  var CLASSES = [
    'dsh-status-1xx',
    'dsh-status-2xx',
    'dsh-status-3xx',
    'dsh-status-4xx',
    'dsh-status-5xx',
  ];

  /**
   * رنگ هر کد وضعیت HTTP را بر اساس رقم اولش تعیین می‌کند
   * (سبز برای ۲، آبی برای ۳، نارنجی برای ۴ و قرمز برای ۵)
   * سلول‌های عنوان جدول (Code/Details) را دست نمی‌زند.
   */
  function paint() {
    try {
      var cells = document.querySelectorAll('.swagger-ui td.response-col_status');
      for (var i = 0; i < cells.length; i++) {
        var td = cells[i];
        if (td.classList.contains('col_header')) continue;

        var first = (td.textContent || '').trim().charAt(0);
        var cls = 'dsh-status-2xx';
        if (first === '1') cls = 'dsh-status-1xx';
        else if (first === '3') cls = 'dsh-status-3xx';
        else if (first === '4') cls = 'dsh-status-4xx';
        else if (first === '5') cls = 'dsh-status-5xx';

        for (var j = 0; j < CLASSES.length; j++) td.classList.remove(CLASSES[j]);
        td.classList.add(cls);
      }
    } catch (e) {
      /* این اسکریپت تزئینی است و هرگز نباید صفحه مستندات را بشکند */
    }
  }

  document.addEventListener('DOMContentLoaded', paint);
  new MutationObserver(paint).observe(document.body, { childList: true, subtree: true });
  setTimeout(paint, 700);
  setTimeout(paint, 2000);
  paint();
})();
