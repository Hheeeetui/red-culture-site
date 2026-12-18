/* =========================================================
   红色文创信息化 · 全站公共脚本
   功能：导航吸顶 / 移动端菜单 / 轮播 / 返回顶部 / 淡入 / 折叠 / 页签 / 提示
   ========================================================= */
(function () {
  'use strict';

  /* ---------- 工具：节流 ---------- */
  function throttle(fn, wait) {
    var last = 0;
    return function () {
      var now = Date.now();
      if (now - last >= wait) {
        last = now;
        fn.apply(this, arguments);
      }
    };
  }

  /* ---------- 提示条 ---------- */
  var toastTimer = null;
  function toast(msg) {
    var el = document.querySelector('.toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove('is-show');
    }, 2400);
  }
  window.showToast = toast;

  /* ---------- 导航：吸顶 + 移动端菜单 ---------- */
  function initNav() {
    var header = document.querySelector('.site-header');
    var toggle = document.querySelector('.nav-toggle');
    var menu = document.querySelector('.nav-menu');

    if (header) {
      var onScroll = throttle(function () {
        header.classList.toggle('is-stuck', window.scrollY > 12);
      }, 100);
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }

    if (toggle && menu) {
      toggle.addEventListener('click', function () {
        var open = menu.classList.toggle('is-open');
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        toggle.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
      });

      // 点击菜单项后收起
      menu.addEventListener('click', function (e) {
        if (e.target.closest('a')) {
          menu.classList.remove('is-open');
          toggle.setAttribute('aria-expanded', 'false');
        }
      });

      // 按 Esc 收起
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && menu.classList.contains('is-open')) {
          menu.classList.remove('is-open');
          toggle.setAttribute('aria-expanded', 'false');
          toggle.focus();
        }
      });

      // 窗口变宽时自动收起
      window.addEventListener('resize', throttle(function () {
        if (window.innerWidth >= 1024 && menu.classList.contains('is-open')) {
          menu.classList.remove('is-open');
          toggle.setAttribute('aria-expanded', 'false');
        }
      }, 200));
    }

    // 当前页高亮
    var here = location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-link').forEach(function (a) {
      var href = a.getAttribute('href');
      if (href && href.split('#')[0] === here) {
        a.classList.add('is-active');
        a.setAttribute('aria-current', 'page');
      }
    });
  }

  /* ---------- 返回顶部 ---------- */
  function initBackTop() {
    var btn = document.querySelector('.back-top');
    if (!btn) return;

    var onScroll = throttle(function () {
      btn.classList.toggle('is-visible', window.scrollY > 420);
    }, 120);

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------- 阅读进度条（质感动效层） ---------- */
  function initScrollProgress() {
    var bar = document.createElement('div');
    bar.className = 'scroll-progress';
    bar.setAttribute('aria-hidden', 'true');
    var fill = document.createElement('span');
    bar.appendChild(fill);
    document.body.appendChild(bar);

    var ticking = false;
    function update() {
      ticking = false;
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      fill.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    }
    function onScroll() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
  }

  /* ---------- 卡片光斑跟随（仅精确指针设备） ---------- */
  function initPointerGlow() {
    if (!window.matchMedia || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    var sel = '.card, .quick-item, .feature-box, .story-main, .story-row, .form-card, .chart-box, .stat, .media-card, .player, .chapter-btn, .doc-list li, .promo-pack, .promo-rules, .kpi-band, .side-nav, .coupon, .cart-trigger';
    var current = null;
    var raf = 0;
    var px = 0;
    var py = 0;

    document.addEventListener('pointermove', function (e) {
      var t = e.target && e.target.closest ? e.target.closest(sel) : null;
      current = t;
      if (!t) return;
      px = e.clientX;
      py = e.clientY;
      if (raf) return;
      raf = window.requestAnimationFrame(function () {
        raf = 0;
        if (!current) return;
        var r = current.getBoundingClientRect();
        current.style.setProperty('--mx', Math.round(px - r.left) + 'px');
        current.style.setProperty('--my', Math.round(py - r.top) + 'px');
      });
    }, { passive: true });
  }

  /* ---------- 淡入显现 ---------- */
  function initReveal() {
    var items = document.querySelectorAll('.reveal');
    if (!items.length) return;

    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------- 轮播图 ----------
     布局：左侧大图 + 右侧三张竖长小图。
     JS 只维护一个「主图索引」，按相对距离给每张卡片分配 pos-0 ~ pos-3。
     位置变化由 CSS transition 完成：小图位移放大成大图，原大图缩回小图位。
     ---------- */
  function initCarousel() {
    document.querySelectorAll('[data-carousel]').forEach(function (root) {
      var track = root.querySelector('.carousel-track');
      var slides = root.querySelectorAll('.carousel-slide');
      var dotsWrap = root.querySelector('.carousel-dots');
      var prev = root.querySelector('.prev');
      var next = root.querySelector('.next');
      if (!track || slides.length < 2) return;

      var total = slides.length;
      var index = 0;
      var dots = [];
      var leaving = null;      // 正在离场、暂留整幅垫底的旧主图
      var settleTimer = null;
      var riseTimer = null;

      // 生成指示点
      if (dotsWrap) {
        slides.forEach(function (_, i) {
          var d = document.createElement('button');
          d.type = 'button';
          d.className = 'carousel-dot' + (i === 0 ? ' is-active' : '');
          d.setAttribute('aria-label', '切换到第 ' + (i + 1) + ' 张');
          d.addEventListener('click', function () { go(i); });
          dotsWrap.appendChild(d);
          dots.push(d);
        });
      }

      /* 按相对距离分配位置：0 = 主图，1/2/3 = 三张副图
         skip：暂缓归位的离场旧图（保留整幅垫底） */
      function layout(skip) {
        slides.forEach(function (slide, i) {
          if (slide === skip) return;
          var rel = (i - index + total) % total;
          var pos = Math.min(rel, 3);
          slide.classList.remove('pos-0', 'pos-1', 'pos-2', 'pos-3');
          slide.classList.add('pos-' + pos);
          slide.setAttribute('aria-hidden', pos === 0 ? 'false' : 'true');
          slide.tabIndex = pos === 0 ? 0 : -1;
        });
        dots.forEach(function (d, i) { d.classList.toggle('is-active', i === index); });
      }

      /* 把离场的旧主图归位成副图：不可见状态下瞬间改坐标，再柔和浮现 */
      function settleLeaving(instant) {
        var old = leaving;
        if (!old) return;
        leaving = null;
        old.classList.remove('is-leaving');
        if (instant) {
          old.classList.remove('is-emerging', 'is-snap');
          layout();
          return;
        }
        old.classList.add('is-emerging', 'is-snap');
        layout();
        requestAnimationFrame(function () {
          requestAnimationFrame(function () {
            old.classList.remove('is-snap');
            requestAnimationFrame(function () {
              old.classList.remove('is-emerging');
            });
          });
        });
        setTimeout(function () { old.classList.remove('is-emerging'); }, 500);
      }

      /* 核心切换：新主图从副图位放大铺满（z 高于旧主图），
         旧主图保持整幅垫底不动（z 最低），放大完成后再归位成副图。
         一放一收同时进行，全程画面被图片填满，不会露出容器底色。 */
      function go(i) {
        var from = index;
        index = (i + total) % total;
        if (index === from) return;

        // 上一轮如尚未归位，先立即归位，避免状态叠加
        if (leaving) settleLeaving(true);

        var oldSlide = slides[from];
        var newSlide = slides[index];

        oldSlide.classList.remove('is-rising');
        oldSlide.classList.add('is-leaving');
        leaving = oldSlide;

        newSlide.classList.add('is-rising');
        layout(oldSlide);

        clearTimeout(riseTimer);
        clearTimeout(settleTimer);
        // 放大 / 缩小过渡 0.72s 结束后，旧主图归位为副图
        settleTimer = setTimeout(function () {
          slides.forEach(function (s) { s.classList.remove('is-rising'); });
          settleLeaving(false);
        }, 720);
      }

      if (prev) prev.addEventListener('click', function () { go(index - 1); });
      if (next) next.addEventListener('click', function () { go(index + 1); });

      // 点击小图直接切到主图
      slides.forEach(function (slide, i) {
        slide.addEventListener('click', function () {
          if (slide.classList.contains('pos-0')) return;
          go(i);
        });
      });

      // 键盘方向键
      track.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft') { e.preventDefault(); go(index - 1); }
        if (e.key === 'ArrowRight') { e.preventDefault(); go(index + 1); }
      });

      // 不自动轮播：只由箭头、小图、键盘、指示点手动触发
      layout();
    });
  }
  /* ---------- 产品线牌组 ----------
     1) 进入视口发牌成扇形；
     2) 点击「展开全部」按钮收拢成 3×2 平铺，再点「收拢为扇形牌组」还原；
     3) 悬停任意一张放大突出（CSS 负责），点击卡片 3D 翻转，背面展示系列档案文字。
     本函数只负责测量坐标与切换状态类，动画全部交给 CSS transition。 ---------- */
  function initDeck() {
    document.querySelectorAll('[data-deck]').forEach(function (deck) {
      var cards = Array.prototype.slice.call(deck.querySelectorAll('.deck-card'));
      if (!cards.length) return;
      var toggle = deck.parentElement ? deck.parentElement.querySelector('[data-deck-toggle]') : null;

      var cols = 3;
      var rows = Math.ceil(cards.length / cols);
      var mid = (cards.length - 1) / 2;
      var flipTimer = null;

      function isMobile() {
        return window.matchMedia('(max-width: 767px)').matches;
      }

      function layoutDeck() {
        // 先清掉上一轮写入的固定高度，避免换行后测到旧尺寸
        cards.forEach(function (c) { c.style.height = ''; });
        var w = cards[0].offsetWidth;
        var h = 0;
        cards.forEach(function (c) { h = Math.max(h, c.offsetHeight); });
        if (!w || !h) return;

        var gap = Math.round((deck.clientWidth - cols * w) / (cols - 1));
        if (gap < 0) gap = 0;
        var deckH = rows * h + (rows - 1) * gap;
        deck.style.setProperty('--deck-h', deckH + 'px');

        var fanStepX = Math.round(w * 0.30);   // 相邻两张牌的中心水平间距
        var fanRot = 6.4;                       // 每张牌递增的倾斜角度
        var fanY = Math.round((deckH - h) / 2 - 6);

        // 桌面端统一牌高，保证正反面与网格严丝合缝；手机端跟随内容自适应
        if (!isMobile()) {
          cards.forEach(function (c) { c.style.height = h + 'px'; });
        }

        cards.forEach(function (card, i) {
          var col = i % cols;
          var row = Math.floor(i / cols);
          card.style.setProperty('--gx', Math.round((col - (cols - 1) / 2) * (w + gap)) + 'px');
          card.style.setProperty('--gy', Math.round(row * (h + gap)) + 'px');
          var d = i - mid;
          card.style.setProperty('--fx', Math.round(d * fanStepX) + 'px');
          card.style.setProperty('--fy', Math.round(fanY + d * d * 4.5) + 'px');
          card.style.setProperty('--frot', (d * fanRot).toFixed(2) + 'deg');
        });
      }

      /* ---------- 翻转 ---------- */
      function applyFlip(card, flip) {
        var btn = card.querySelector('.deck-flip');
        var back = card.querySelector('.deck-back');
        var front = card.querySelector('.deck-front');
        card.classList.toggle('is-flipped', flip);
        if (btn) {
          if (!btn.dataset.label) btn.dataset.label = btn.getAttribute('aria-label') || '';
          btn.setAttribute('aria-pressed', flip ? 'true' : 'false');
          btn.setAttribute('aria-label', flip ? '翻回正面' : btn.dataset.label);
        }
        if (back) {
          back.setAttribute('aria-hidden', flip ? 'false' : 'true');
          if ('inert' in back) back.inert = !flip;
        }
        if (front && 'inert' in front) front.inert = flip;
      }

      function setFlip(card, flip) {
        // 同一时间只翻开一张牌，避免多张牌同时立起遮挡
        if (flip) {
          cards.forEach(function (c) { if (c !== card && c.classList.contains('is-flipped')) applyFlip(c, false); });
        }
        applyFlip(card, flip);
      }

      cards.forEach(function (card) { applyFlip(card, false); });

      /* ---------- 展开 / 收拢 ---------- */
      function setFlat(flat) {
        deck.classList.toggle('is-flat', flat);
        if (toggle) {
          toggle.setAttribute('aria-expanded', flat ? 'true' : 'false');
          var label = toggle.querySelector('span');
          if (label) label.textContent = flat ? '收拢为扇形牌组' : '展开全部六条产品线';
        }
        if (!flat) {
          clearTimeout(flipTimer);
          cards.forEach(function (c) { if (c.classList.contains('is-flipped')) applyFlip(c, false); });
        }
      }

      if (toggle) {
        toggle.addEventListener('click', function () {
          setFlat(!deck.classList.contains('is-flat'));
        });
      }

      function requestFlip(card) {
        if (isMobile()) {
          setFlip(card, !card.classList.contains('is-flipped'));
          return;
        }
        if (!deck.classList.contains('is-flat')) {
          // 扇形状态下点牌：先平铺，再翻开这张牌
          setFlat(true);
          clearTimeout(flipTimer);
          flipTimer = setTimeout(function () { setFlip(card, true); }, 300);
        } else {
          setFlip(card, !card.classList.contains('is-flipped'));
        }
      }

      cards.forEach(function (card) {
        var flipBtn = card.querySelector('.deck-flip');
        if (flipBtn) {
          flipBtn.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();
            requestFlip(card);
          });
        }
        // 整张牌也可点按翻转；正面的「查看」链接保持正常跳转
        card.addEventListener('click', function (e) {
          if (e.target.closest && (e.target.closest('a') || e.target.closest('.deck-flip'))) return;
          requestFlip(card);
        });
      });

      layoutDeck();

      var rz = null;
      window.addEventListener('resize', function () {
        clearTimeout(rz);
        rz = setTimeout(layoutDeck, 120);
      });

      function deal() {
        // 先让叠牌状态出现一瞬，再逐张滑出，像发牌
        setTimeout(function () { deck.classList.add('is-dealt'); }, 360);
      }

      if (!('IntersectionObserver' in window)) { deal(); return; }
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { deal(); io.disconnect(); }
        });
      }, { threshold: 0.18 });
      io.observe(deck);
    });
  }

  /* ---------- 折叠面板 ---------- */
  function initAccordion() {
    document.querySelectorAll('[data-accordion]').forEach(function (root) {
      var single = root.getAttribute('data-accordion') === 'single';
      var items = root.querySelectorAll('.acc-item');

      items.forEach(function (item) {
        var btn = item.querySelector('.acc-trigger');
        var panel = item.querySelector('.acc-panel');
        if (!btn || !panel) return;

        btn.addEventListener('click', function () {
          var isOpen = item.classList.contains('is-open');

          if (single) {
            items.forEach(function (other) {
              other.classList.remove('is-open');
              var ob = other.querySelector('.acc-trigger');
              var op = other.querySelector('.acc-panel');
              if (ob) ob.setAttribute('aria-expanded', 'false');
              if (op) op.style.maxHeight = null;
            });
          }

          if (isOpen) {
            item.classList.remove('is-open');
            btn.setAttribute('aria-expanded', 'false');
            panel.style.maxHeight = null;
          } else {
            item.classList.add('is-open');
            btn.setAttribute('aria-expanded', 'true');
            panel.style.maxHeight = panel.scrollHeight + 'px';
          }
        });
      });
    });
  }

  /* ---------- 页签 ---------- */
  function initTabs() {
    document.querySelectorAll('[data-tabs]').forEach(function (root) {
      var btns = root.querySelectorAll('.tab-btn');
      var panels = root.querySelectorAll('.tab-panel');

      btns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          var target = btn.getAttribute('data-tab');
          btns.forEach(function (b) {
            var on = b === btn;
            b.classList.toggle('is-active', on);
            b.setAttribute('aria-selected', on ? 'true' : 'false');
          });
          panels.forEach(function (p) {
            p.classList.toggle('is-active', p.id === target);
          });
        });
      });
    });
  }

  /* ---------- 数字滚动 ---------- */
  function initCountUp() {
    var els = document.querySelectorAll('[data-countup]');
    if (!els.length) return;

    function run(el) {
      var target = parseFloat(el.getAttribute('data-countup'));
      var decimals = parseInt(el.getAttribute('data-decimals'), 10) || 0;
      var dur = 1400;
      var start = null;

      function step(ts) {
        if (!start) start = ts;
        var p = Math.min((ts - start) / dur, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = (target * eased).toFixed(decimals);
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = target.toFixed(decimals);
      }
      requestAnimationFrame(step);
    }

    if (!('IntersectionObserver' in window)) {
      els.forEach(run);
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          run(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });

    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- 图表动画（条形 / 环形 / 横向条） ---------- */
  function initCharts() {
    var boxes = document.querySelectorAll('.chart-box');
    if (!boxes.length) return;

    function activate(box) {
      box.querySelectorAll('.bar-fill').forEach(function (bar) {
        bar.style.height = bar.getAttribute('data-h') + '%';
      });
      box.querySelectorAll('.hbar-fill').forEach(function (bar) {
        bar.style.width = bar.getAttribute('data-w') + '%';
      });
      box.querySelectorAll('.donut').forEach(function (d) {
        d.style.setProperty('--pct', d.getAttribute('data-pct'));
      });
    }

    // 初始置零
    boxes.forEach(function (box) {
      box.querySelectorAll('.bar-fill').forEach(function (b) { b.style.height = '0'; });
      box.querySelectorAll('.hbar-fill').forEach(function (b) { b.style.width = '0'; });
      box.querySelectorAll('.donut').forEach(function (d) { d.style.setProperty('--pct', '0'); });
    });

    if (!('IntersectionObserver' in window)) {
      boxes.forEach(activate);
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          activate(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.25 });

    boxes.forEach(function (b) { io.observe(b); });
  }

  /* ---------- 表单校验 ---------- */
  var rules = {
    required: function (v) { return v.trim() !== '' ? '' : '这一项不能为空'; },
    name: function (v) {
      if (!v.trim()) return '请填写姓名';
      return /^[\u4e00-\u9fa5a-zA-Z·]{2,20}$/.test(v.trim()) ? '' : '姓名请填 2–20 个汉字或字母';
    },
    tel: function (v) {
      if (!v.trim()) return '请填写手机号';
      return /^1[3-9]\d{9}$/.test(v.trim()) ? '' : '手机号格式不正确（11 位数字）';
    },
    email: function (v) {
      if (!v.trim()) return '';
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : '邮箱格式不正确';
    },
    minlen: function (v, n) {
      return v.trim().length >= n ? '' : '至少填写 ' + n + ' 个字';
    }
  };

  function setFieldError(field, msg) {
    var wrap = field.closest('.field');
    if (!wrap) return;
    var err = wrap.querySelector('.err-msg');
    if (err) err.textContent = msg;
    wrap.classList.toggle('is-error', !!msg);
    field.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }

  function validateField(field) {
    var type = field.getAttribute('data-rule');
    if (!type) return true;

    var parts = type.split(':');
    var rule = parts[0];
    var arg = parts[1];
    var val = field.value || '';
    var msg = '';

    if (rules[rule]) msg = rules[rule](val, arg);
    else if (field.hasAttribute('required') && !val.trim()) msg = '这一项不能为空';

    // 单选 / 多选组
    if (field.type === 'radio' || field.type === 'checkbox') {
      var name = field.name;
      var group = document.querySelectorAll('[name="' + name + '"]:checked');
      if (field.hasAttribute('required') && group.length === 0) msg = '请至少选择一项';
      else msg = '';
      var gwrap = field.closest('.field');
      if (gwrap) {
        var gerr = gwrap.querySelector('.err-msg');
        if (gerr) gerr.textContent = msg;
        gwrap.classList.toggle('is-error', !!msg);
      }
      return !msg;
    }

    setFieldError(field, msg);
    return !msg;
  }

  function initForms() {
    document.querySelectorAll('[data-validate]').forEach(function (form) {
      var fields = form.querySelectorAll('[data-rule], [required]');
      var result = form.querySelector('.form-result');

      fields.forEach(function (f) {
        f.addEventListener('blur', function () { validateField(f); });
        f.addEventListener('input', function () {
          var wrap = f.closest('.field');
          if (wrap && wrap.classList.contains('is-error')) validateField(f);
        });
        f.addEventListener('change', function () { validateField(f); });
      });

      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var ok = true;
        var firstBad = null;

        // 按字段组去重校验（单选多选只校验一次）
        var seen = {};
        fields.forEach(function (f) {
          var key = (f.type === 'radio' || f.type === 'checkbox') ? f.name : f.name || f.id;
          if (seen[key]) return;
          seen[key] = true;
          if (!validateField(f)) {
            ok = false;
            if (!firstBad) firstBad = f;
          }
        });

        if (!ok) {
          if (result) {
            result.className = 'form-result is-err';
            result.textContent = '还有必填项没填完，请检查标红的字段。';
          }
          if (firstBad) firstBad.focus();
          return;
        }

        // 收集数据
        var data = new FormData(form);
        var summary = [];
        data.forEach(function (v, k) {
          if (v && String(v).trim()) summary.push(v);
        });

        var tip = form.getAttribute('data-success') || '提交成功，我们会在 3 个工作日内与你联系。';
        if (result) {
          result.className = 'form-result is-ok';
          result.textContent = tip;
        }
        toast(tip);
        form.reset();
        fields.forEach(function (f) {
          var wrap = f.closest('.field');
          if (wrap) wrap.classList.remove('is-error');
        });
        if (typeof window.__onFormOk === 'function') window.__onFormOk(data, summary);
      });

      form.addEventListener('reset', function () {
        fields.forEach(function (f) {
          var wrap = f.closest('.field');
          if (wrap) {
            wrap.classList.remove('is-error');
            var err = wrap.querySelector('.err-msg');
            if (err) err.textContent = '';
          }
        });
        if (result) result.className = 'form-result';
      });
    });
  }

  /* ---------- 音频 / 视频：互斥播放 ---------- */
  function initMedia() {
    var all = document.querySelectorAll('audio, video');
    all.forEach(function (m) {
      m.addEventListener('play', function () {
        all.forEach(function (o) {
          if (o !== m && !o.paused) o.pause();
        });
      });
    });
  }

  /* ---------- 启动 ---------- */
  function boot() {
    initNav();
    initBackTop();
    initScrollProgress();
    initPointerGlow();
    initReveal();
    initCarousel();
    initDeck();
    initAccordion();
    initTabs();
    initCountUp();
    initCharts();
    initForms();
    initMedia();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
