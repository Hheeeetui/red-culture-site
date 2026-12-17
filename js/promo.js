/* =========================================================
   思政专题促销页 · 倒计时与优惠券交互
   ========================================================= */
(function () {
  'use strict';

  /* ---------- 倒计时 ---------- */
  function initCountdown() {
    var box = document.getElementById('countdown');
    if (!box) return;

    // 活动结束时间：取当年 12 月 31 日 23:59:59；已过期则顺延到次年
    var now = new Date();
    var end = new Date(now.getFullYear(), 11, 31, 23, 59, 59);
    if (end.getTime() <= now.getTime()) {
      end = new Date(now.getFullYear() + 1, 11, 31, 23, 59, 59);
    }

    var d = document.getElementById('cdDay');
    var h = document.getElementById('cdHour');
    var m = document.getElementById('cdMin');
    var s = document.getElementById('cdSec');

    function pad(n) { return n < 10 ? '0' + n : '' + n; }

    function tick() {
      var diff = end.getTime() - Date.now();
      if (diff <= 0) {
        d.textContent = '00'; h.textContent = '00'; m.textContent = '00'; s.textContent = '00';
        return;
      }
      var total = Math.floor(diff / 1000);
      var days = Math.floor(total / 86400);
      var hours = Math.floor((total % 86400) / 3600);
      var mins = Math.floor((total % 3600) / 60);
      var secs = total % 60;
      d.textContent = pad(days);
      h.textContent = pad(hours);
      m.textContent = pad(mins);
      s.textContent = pad(secs);
    }

    tick();
    setInterval(tick, 1000);
  }

  /* ---------- 优惠券领取 ---------- */
  function initCoupon() {
    document.querySelectorAll('.js-coupon').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var code = btn.getAttribute('data-code');
        var name = btn.getAttribute('data-name');
        var used = false;
        try {
          used = localStorage.getItem('rc_coupon_' + code) === '1';
        } catch (e) { /* 忽略 */ }

        if (used) {
          if (window.showToast) window.showToast('这张券已经领过了：' + name);
          return;
        }

        try { localStorage.setItem('rc_coupon_' + code, '1'); } catch (e) { /* 忽略 */ }
        btn.textContent = '已领取';
        btn.disabled = true;
        btn.classList.add('btn-ghost');
        btn.classList.remove('btn-primary');
        if (window.showToast) window.showToast('领取成功：' + name + '，下单时备注即可使用');
      });

      // 恢复已领取状态
      var code = btn.getAttribute('data-code');
      try {
        if (localStorage.getItem('rc_coupon_' + code) === '1') {
          btn.textContent = '已领取';
          btn.disabled = true;
          btn.classList.add('btn-ghost');
          btn.classList.remove('btn-primary');
        }
      } catch (e) { /* 忽略 */ }
    });
  }

  /* ---------- 套餐选择联动 ---------- */
  function initPackPicker() {
    var radios = document.querySelectorAll('input[name="packType"]');
    var priceEl = document.getElementById('packPrice');
    var oldEl = document.getElementById('packOld');
    var nameEl = document.getElementById('packName');
    var descEl = document.getElementById('packDesc');
    var hiddenEl = document.getElementById('packHidden');

    if (!radios.length || !priceEl) return;

    var PACKS = {
      classroom: {
        name: '课堂教具套装（30 人份）',
        price: 1280,
        old: 1680,
        desc: '含长征主题手账 30 本、文物复刻教具 8 件、教师用书 1 册、课堂活动设计 1 份。'
      },
      study: {
        name: '研学活动套装（20 人份）',
        price: 960,
        old: 1280,
        desc: '含研学手册 20 本、纪念徽章 20 枚、宝塔山书签 20 套、路线图 5 张。'
      },
      gift: {
        name: '党建活动礼盒（10 份）',
        price: 880,
        old: 1180,
        desc: '含定制礼盒 10 份，每份内有笔记本、徽章、茶杯、书签，可印单位标识。'
      }
    };

    function apply(key) {
      var p = PACKS[key];
      if (!p) return;
      priceEl.textContent = p.price;
      oldEl.textContent = '¥' + p.old;
      if (nameEl) nameEl.textContent = p.name;
      if (descEl) descEl.textContent = p.desc;
      if (hiddenEl) hiddenEl.value = p.name;
    }

    radios.forEach(function (r) {
      r.addEventListener('change', function () {
        if (r.checked) apply(r.value);
      });
    });

    var checked = document.querySelector('input[name="packType"]:checked');
    apply(checked ? checked.value : 'classroom');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      initCountdown();
      initCoupon();
      initPackPicker();
    });
  } else {
    initCountdown();
    initCoupon();
    initPackPicker();
  }
})();
