(function () {
  // 1. Regression Lab Tab 切换
  var tabButtons = document.querySelectorAll('.tab-btn[role="tab"]');
  var tabPanels = document.querySelectorAll('.tab-panel[role="tabpanel"]');

  tabButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var targetId = btn.getAttribute('aria-controls');
      tabButtons.forEach(function (b) {
        b.setAttribute('aria-selected', b === btn ? 'true' : 'false');
      });
      tabPanels.forEach(function (panel) {
        if (panel.id === targetId) {
          panel.removeAttribute('hidden');
        } else {
          panel.setAttribute('hidden', '');
        }
      });
    });
  });

  // 2. Benchmark 对比数据（全部来自本机 eval/explore.ts 实测记录）
  var BENCH_DATA = {
    std: {
      bars: [
        {
          label: 'Token 总消耗（全站 6 页面覆盖）',
          delta: '成本 ↓ 60%',
          beforeLabel: '634K',
          afterLabel: '251K',
          beforePct: 100,
          afterPct: 40,
          ok: true
        },
        {
          label: '总执行耗时（从探索开始到报告生成）',
          delta: '提速 39%',
          beforeLabel: '15.1 分钟',
          afterLabel: '9.2 分钟',
          beforePct: 100,
          afterPct: 61,
          ok: true
        },
        {
          label: '健康系统误报数（falseAlarms）',
          delta: '持续 0 误报',
          beforeLabel: '0 条',
          afterLabel: '0 条',
          beforePct: 4,
          afterPct: 4,
          ok: true
        },
        {
          label: '页头/跨页遗漏功能补全（排序 · 角标 · 返回详情）',
          delta: '覆盖补全',
          beforeLabel: '部分漏测',
          afterLabel: '6 / 6 全通',
          beforePct: 66,
          afterPct: 100,
          ok: true
        }
      ],
      notesTitle: 'standard_user（健康对照基准）关键收益说明',
      notes: [
        '重构前全站 44 个细碎场景烧掉 634K Token、跑满 15 分钟上限，且由于快照只抓 <main> 区域，完全漏测了商品排序下拉框与详情页「Back to products」入口，末尾还出现 1 次空 target.value 触发的未捕获 Zod 报错。',
        '重构后通过 Plan-then-Execute 优先串通「列表排序 → 详情查看 → 三件加购与角标核对 → 购物车移除 → 结账校验与完整下单」，Token 降到 251K、9.2 分钟正常完结，且保持 0 误报、0 阻塞、0 运行异常。'
      ]
    },
    prob: {
      bars: [
        {
          label: '总执行耗时（提前全覆盖完结 vs 触达 15 分钟上限）',
          delta: '耗时 ↓ 34%',
          beforeLabel: '15.2 分钟',
          afterLabel: '10.0 分钟',
          beforePct: 100,
          afterPct: 66,
          ok: true
        },
        {
          label: 'Token 消耗（涵盖复核与扩探）',
          delta: 'Token ↓ 16%',
          beforeLabel: '288K',
          afterLabel: '242K',
          beforePct: 100,
          afterPct: 84,
          ok: true
        },
        {
          label: '因单页耗时失衡被跳过的页面数（skipped）',
          delta: '跳页清零',
          beforeLabel: '3 页 skipped',
          afterLabel: '0 页 skipped',
          beforePct: 60,
          afterPct: 4,
          ok: true
        },
        {
          label: '真缺陷检出数（全部核实无误报）',
          delta: '核心缺陷全覆盖',
          beforeLabel: '2 条 defect',
          afterLabel: '8 条 defect',
          beforePct: 25,
          afterPct: 100,
          ok: true
        }
      ],
      notesTitle: 'problem_user 实测检出的 8 条真实缺陷摘要（0 误报）',
      notes: [
        '详情页映射错位与不存在错误：点击 Backpack 跳转 id=5 显示 Fleece Jacket；点击 Onesie 跳转 id=3 显示 T-Shirt (Red)；点击 Fleece Jacket 跳转 id=6 显示「ITEM NOT FOUND」。',
        '异常扩探秒级定界同类加购失效：首点失效后自动扫全 6 个商品卡片，精准报出 Onesie 可加购而 Bolt T-Shirt、Fleece Jacket、T-Shirt (Red) 点击无效。',
        '排序失效与结账表单丢值：切换 Price (low to high) 选项未生效且价格未重排；Last Name 填入后被清空无法留存。',
        '幽灵加购矛盾与全图重复：ITEM NOT FOUND 页面点击加购使角标升至 4 件但购物车清单只有 3 件；6 张商品主图复用同一张图（observation 标出）。'
      ]
    }
  };

  var barsEl = document.getElementById('bench-bars');
  var notesEl = document.getElementById('bench-notes');
  var btnStd = document.getElementById('bench-std');
  var btnProb = document.getElementById('bench-prob');

  function clearChildren(node) {
    while (node.firstChild) {
      node.removeChild(node.firstChild);
    }
  }

  function makeEl(tag, className, text) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function renderBench(key) {
    var d = BENCH_DATA[key];
    btnStd.setAttribute('aria-pressed', key === 'std' ? 'true' : 'false');
    btnProb.setAttribute('aria-pressed', key === 'prob' ? 'true' : 'false');

    clearChildren(barsEl);
    d.bars.forEach(function (item) {
      var row = makeEl('div', 'bar-row');
      var head = makeEl('div', 'bar-row-head');
      head.appendChild(makeEl('span', 'bar-label', item.label));
      head.appendChild(makeEl('span', 'bar-delta', item.delta));

      var pair = makeEl('div', 'bar-track-pair');

      var lineBefore = makeEl('div', 'bar-line');
      lineBefore.appendChild(makeEl('span', 'bar-tag', '重构前'));
      var trackBefore = makeEl('div', 'track');
      var fillBefore = makeEl('div', 'fill-before');
      fillBefore.style.width = item.beforePct + '%';
      trackBefore.appendChild(fillBefore);
      lineBefore.appendChild(trackBefore);
      lineBefore.appendChild(makeEl('span', 'bar-num', item.beforeLabel));

      var lineAfter = makeEl('div', 'bar-line');
      lineAfter.appendChild(makeEl('span', 'bar-tag', '重构后'));
      var trackAfter = makeEl('div', 'track');
      var fillAfter = makeEl('div', item.ok ? 'fill-after fill-ok' : 'fill-after');
      fillAfter.style.width = item.afterPct + '%';
      trackAfter.appendChild(fillAfter);
      lineAfter.appendChild(trackAfter);
      lineAfter.appendChild(makeEl('span', 'bar-num', item.afterLabel));

      pair.appendChild(lineBefore);
      pair.appendChild(lineAfter);
      row.appendChild(head);
      row.appendChild(pair);
      barsEl.appendChild(row);
    });

    clearChildren(notesEl);
    notesEl.appendChild(makeEl('h4', '', d.notesTitle));
    var ul = makeEl('ul', '');
    d.notes.forEach(function (txt) {
      ul.appendChild(makeEl('li', '', txt));
    });
    notesEl.appendChild(ul);
  }

  btnStd.addEventListener('click', function () { renderBench('std'); });
  btnProb.addEventListener('click', function () { renderBench('prob'); });
  renderBench('std');

  // 3. 技术复盘原生 <dialog> 阅读器
  var ESSAYS = {
    explore: {
      title: '为什么纯 LLM 单步探索不可落地？从 63 万 Token 到 25 万、0 误报的重构复盘',
      sections: [
        {
          heading: '问题现象：模型越换越贵，探索却依然“慢、瞎、漏、转圈”',
          paragraphs: [
            '早期版本的自主探索采用典型的“无状态单步大 Prompt 循环”：每执行 1~2 个动作，就把数十条规则、历史场景、30 个机械拆分的测试点和 14KB 页面无障碍树重新发给模型，让模型临时决定下一步。',
            '在只有 6 个页面的标准测试站点上实测，这种架构会消耗约 63 万 Token、跑满 15 分钟上限，并且因为首屏卡片太多把时间预算耗尽，导致后半程结账页面被直接跳过。'
          ]
        },
        {
          heading: '根因定位：80% 是工程与信息感知问题，不是模型不够聪明',
          paragraphs: [
            '通过逐条检查探索日志，发现 4 个决定性的架构问题：',
            '1. 视野盲区：原快照与入口采集优先截取 <main> 节点，而业务系统普遍将排序下拉、返回按钮、购物车角标放在页头副工具栏中，导致 AI 根本看不见这些入口；',
            '2. 缺少状态 Diff：只把文本树扔给模型，模型极难肉眼察觉“点了按钮但状态毫无变化”或“填写 A 输入框却改写了 B 输入框”；',
            '3. 状态污染与会话丢失：按单页打散并在每个场景开头重新打开页面，打断了端到端链路；退回登录页时模型还会照着示例文案自行换号；',
            '4. 把确定性校验全丢给模型碰运气：是否排序生效、点击列表项是否进入对应详情页，完全可以通过零 Token 代码高精度判定。'
          ]
        },
        {
          heading: '重构方案：P0 止血 + P1 调度升级',
          paragraphs: [
            '重构分两步落地：首先在 P0 层将快照改为单次整页采集后折叠 global nav/footer/sidebar，补全页头工具栏与全页一致的 [ref=eN]；为每个操作增加前后状态快照对比（diffPageState）与 0-token 通用缺陷探针；加上独立登录页识别与单页时长切片。',
            '在 P1 层将逐轮问询升级为 Plan-then-Execute，进页后优先规划跨页 E2E 主链路并用 durableTarget 预锚定；一旦发现某个列表项操作无响应，自动触发同类按钮全量快扫，以 1 秒耗时替代多轮模型试错。最终实现了健康基准 0 误报、Token 降 60%、耗时降 39% 的稳定落地表现。'
          ]
        }
      ]
    },
    deepeval: {
      title: '基于 DeepEval 的六站契约流水线：让大模型场景评测不再一场景一脚本',
      sections: [
        {
          heading: '背景痛点：行业场景评测难以沉淀复用',
          paragraphs: [
            '在测试大模型应用平台（对话、公文写作、合同审查、知识库问答）时，最头疼的问题不是缺少工具，而是每个业务场景都要写一套独立的评测脚本，数据格式不统一、评分无法横向对比、跑完出几页日志后不知道该怎么改 Prompt。'
          ]
        },
        {
          heading: '核心设计：六站解耦 + 契约化场景包',
          paragraphs: [
            '在《场景深度测试·整体框架设计规范 v0.1》中，我将整条评测链路拆成 6 个职责单一的站点：数据生成 → 场景执行 → 指标打分 → 单项报告生成 → 报告组装 → 提示词建议。',
            '各站之间不直接耦合具体业务代码，只约定标准 JSON / DeepEval 数据契约（Golden 与 LLMTestCase）。任何新增行业场景只需要实现自己的场景包配置（数据集生成器 + 目标接口适配器 + Metric 组合），即可直接接入整条流水线产出报告与优化建议。'
          ]
        },
        {
          heading: '工程价值：从“手工抽查”转向“回归可对比”',
          paragraphs: [
            '统一引入 DeepEval Metric 后，每次模型切换、知识库切片参数调整或系统提示词改版，都能在同一组 Golden 测试集上跑出忠实度（Faithfulness）、相关性（Relevancy）与格式遵循率变化，并将 Badcase 自动聚合成具体的提示词修正建议反馈给研发。'
          ]
        }
      ]
    },
    perf: {
      title: '不止于 QPS：大模型 SSE 流式并发测试中的“伪 200”与回答质量退化',
      sections: [
        {
          heading: '为什么传统 HTTP 压测在 AI 应用上会失真？',
          paragraphs: [
            '常规业务接口只要 HTTP 状态码为 200 且响应时间达标基本就算通过，但大模型应用普遍采用 Server-Sent Events（SSE）流式返回：网关先返回 HTTP 200 建立长连接，真正的模型推理异常、显存压力导致的限流截断、长尾卡顿往往发生在流式传输中途。'
          ]
        },
        {
          heading: '智算中心与大模型平台的联合评估策略',
          paragraphs: [
            '在高校智算中心项目与 AI 应用测试中，我设计了“梯度并发 × 回答质量”联合评估方案：按阶梯逐步拉高并发数，除统计连接成功率、TTFT（首 Token 时间）和总超时率外，额外校验每个 SSE 流的终止事件完整性、最小有效内容长度及关键格式是否退化。',
            '这一方法能把高并发下“状态码是 200、但回答中途断流或退化成乱码”的伪成功问题直接抓出来，为模型服务资源配额、队列超时与并发限流参数调优提供可靠依据。'
          ]
        }
      ]
    }
  };

  var dialog = document.getElementById('essay-dialog');
  var essayTitle = document.getElementById('essay-title');
  var essayBody = document.getElementById('essay-body');
  var closeBtn = document.getElementById('dialog-close');

  document.querySelectorAll('.open-essay').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var id = btn.getAttribute('data-essay');
      var essay = ESSAYS[id];
      if (!essay) return;
      essayTitle.textContent = essay.title;
      clearChildren(essayBody);
      essay.sections.forEach(function (sec) {
        essayBody.appendChild(makeEl('h4', '', sec.heading));
        sec.paragraphs.forEach(function (p) {
          essayBody.appendChild(makeEl('p', '', p));
        });
      });
      if (typeof dialog.showModal === 'function') {
        dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
      }
    });
  });

  function closeDialog() {
    if (typeof dialog.close === 'function') {
      dialog.close();
    } else {
      dialog.removeAttribute('open');
    }
  }

  closeBtn.addEventListener('click', closeDialog);
  dialog.addEventListener('click', function (e) {
    if (e.target === dialog) closeDialog();
  });

  // 4. 一键复制联系方式 + Toast 反馈
  var toast = document.getElementById('toast');
  var toastTimer = null;

  function showToast(msg) {
    toast.textContent = msg;
    toast.removeAttribute('hidden');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.setAttribute('hidden', '');
    }, 2400);
  }

  function copyText(text, label) {
    var copied = false;
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      copied = document.execCommand('copy');
      document.body.removeChild(ta);
    } catch (_e) {}

    if (copied) {
      showToast('已复制' + label + '：' + text);
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast('已复制' + label + '：' + text);
      }).catch(function () {
        showToast(label + '：' + text);
      });
    } else {
      showToast(label + '：' + text);
    }
  }

  document.getElementById('copy-email-hero').addEventListener('click', function () {
    copyText('songjiano522@163.com', '邮箱');
  });
  document.getElementById('copy-email-foot').addEventListener('click', function () {
    copyText('songjiano522@163.com', '邮箱');
  });
  document.getElementById('copy-phone-foot').addEventListener('click', function () {
    copyText('17311987054', '电话');
  });
})();
