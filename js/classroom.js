/* =========================================================
   红色课堂 · 章节切换与学习进度
   功能：章节切换 / 视频联动 / 学习进度记录 / 笔记保存
   ========================================================= */
(function () {
  'use strict';

  var LESSONS = {
    1: {
      title: '第一课　延安岁月：十三年的坚守',
      meta: '1935—1948 · 视频 1 段 · 配套图文',
      video: 'media/video/yanan-1942.webm',
      poster: 'images/yanan-pagoda.jpg',
      body: [
        '1935 年 10 月，中央红军到达陕北。1937 年 1 月，中共中央机关进驻延安。此后十三年，延安成为中共中央所在地。',
        '这十三年里，党在这里领导了抗日战争和解放战争，召开了七大和七届二中全会前的多次重要会议，创办了抗日军政大学、鲁迅艺术学院等教育机构。',
        '延安的条件很艰苦。住的是窑洞，用的是煤油灯，吃的是小米饭。但也就是在这里，党形成了实事求是的思想路线，积累了执政的经验。',
        '今天延安保留着大量革命旧址：宝塔山、枣园、杨家岭、延安革命纪念馆。这些地方不只是历史遗迹，也是理解那段岁月的入口。'
      ],
      points: [
        '延安时期：从 1935 年 10 月到 1948 年 3 月，共约十三年',
        '重要会议：党的七大（1945 年）、七届二中全会（1949 年在西柏坡）',
        '教育机构：抗日军政大学、鲁迅艺术学院、延安大学等',
        '代表旧址：宝塔山、枣园、杨家岭、王家坪'
      ]
    },
    2: {
      title: '第二课　长征：二万五千里的选择',
      meta: '1934—1936 · 视频 1 段 · 配套图文',
      video: 'media/video/martyrs-seal.webm',
      poster: 'images/long-march-start.jpg',
      body: [
        '1934 年 10 月，由于第五次反围剿失利，中央红军主力从江西于都出发，开始长征。出发时约八万六千人，抵达陕北时只剩数千人。',
        '长征途中，中央红军翻越了二十余座大山，渡过三十余条河流，行程二万五千里。途中经历了湘江战役、遵义会议、泸定桥、翻雪山、过草地等关键节点。',
        '1935 年 1 月召开的遵义会议，是党的历史上一个生死攸关的转折点。会议确立了毛泽东在中央的领导地位，在危急关头挽救了党、挽救了红军、挽救了中国革命。',
        '1936 年 10 月，红一、二、四方面军在甘肃会宁和宁夏将台堡会师，长征胜利结束。长征是一次被迫的战略转移，也是一次理想信念的检验。'
      ],
      points: [
        '出发时间：1934 年 10 月，地点江西于都',
        '行程：约二万五千里，跨越十一省',
        '关键节点：湘江战役、遵义会议、泸定桥、六盘山',
        '胜利会师：1936 年 10 月，甘肃会宁与宁夏将台堡'
      ]
    },
    3: {
      title: '第三课　抗美援朝：保家卫国的抉择',
      meta: '1950—1953 · 视频 1 段 · 配套图文',
      video: 'media/video/changjinhun-interview.webm',
      poster: 'images/tiananmen-square.jpg',
      body: [
        '1950 年 6 月，朝鲜内战爆发，美国随即武装干涉，并派第七舰队进入台湾海峡。10 月，美军越过三八线，战火烧到中朝边境。',
        '1950 年 10 月 19 日，中国人民志愿军跨过鸭绿江，开赴朝鲜战场。彭德怀任志愿军司令员兼政治委员。',
        '抗美援朝战争持续了三年。志愿军先后进行了五次战役，打退了敌人的多次进攻。1953 年 7 月，双方在板门店签订停战协定。',
        '这场战争打出了新中国的国威，也付出了巨大牺牲。志愿军烈士遗骸至今仍在陆续回国。记住他们，是这堂课最重要的内容。'
      ],
      points: [
        '出兵时间：1950 年 10 月 19 日，跨过鸭绿江',
        '战役规模：先后进行五次战役',
        '停战时间：1953 年 7 月，板门店停战协定',
        '烈士遗骸：2014 年起分批迎回安葬'
      ]
    }
  };

  /* ---------- 渲染章节 ---------- */
  function renderLesson(id) {
    var data = LESSONS[id];
    if (!data) return;

    var titleEl = document.getElementById('lessonTitle');
    var metaEl = document.getElementById('lessonMeta');
    var bodyEl = document.getElementById('lessonBody');
    var pointsEl = document.getElementById('lessonPoints');
    var videoEl = document.getElementById('lessonVideo');
    var sourceEl = document.getElementById('lessonSource');
    var noEl = document.getElementById('lessonNo');

    if (titleEl) titleEl.textContent = data.title;
    if (metaEl) metaEl.textContent = data.meta;
    if (noEl) noEl.textContent = '0' + id;

    if (bodyEl) {
      bodyEl.innerHTML = data.body.map(function (p) { return '<p>' + p + '</p>'; }).join('');
    }

    if (pointsEl) {
      pointsEl.innerHTML = data.points.map(function (p) { return '<li>' + p + '</li>'; }).join('');
    }

    if (videoEl) {
      if (videoEl.getAttribute('data-src') !== data.video) {
        videoEl.setAttribute('data-src', data.video);
        videoEl.setAttribute('poster', data.poster);
        videoEl.src = data.video;
        videoEl.load();
      }
    }

    if (sourceEl) {
      sourceEl.textContent = '本课影像素材来自维基共享资源，详见「素材来源」。';
    }

    // 标记已学
    try {
      var done = JSON.parse(localStorage.getItem('rc_learned') || '[]');
      if (done.indexOf(String(id)) === -1) done.push(String(id));
      localStorage.setItem('rc_learned', JSON.stringify(done));
    } catch (e) { /* 忽略 */ }

    updateProgress();
  }

  /* ---------- 学习进度 ---------- */
  function updateProgress() {
    var bar = document.getElementById('progressFill');
    var text = document.getElementById('progressText');
    if (!bar || !text) return;

    var done = [];
    try { done = JSON.parse(localStorage.getItem('rc_learned') || '[]'); } catch (e) { done = []; }

    var total = Object.keys(LESSONS).length;
    var pct = Math.round((done.length / total) * 100);

    bar.style.width = pct + '%';
    text.textContent = '已学 ' + done.length + ' / ' + total + ' 课';

    document.querySelectorAll('.chapter-btn').forEach(function (btn) {
      var id = btn.getAttribute('data-lesson');
      if (done.indexOf(id) > -1) btn.classList.add('is-done');
    });
  }

  /* ---------- 初始化 ---------- */
  function init() {
    var btns = document.querySelectorAll('.chapter-btn');
    if (!btns.length) return;

    btns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-lesson');
        btns.forEach(function (b) { b.classList.toggle('is-active', b === btn); });
        renderLesson(id);
        var panel = document.getElementById('lessonPanel');
        if (panel) panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    var first = document.querySelector('.chapter-btn.is-active');
    renderLesson(first ? first.getAttribute('data-lesson') : '1');

    // 笔记保存
    var noteForm = document.getElementById('noteForm');
    if (noteForm) {
      var input = noteForm.querySelector('textarea');
      try {
        var saved = localStorage.getItem('rc_note');
        if (saved && input) input.value = saved;
      } catch (e) { /* 忽略 */ }

      noteForm.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!input) return;
        try { localStorage.setItem('rc_note', input.value); } catch (err) { /* 忽略 */ }
        if (window.showToast) window.showToast('笔记已保存到本机浏览器');
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
