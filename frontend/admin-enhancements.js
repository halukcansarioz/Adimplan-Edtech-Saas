(function () {
  'use strict';

  var STATE_KEY = 'adimplan_v2_state';

  function norm(s) {
    return String(s || '').toLocaleLowerCase('tr-TR').trim();
  }

  function filterTbody(tbodyId, query, extraFn, countEl) {
    var tb = document.getElementById(tbodyId);
    if (!tb) return;
    var q = norm(query);
    var rows = tb.querySelectorAll('tr');
    var shown = 0;
    var total = 0;
    for (var i = 0; i < rows.length; i++) {
      var tr = rows[i];
      if (tr.querySelector('td[colspan]')) continue;
      total += 1;
      var text = norm(tr.textContent);
      var ok = (!q || text.indexOf(q) !== -1) && (!extraFn || extraFn(tr, text));
      tr.style.display = ok ? '' : 'none';
      if (ok) shown += 1;
    }
    if (countEl) {
      countEl.textContent = total ? (shown + ' / ' + total + ' kay\u0131t') : '';
    }
  }

  function makeToolbar(hostEl, id) {
    if (!hostEl || document.getElementById(id)) return null;
    var bar = document.createElement('div');
    bar.id = id;
    bar.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0;max-width:100%;box-sizing:border-box';
    hostEl.parentNode.insertBefore(bar, hostEl);
    return bar;
  }

  function makeInput(placeholder, width) {
    var inp = document.createElement('input');
    inp.type = 'search';
    inp.placeholder = placeholder;
    inp.style.cssText = 'padding:6px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;max-width:100%;box-sizing:border-box;' + (width ? ('width:' + width + ';') : 'min-width:180px;flex:1 1 180px;');
    return inp;
  }

  function mountTeacherFilter() {
    var tb = document.getElementById('teacherTb');
    if (!tb) return;
    var tableWrap = tb.closest('.table-wrap') || tb.closest('table');
    var bar = makeToolbar(tableWrap, 'admTeacherFilterBar');
    if (!bar) return;
    var search = makeInput('\u00d6\u011fretmen, bran\u015f, \u015fube veya rol ara...');
    var count = document.createElement('span');
    count.style.cssText = 'font-size:12px;color:#64748b';
    bar.appendChild(search);
    bar.appendChild(count);
    var apply = function () { filterTbody('teacherTb', search.value, null, count); };
    search.addEventListener('input', apply);
    new MutationObserver(apply).observe(tb, { childList: true });
    apply();
  }

  function mountStudentFilter() {
    var tb = document.getElementById('studentTb');
    if (!tb) return;
    var tableWrap = tb.closest('.table-wrap') || tb.closest('table');
    var bar = makeToolbar(tableWrap, 'admStudentFilterBar');
    if (!bar) return;
    var search = makeInput('\u00d6\u011frenci, \u015fube veya hedef ara...');
    var riskSel = document.createElement('select');
    riskSel.style.cssText = 'padding:6px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;max-width:100%';
    riskSel.innerHTML =
      '<option value="">T\u00fcm Risk D\u00fczeyleri</option>' +
      '<option value="y\u00fcksek">Y\u00fcksek Risk</option>' +
      '<option value="orta">Orta Risk</option>' +
      '<option value="d\u00fc\u015f\u00fck">D\u00fc\u015f\u00fck Risk</option>';
    var count = document.createElement('span');
    count.style.cssText = 'font-size:12px;color:#64748b';
    bar.appendChild(search);
    bar.appendChild(riskSel);
    bar.appendChild(count);
    var apply = function () {
      var r = norm(riskSel.value);
      filterTbody('studentTb', search.value, r ? function (tr, txt) { return txt.indexOf(r) !== -1; } : null, count);
    };
    search.addEventListener('input', apply);
    riskSel.addEventListener('change', apply);
    new MutationObserver(apply).observe(tb, { childList: true });
    apply();
  }

  function mountFinanceEnhancements() {
    var tb = document.getElementById('finTb');
    if (!tb) return;
    var tableWrap = tb.closest('.table-wrap') || tb.closest('table');
    var bar = makeToolbar(tableWrap, 'admFinFilterBar');
    if (!bar) return;

    var search = makeInput('\u00d6\u011frenci veya d\u00f6nem/ay ara...');
    var count = document.createElement('span');
    count.style.cssText = 'font-size:12px;color:#64748b';
    bar.appendChild(search);
    bar.appendChild(count);

    var apply = function () { filterTbody('finTb', search.value, null, count); };
    search.addEventListener('input', apply);
    new MutationObserver(apply).observe(tb, { childList: true });
    apply();

    // Bulk monthly dues generator card
    if (document.getElementById('admBulkDuesBox')) return;
    var box = document.createElement('div');
    box.id = 'admBulkDuesBox';
    box.style.cssText = 'margin:12px 0;padding:12px;border:1px solid #e2e8f0;border-radius:10px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;max-width:100%;box-sizing:border-box';
    var title = document.createElement('strong');
    title.style.cssText = 'font-size:13px;margin-right:4px';
    title.textContent = 'Toplu Ayl\u0131k Aidat Tahakkuku:';
    var monthInp = document.createElement('input');
    monthInp.type = 'month';
    monthInp.id = 'admBulkMonth';
    monthInp.value = new Date().toISOString().slice(0, 7);
    monthInp.style.cssText = 'padding:6px 8px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px';
    var amountInp = document.createElement('input');
    amountInp.type = 'number';
    amountInp.id = 'admBulkAmount';
    amountInp.min = '1';
    amountInp.placeholder = 'Tutar (\u20ba)';
    amountInp.value = '2500';
    amountInp.style.cssText = 'padding:6px 8px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;width:110px';
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'admBulkDuesBtn';
    btn.className = 'btn btn-sm';
    btn.textContent = 'T\u00fcm \u00d6\u011frencilere Ekle';
    var msg = document.createElement('span');
    msg.id = 'admBulkDuesMsg';
    msg.style.cssText = 'font-size:12px;color:#059669';

    btn.addEventListener('click', function () {
      var period = (monthInp.value || '').trim();
      var amt = Math.max(0, Number(amountInp.value) || 0);
      if (!period || amt <= 0) {
        msg.style.color = '#dc2626';
        msg.textContent = 'Ge\u00e7erli d\u00f6nem ve tutar girin.';
        return;
      }
      try {
        var raw = localStorage.getItem(STATE_KEY);
        if (!raw) {
          msg.style.color = '#d97706';
          msg.textContent = '\u00d6nce kuruma en az bir \u00f6\u011frenci eklenmelidir.';
          return;
        }
        var st = JSON.parse(raw);
        var students = Array.isArray(st.students) ? st.students : [];
        if (!students.length) {
          msg.style.color = '#d97706';
          msg.textContent = 'Kay\u0131tl\u0131 \u00f6\u011frenci bulunamad\u0131.';
          return;
        }
        if (!Array.isArray(st.finance)) st.finance = [];
        var added = 0;
        students.forEach(function (stu) {
          var stuName = stu.name || stu.full_name || stu.id;
          var exists = st.finance.some(function (f) {
            return (f.student === stuName || f.studentId === stu.id) && (f.month === period || f.period === period);
          });
          if (!exists) {
            st.finance.unshift({
              id: 'fin_bulk_' + Date.now() + '_' + added,
              studentId: stu.id || '',
              student: stuName,
              month: period,
              period: period,
              amount: amt,
              status: 'Bekliyor',
              createdAt: new Date().toISOString()
            });
            added += 1;
          }
        });
        localStorage.setItem(STATE_KEY, JSON.stringify(st));
        msg.style.color = '#059669';
        msg.textContent = added > 0
          ? (added + ' \u00f6\u011frenci i\u00e7in ' + period + ' aidat\u0131 eklendi (sayfay\u0131 yenileyerek g\u00f6r\u00fcnt\u00fcleyebilirsiniz).')
          : (period + ' d\u00f6nemi i\u00e7in t\u00fcm \u00f6\u011frencilerde kay\u0131t zaten mevcut.');
      } catch (e) {
        msg.style.color = '#dc2626';
        msg.textContent = 'Aidat kayd\u0131 eklenemedi.';
      }
    });

    box.appendChild(title);
    box.appendChild(monthInp);
    box.appendChild(amountInp);
    box.appendChild(btn);
    box.appendChild(msg);
    bar.parentNode.insertBefore(box, bar);
  }

  function init() {
    mountTeacherFilter();
    mountStudentFilter();
    mountFinanceEnhancements();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
