/* =========================================================
   红色商城 · 商品数据与购物车逻辑
   功能：分类筛选 / 关键词检索 / 排序 / 收藏 / 加购 / 购物车结算
   ========================================================= */
(function () {
  'use strict';

  /* ---------- 商品数据 ---------- */
  var PRODUCTS = [
    {
      id: 'p01',
      name: '延安宝塔山黄铜书签套装',
      series: '地标建筑',
      price: 68,
      oldPrice: 88,
      img: 'images/product-bookmark.jpg',
      tag: '热销',
      sold: 1240,
      desc: '三枚一套，黄铜镂空造型取自宝塔山、五角星与飘带。附建筑实景对照卡。',
      spec: '材质：黄铜　尺寸：110×32mm　工艺：镂空拉丝'
    },
    {
      id: 'p02',
      name: '西柏坡窑洞窗格夜灯',
      series: '地标建筑',
      price: 168,
      oldPrice: 198,
      img: 'images/product-lamp.jpg',
      tag: '新品',
      sold: 620,
      desc: '灯罩取意七届二中全会会址的拱形窗，磨砂材质，暖光不刺眼。',
      spec: '材质：磨砂亚克力＋黄铜底座　尺寸：120×180mm　电源：USB'
    },
    {
      id: 'p03',
      name: '红色记忆硬壳笔记本',
      series: '红色故事',
      price: 58,
      oldPrice: 72,
      img: 'images/product-notebook.jpg',
      tag: '热销',
      sold: 1580,
      desc: '深红硬壳封面压印五角星与宝塔山，内页含长征路线图与时间轴。',
      spec: '规格：A5　页数：192 页　内页：100g 米黄纸'
    },
    {
      id: 'p04',
      name: '星火纪念徽章',
      series: '革命文物',
      price: 39,
      oldPrice: 49,
      img: 'images/product-badge.jpg',
      tag: '',
      sold: 2130,
      desc: '深红珐琅底，金色麦穗环绕五角星，边缘金属拉丝，背面别针扣。',
      spec: '材质：锌合金　直径：32mm　工艺：珐琅填色'
    },
    {
      id: 'p05',
      name: '中国红陶瓷茶具三件套',
      series: '非遗技艺',
      price: 238,
      oldPrice: 288,
      img: 'images/product-teaset.jpg',
      tag: '手工',
      sold: 380,
      desc: '一壶两杯，深红釉面配金边。手艺人手工拉坯，釉色每批略有差异。',
      spec: '材质：景德镇高白瓷　容量：壶 350ml　工艺：手工拉坯'
    },
    {
      id: 'p06',
      name: '红旗桌面摆件',
      series: '时代楷模',
      price: 128,
      oldPrice: 158,
      img: 'images/product-ornament.jpg',
      tag: '',
      sold: 540,
      desc: '黄铜底座配哑光红旗造型，线条简洁，适合办公桌与书架陈列。',
      spec: '材质：黄铜＋烤漆　尺寸：150×210mm　重量：约 420g'
    },
    {
      id: 'p07',
      name: '红色记忆真丝方巾',
      series: '非遗技艺',
      price: 188,
      oldPrice: 228,
      img: 'images/product-scarf.jpg',
      tag: '手工',
      sold: 260,
      desc: '桑蚕丝材质，印有五角星、飘带与宝塔山图案，可作围巾或装饰。',
      spec: '材质：100% 桑蚕丝　尺寸：900×900mm　工艺：数码印花'
    },
    {
      id: 'p08',
      name: '宝塔山帆布袋',
      series: '红色故事',
      price: 45,
      oldPrice: 58,
      img: 'images/product-totebag.jpg',
      tag: '热销',
      sold: 1890,
      desc: '米白帆布，印深红宝塔山剪影。容量大，可装 14 寸笔记本。',
      spec: '材质：12 安帆布　尺寸：380×420mm　工艺：丝网印花'
    }
  ];

  var SERIES = ['全部', '地标建筑', '革命文物', '红色故事', '非遗技艺', '时代楷模'];

  /* ---------- 状态 ---------- */
  var state = {
    series: '全部',
    keyword: '',
    sort: 'default',
    cart: [],
    wish: []
  };

  // 读取本地缓存
  try {
    var savedCart = localStorage.getItem('rc_cart');
    var savedWish = localStorage.getItem('rc_wish');
    if (savedCart) state.cart = JSON.parse(savedCart) || [];
    if (savedWish) state.wish = JSON.parse(savedWish) || [];
  } catch (e) {
    state.cart = [];
    state.wish = [];
  }

  function persist() {
    try {
      localStorage.setItem('rc_cart', JSON.stringify(state.cart));
      localStorage.setItem('rc_wish', JSON.stringify(state.wish));
    } catch (e) { /* 忽略写入失败 */ }
  }

  function findProduct(id) {
    for (var i = 0; i < PRODUCTS.length; i++) {
      if (PRODUCTS[i].id === id) return PRODUCTS[i];
    }
    return null;
  }

  function money(n) {
    return '¥' + n.toFixed(2).replace(/\.00$/, '');
  }

  /* ---------- 渲染商品列表 ---------- */
  function render() {
    var grid = document.getElementById('productGrid');
    var countEl = document.getElementById('filterCount');
    if (!grid) return;

    var kw = state.keyword.trim().toLowerCase();
    var list = PRODUCTS.filter(function (p) {
      var matchSeries = state.series === '全部' || p.series === state.series;
      var matchKw = !kw ||
        p.name.toLowerCase().indexOf(kw) > -1 ||
        p.desc.toLowerCase().indexOf(kw) > -1 ||
        p.series.toLowerCase().indexOf(kw) > -1;
      return matchSeries && matchKw;
    });

    if (state.sort === 'price-asc') list.sort(function (a, b) { return a.price - b.price; });
    else if (state.sort === 'price-desc') list.sort(function (a, b) { return b.price - a.price; });
    else if (state.sort === 'sold') list.sort(function (a, b) { return b.sold - a.sold; });

    if (countEl) {
      countEl.textContent = '共 ' + list.length + ' 件商品';
    }

    if (!list.length) {
      grid.innerHTML = '<div class="empty-tip">没有找到符合条件的商品，换个关键词或分类试试。</div>';
      return;
    }

    grid.innerHTML = list.map(function (p) {
      var wished = state.wish.indexOf(p.id) > -1;
      return (
        '<article class="card" data-id="' + p.id + '">' +
          '<div class="card-media ratio-1x1">' +
            (p.tag ? '<span class="card-badge' + (p.tag === '手工' ? ' gold' : '') + '">' + p.tag + '</span>' : '') +
            '<img src="' + p.img + '" alt="' + p.name + '" loading="lazy">' +
          '</div>' +
          '<div class="card-body">' +
            '<div class="meta-row" style="margin-bottom:6px"><span class="tag tag-ink">' + p.series + '</span>' +
            '<span class="num" style="margin-left:auto">已售 ' + p.sold + '</span></div>' +
            '<h3>' + p.name + '</h3>' +
            '<p>' + p.desc + '</p>' +
            '<p class="num" style="font-size:12px;color:var(--ink-300);margin-bottom:12px">' + p.spec + '</p>' +
            '<div class="card-foot">' +
              '<div class="product-price">' +
                '<span class="price-now"><small>¥</small>' + p.price + '</span>' +
                '<span class="price-old">¥' + p.oldPrice + '</span>' +
              '</div>' +
              '<div style="display:flex;gap:8px">' +
                '<button class="icon-btn js-wish' + (wished ? ' is-on' : '') + '" type="button" data-id="' + p.id + '" aria-label="收藏 ' + p.name + '" aria-pressed="' + (wished ? 'true' : 'false') + '">' +
                  '<svg viewBox="0 0 24 24" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7-4.6-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.4-7 10-7 10z"/></svg>' +
                '</button>' +
                '<button class="btn btn-primary btn-sm js-add" type="button" data-id="' + p.id + '">加入购物车</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</article>'
      );
    }).join('');
  }

  /* ---------- 购物车 ---------- */
  function cartCount() {
    return state.cart.reduce(function (n, it) { return n + it.qty; }, 0);
  }

  function cartTotal() {
    return state.cart.reduce(function (sum, it) {
      var p = findProduct(it.id);
      return sum + (p ? p.price * it.qty : 0);
    }, 0);
  }

  function updateCartUI() {
    var badge = document.getElementById('cartBadge');
    var body = document.getElementById('cartBody');
    var total = document.getElementById('cartTotal');
    var checkoutBtn = document.getElementById('cartCheckout');

    if (badge) {
      badge.textContent = cartCount();
      badge.style.display = cartCount() > 0 ? '' : 'none';
    }
    if (total) total.textContent = money(cartTotal());
    if (checkoutBtn) checkoutBtn.disabled = state.cart.length === 0;

    if (!body) return;

    if (!state.cart.length) {
      body.innerHTML = '<div class="empty-tip" style="margin-top:40px">购物车还是空的，挑几件吧。</div>';
      return;
    }

    body.innerHTML = state.cart.map(function (it) {
      var p = findProduct(it.id);
      if (!p) return '';
      return (
        '<div class="cart-item">' +
          '<img src="' + p.img + '" alt="' + p.name + '">' +
          '<div class="cart-info">' +
            '<h5>' + p.name + '</h5>' +
            '<div class="product-price" style="margin:4px 0 8px"><span class="price-now"><small>¥</small>' + p.price + '</span></div>' +
            '<div class="qty">' +
              '<button type="button" class="js-qty" data-id="' + p.id + '" data-delta="-1" aria-label="减少数量">−</button>' +
              '<span>' + it.qty + '</span>' +
              '<button type="button" class="js-qty" data-id="' + p.id + '" data-delta="1" aria-label="增加数量">+</button>' +
            '</div>' +
          '</div>' +
          '<button class="icon-btn js-del" type="button" data-id="' + p.id + '" aria-label="移除 ' + p.name + '">' +
            '<svg viewBox="0 0 24 24" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>' +
          '</button>' +
        '</div>'
      );
    }).join('');
  }

  function addToCart(id) {
    var p = findProduct(id);
    if (!p) return;
    var found = null;
    for (var i = 0; i < state.cart.length; i++) {
      if (state.cart[i].id === id) { found = state.cart[i]; break; }
    }
    if (found) found.qty += 1;
    else state.cart.push({ id: id, qty: 1 });

    persist();
    updateCartUI();
    if (window.showToast) window.showToast('已加入购物车：' + p.name);
  }

  function changeQty(id, delta) {
    for (var i = 0; i < state.cart.length; i++) {
      if (state.cart[i].id === id) {
        state.cart[i].qty += delta;
        if (state.cart[i].qty <= 0) state.cart.splice(i, 1);
        break;
      }
    }
    persist();
    updateCartUI();
  }

  function removeItem(id) {
    state.cart = state.cart.filter(function (it) { return it.id !== id; });
    persist();
    updateCartUI();
  }

  function toggleWish(id) {
    var i = state.wish.indexOf(id);
    if (i > -1) {
      state.wish.splice(i, 1);
      if (window.showToast) window.showToast('已取消收藏');
    } else {
      state.wish.push(id);
      if (window.showToast) window.showToast('已加入收藏');
    }
    persist();
    render();
  }

  /* ---------- 抽屉开关 ---------- */
  function openCart() {
    var d = document.getElementById('cartDrawer');
    var m = document.getElementById('drawerMask');
    if (d) d.classList.add('is-open');
    if (m) m.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeCart() {
    var d = document.getElementById('cartDrawer');
    var m = document.getElementById('drawerMask');
    if (d) d.classList.remove('is-open');
    if (m) m.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  /* ---------- 订单表单 ---------- */
  function initOrderForm() {
    var form = document.getElementById('orderForm');
    if (!form) return;

    // 提交成功后清空购物车
    window.__onFormOk = function () {
      state.cart = [];
      persist();
      updateCartUI();
      closeCart();
    };

    form.addEventListener('submit', function () {
      var summary = document.getElementById('orderSummary');
      if (summary) {
        var lines = state.cart.map(function (it) {
          var p = findProduct(it.id);
          return p ? p.name + ' × ' + it.qty : '';
        }).filter(Boolean);
        var hidden = form.querySelector('input[name="items"]');
        if (hidden) hidden.value = lines.join('；') || '（购物车为空）';
      }
    });
  }

  /* ---------- 初始化 ---------- */
  function init() {
    var grid = document.getElementById('productGrid');
    if (!grid) return;

    // 分类按钮
    var seriesWrap = document.getElementById('seriesTabs');
    if (seriesWrap) {
      seriesWrap.innerHTML = SERIES.map(function (s, i) {
        return '<button class="tab-btn' + (i === 0 ? ' is-active' : '') + '" type="button" data-series="' + s + '">' + s + '</button>';
      }).join('');

      seriesWrap.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-series]');
        if (!btn) return;
        state.series = btn.getAttribute('data-series');
        seriesWrap.querySelectorAll('.tab-btn').forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
        });
        render();
      });
    }

    // 关键词
    var kw = document.getElementById('searchInput');
    if (kw) {
      kw.addEventListener('input', function () {
        state.keyword = kw.value;
        render();
      });
    }

    // 排序
    var sort = document.getElementById('sortSelect');
    if (sort) {
      sort.addEventListener('change', function () {
        state.sort = sort.value;
        render();
      });
    }

    // 重置
    var reset = document.getElementById('filterReset');
    if (reset) {
      reset.addEventListener('click', function () {
        state.series = '全部';
        state.keyword = '';
        state.sort = 'default';
        if (kw) kw.value = '';
        if (sort) sort.value = 'default';
        if (seriesWrap) {
          seriesWrap.querySelectorAll('.tab-btn').forEach(function (b, i) {
            b.classList.toggle('is-active', i === 0);
          });
        }
        render();
      });
    }

    // 商品区事件委托
    grid.addEventListener('click', function (e) {
      var add = e.target.closest('.js-add');
      if (add) { addToCart(add.getAttribute('data-id')); return; }
      var wish = e.target.closest('.js-wish');
      if (wish) { toggleWish(wish.getAttribute('data-id')); }
    });

    // 购物车事件
    var cartBody = document.getElementById('cartBody');
    if (cartBody) {
      cartBody.addEventListener('click', function (e) {
        var q = e.target.closest('.js-qty');
        if (q) {
          changeQty(q.getAttribute('data-id'), parseInt(q.getAttribute('data-delta'), 10));
          return;
        }
        var del = e.target.closest('.js-del');
        if (del) removeItem(del.getAttribute('data-id'));
      });
    }

    // 抽屉开关
    ['cartTrigger', 'cartTrigger2'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('click', openCart);
    });
    ['cartClose', 'drawerMask'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('click', closeCart);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeCart();
    });

    // 结算按钮
    var checkout = document.getElementById('cartCheckout');
    if (checkout) {
      checkout.addEventListener('click', function () {
        if (!state.cart.length) return;
        closeCart();
        var formEl = document.getElementById('orderSection');
        if (formEl) formEl.scrollIntoView({ behavior: 'smooth' });
      });
    }

    initOrderForm();
    render();
    updateCartUI();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
