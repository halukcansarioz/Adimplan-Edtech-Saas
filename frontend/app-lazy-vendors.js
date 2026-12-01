(function () {
  'use strict';

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var script = document.createElement('script');
      script.src = src;
      script.async = true;
      script.onload = resolve;
      script.onerror = function () {
        reject(new Error('Failed to load ' + src));
      };
      document.head.appendChild(script);
    });
  }

  var xlsxPromise;
  function loadXlsx() {
    if (window.XLSX) return Promise.resolve();
    if (!xlsxPromise) {
      xlsxPromise = loadScript('https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js')
        .catch(function (error) {
          xlsxPromise = null;
          throw error;
        });
    }
    return xlsxPromise;
  }

  ['handleCsvFile', 'handleBulkStudentsFile'].forEach(function (name) {
    var handler = window[name];
    if (typeof handler !== 'function') return;

    window[name] = function (event) {
      var file = event && event.target && event.target.files && event.target.files[0];
      if (!file || !/\.xlsx?$/i.test(file.name) || window.XLSX) {
        return handler.apply(this, arguments);
      }

      var args = arguments;
      return loadXlsx()
        .then(function () {
          if (!window.XLSX) throw new Error('XLSX did not load.');
          handler.apply(window, args);
        })
        .catch(function (error) {
          console.error('Excel dosyası için gerekli bileşen yüklenemedi.', error);
          window.alert('Excel dosyası okunamadı. İnternet bağlantınızı kontrol edip tekrar deneyin.');
        });
    };
  });

  loadScript('https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js')
    .then(function () {
      if (!window.Chart) throw new Error('Chart.js did not load.');
      if (typeof window.renderAll === 'function') window.renderAll();
    })
    .catch(function (error) {
      console.error('Grafik kütüphanesi yüklenemedi.', error);
    });
})();
