/* ============ Lotus CRM 2.0 — App JS (Part 1: Core + Dashboard + Leads) ============ */

// ─── Login ───
function handleLogin(e) {
  e.preventDefault();
  const btn = document.getElementById('loginBtn');
  btn.innerHTML = '<i class="ri-loader-4-line ri-spin"></i> 登录中...';
  btn.disabled = true;
  setTimeout(() => {
    document.getElementById('loginPage').style.display = 'none';
    document.getElementById('app').style.display = 'flex';
    showToast('登录成功，欢迎回来！', 'success');
    renderPage('dashboard');
  }, 800);
  return false;
}
function togglePassword() {
  const inp = document.getElementById('loginPassword');
  const icon = document.getElementById('eyeIcon');
  if (inp.type === 'password') { inp.type = 'text'; icon.className = 'ri-eye-line'; }
  else { inp.type = 'password'; icon.className = 'ri-eye-off-line'; }
}

// ─── Sidebar Nav ───
function toggleSidebar() { document.getElementById('sidebar').classList.toggle('collapsed'); }
function toggleSubMenu(el) {
  el.classList.toggle('open');
  const sub = el.nextElementSibling;
  if (sub && sub.classList.contains('nav-submenu')) sub.classList.toggle('show');
}
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('sidebarNav').addEventListener('click', e => {
    const item = e.target.closest('.nav-item[data-page]');
    if (!item) return;
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    item.classList.add('active');
    // auto-expand parent sub-menu
    const submenu = item.closest('.nav-submenu');
    if (submenu) {
      submenu.classList.add('show');
      const parent = submenu.previousElementSibling;
      if (parent) parent.classList.add('open');
    }
    renderPage(item.dataset.page);
  });
  // auto-expand leads sub-menu on load
  const leadsSub = document.querySelector('.nav-submenu');
  if (leadsSub) { leadsSub.classList.add('show'); leadsSub.previousElementSibling.classList.add('open'); }
});

// ─── Page Router ───
const pageNames = { dashboard:'工作台', leads:'线索管理 / 线索池', leadRules:'线索管理 / 线索规则设置', customers:'客户管理 / 我的客户', customerPool:'客户管理 / 客户公海', contracts:'合同管理', commission:'分润结算', permissions:'权限管理', logs:'操作日志' };
function renderPage(page) {
  document.getElementById('breadcrumb').textContent = pageNames[page] || page;
  const c = document.getElementById('content');
  const renderers = { dashboard: renderDashboard, leads: renderLeads, leadRules: renderLeadRules, customers: renderCustomers, customerPool: renderCustomerPool, contracts: renderContracts, commission: renderCommission, permissions: renderPermissions, logs: renderLogs };
  if (renderers[page]) renderers[page](c); else c.innerHTML = '<div class="empty"><i class="ri-file-unknow-line"></i><p>页面开发中</p></div>';
}

// ─── Toast ───
function showToast(msg, type = 'info') {
  const t = document.createElement('div');
  t.className = 'toast ' + type;
  const icons = { success:'ri-check-line', error:'ri-close-line', warning:'ri-alert-line', info:'ri-information-line' };
  t.innerHTML = `<i class="${icons[type] || icons.info}"></i>${msg}`;
  document.getElementById('toastContainer').appendChild(t);
  setTimeout(() => { t.style.opacity = '0'; setTimeout(() => t.remove(), 300); }, 3000);
}

// ─── Modal ───
function showModal(title, bodyHTML, footerHTML) {
  let overlay = document.getElementById('globalModal');
  if (!overlay) { overlay = document.createElement('div'); overlay.id = 'globalModal'; overlay.className = 'modal-overlay'; document.body.appendChild(overlay); }
  overlay.style.display = 'flex';
  overlay.innerHTML = `<div class="modal"><div class="modal-header"><h3>${title}</h3><button class="modal-close" onclick="closeModal()"><i class="ri-close-line"></i></button></div><div class="modal-body">${bodyHTML}</div><div class="modal-footer">${footerHTML}</div></div>`;
  overlay.addEventListener('click', e => { if (e.target === overlay) closeModal(); });
}
function closeModal() { const m = document.getElementById('globalModal'); if (m) m.style.display = 'none'; }

// ─── Helpers ───
function rand(a, b) { return Math.floor(Math.random() * (b - a + 1)) + a; }
function fmtMoney(n) { return n >= 10000 ? (n / 10000).toFixed(1) + '万' : n.toLocaleString(); }

// ═══════════════════════════════════════
//  DASHBOARD
// ═══════════════════════════════════════
function renderDashboard(c) {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? '早上好' : hour < 18 ? '下午好' : '晚上好';
  const today = new Date().toLocaleDateString('zh-CN', { year:'numeric', month:'long', day:'numeric', weekday:'long' });
  const kpis = [
    { label:'本月新线索', value:'32', change:'+20%', up:true, icon:'ri-contacts-book-line', color:'#4F46E5' },
    { label:'跟进中线索', value:'18', change:'', up:true, icon:'ri-user-follow-line', color:'#3B82F6' },
    { label:'本月新客户', value:'8', change:'+50%', up:true, icon:'ri-group-line', color:'#10B981' },
    { label:'待审批合同', value:'3', change:'', up:true, icon:'ri-file-text-line', color:'#F59E0B' },
    { label:'本月提成', value:'¥8.5万', change:'+15%', up:true, icon:'ri-money-cny-circle-line', color:'#7C3AED' },
    { label:'成交金额', value:'¥128万', change:'+30%', up:true, icon:'ri-bar-chart-box-line', color:'#EC4899' }
  ];

  c.innerHTML = `
    <div style="margin-bottom:24px"><h2 style="font-size:20px">${greeting}，管理员 👋</h2><p style="color:var(--text-2);margin-top:4px">${today}</p></div>
    <div class="kpi-grid">${kpis.map(k => `
      <div class="card kpi-card">
        <div style="display:flex;justify-content:space-between;align-items:flex-start">
          <div><div class="card-title">${k.label}</div><div class="card-value">${k.value}</div>
          ${k.change ? `<div class="card-change ${k.up ? 'up' : 'down'}">${k.up ? '↑' : '↓'} ${k.change}</div>` : ''}</div>
          <div style="width:40px;height:40px;border-radius:10px;background:${k.color}15;display:flex;align-items:center;justify-content:center"><i class="${k.icon}" style="font-size:20px;color:${k.color}"></i></div>
        </div>
      </div>`).join('')}</div>
    <div class="section-grid">
      <div class="section-card">
        <div class="section-card-header"><h3>业绩趋势 (近6月)</h3><select style="height:30px;font-size:12px"><option>月度</option><option>季度</option></select></div>
        <div class="section-card-body">
          <div class="chart-placeholder">${['10月','11月','12月','1月','2月','3月'].map(m => {
            const h = rand(40, 180);
            return `<div class="chart-bar-group"><div class="chart-bar" style="height:${h}px"></div><span>${m}</span></div>`;
          }).join('')}</div>
        </div>
      </div>
      <div class="section-card">
        <div class="section-card-header"><h3>待办事项</h3><span style="font-size:12px;color:var(--text-3)">5 项待完成</span></div>
        <div class="section-card-body">
          <div class="todo-item" onclick="this.classList.toggle('done')"><div class="todo-check"></div><span>跟进线索「深圳跨境电商公司」</span><em class="todo-tag urgent">逾期</em></div>
          <div class="todo-item" onclick="this.classList.toggle('done')"><div class="todo-check"></div><span>审批合同 #C2026-015</span><em class="todo-tag today">今日</em></div>
          <div class="todo-item" onclick="this.classList.toggle('done')"><div class="todo-check"></div><span>拜访客户「XYZ Inc」</span><em class="todo-tag today">今日</em></div>
          <div class="todo-item" onclick="this.classList.toggle('done')"><div class="todo-check"></div><span>审核结算单 S2026-H1-003</span><em class="todo-tag normal">本周</em></div>
          <div class="todo-item done" onclick="this.classList.toggle('done')"><div class="todo-check"></div><span>提交周报</span><em class="todo-tag normal">已完成</em></div>
        </div>
      </div>
    </div>
    <div class="section-grid">
      <div class="section-card">
        <div class="section-card-header"><h3>最新线索</h3><a class="link" style="font-size:13px" onclick="document.querySelector('[data-page=leads]').click()">查看全部 →</a></div>
        <div class="section-card-body" style="padding:0">
          <table><thead><tr><th>公司名称</th><th>联系人</th><th>来源</th><th>时间</th></tr></thead><tbody>
            <tr><td>深圳跨境电商科技</td><td>张总</td><td><span class="tag tag-purple">渠道</span></td><td style="color:var(--text-3)">3小时前</td></tr>
            <tr><td>DEF International</td><td>王经理</td><td><span class="tag tag-blue">手动</span></td><td style="color:var(--text-3)">5小时前</td></tr>
            <tr><td>GHI Trading Ltd</td><td>李总</td><td><span class="tag tag-gray">导入</span></td><td style="color:var(--text-3)">昨天</td></tr>
            <tr><td>杭州云购供应链</td><td>赵总</td><td><span class="tag tag-purple">渠道</span></td><td style="color:var(--text-3)">昨天</td></tr>
          </tbody></table>
        </div>
      </div>
      <div class="section-card">
        <div class="section-card-header"><h3>近期动态</h3></div>
        <div class="section-card-body">
          <div class="activity-item"><div class="activity-dot green"></div><div><div>张三 跟进了线索「深圳跨境电商科技」</div><div class="activity-time">10 分钟前</div></div></div>
          <div class="activity-item"><div class="activity-dot blue"></div><div><div>李四 转化线索「GHI Trading」→ 客户</div><div class="activity-time">1 小时前</div></div></div>
          <div class="activity-item"><div class="activity-dot orange"></div><div><div>王五 提交合同 #C2026-018 待审批</div><div class="activity-time">2 小时前</div></div></div>
          <div class="activity-item"><div class="activity-dot purple"></div><div><div>系统 自动分配线索给张三 (轮询)</div><div class="activity-time">3 小时前</div></div></div>
          <div class="activity-item"><div class="activity-dot green"></div><div><div>李经理 审批通过合同 #C2026-015</div><div class="activity-time">5 小时前</div></div></div>
        </div>
      </div>
    </div>`;
}

// ═══════════════════════════════════════
//  LEADS
// ═══════════════════════════════════════
const leadsData = [
  { id:'L001', company:'深圳跨境电商科技', contact:'张总', phone:'138****5678', source:'渠道推荐', score:85, level:'A', status:'跟进中', owner:'张三', date:'2026-03-24' },
  { id:'L002', company:'DEF International', contact:'王经理', phone:'139****2345', source:'手动录入', score:72, level:'B', status:'新建', owner:'—', date:'2026-03-23' },
  { id:'L003', company:'GHI Trading Ltd', contact:'李总', phone:'136****7890', source:'批量导入', score:45, level:'C', status:'已分配', owner:'李四', date:'2026-03-22' },
  { id:'L004', company:'杭州云购供应链', contact:'赵总', phone:'137****3456', source:'渠道推荐', score:90, level:'A', status:'跟进中', owner:'王五', date:'2026-03-21' },
  { id:'L005', company:'广州万通贸易', contact:'周总', phone:'135****6789', source:'手动录入', score:65, level:'B', status:'跟进中', owner:'张三', date:'2026-03-20' },
  { id:'L006', company:'上海优品国际', contact:'吴总', phone:'133****1234', source:'渠道推荐', score:55, level:'C', status:'新建', owner:'—', date:'2026-03-19' },
  { id:'L007', company:'北京星辰科技', contact:'孙经理', phone:'131****5678', source:'批量导入', score:78, level:'B', status:'已转化', owner:'李四', date:'2026-03-15' },
  { id:'L008', company:'成都锐进商贸', contact:'陈总', phone:'132****9012', source:'手动录入', score:35, level:'D', status:'已关闭', owner:'王五', date:'2026-03-10' },
];

function renderLeads(c) {
  const statusTag = s => ({ '新建':'tag-blue','已分配':'tag-purple','跟进中':'tag-orange','已转化':'tag-green','已关闭':'tag-gray' }[s] || 'tag-gray');
  const scoreClass = l => ({ A:'score-a', B:'score-b', C:'score-c', D:'score-d' }[l] || '');
  c.innerHTML = `
    <div class="page-header"><h2>线索管理</h2><div class="page-header-actions">
      <button class="btn btn-secondary" onclick="showImportModal('线索')"><i class="ri-upload-2-line"></i> 批量导入</button>
      <button class="btn btn-primary" onclick="showLeadModal()"><i class="ri-add-line"></i> 新建线索</button>
    </div></div>
    <div class="section-card">
      <div style="padding:16px 20px;border-bottom:1px solid var(--border)">
        <div class="filter-bar">
          <div class="search-input"><i class="ri-search-line"></i><input placeholder="搜索公司名/联系人/电话"></div>
          <select><option>全部来源</option><option>手动录入</option><option>批量导入</option><option>渠道推荐</option></select>
          <select><option>全部状态</option><option>新建</option><option>已分配</option><option>跟进中</option><option>已转化</option><option>已关闭</option></select>
          <select><option>全部评分</option><option>A级</option><option>B级</option><option>C级</option><option>D级</option></select>
        </div>
      </div>
      <div class="table-wrap"><table><thead><tr><th>公司名称</th><th>联系人</th><th>电话</th><th>来源</th><th>评分</th><th>状态</th><th>负责人</th><th>创建日期</th><th>操作</th></tr></thead><tbody>
        ${leadsData.map(l => `<tr>
          <td style="font-weight:500">${l.company}</td><td>${l.contact}</td><td>${l.phone}</td>
          <td><span class="tag ${l.source==='渠道推荐'?'tag-purple':l.source==='手动录入'?'tag-blue':'tag-gray'}">${l.source}</span></td>
          <td><span class="score ${scoreClass(l.level)}">${l.level}-${l.score}</span></td>
          <td><span class="tag ${statusTag(l.status)}">${l.status}</span></td>
          <td>${l.owner}</td><td style="color:var(--text-3)">${l.date}</td>
          <td><button class="btn btn-sm btn-secondary" onclick="showLeadDetail('${l.id}')">详情</button> ${l.owner==='—'||l.status==='新建'?`<button class="btn btn-sm btn-primary" onclick="showAssignLeadModal('${l.id}')">分配</button>`:l.status==='跟进中'?`<button class="btn btn-sm btn-success" onclick="showConvertLeadModal('${l.id}')">转化</button>`:''}</td>
        </tr>`).join('')}
      </tbody></table></div>
      <div class="pagination"><span>共 ${leadsData.length} 条记录</span><div class="pagination-pages"><button class="active">1</button><button>2</button></div></div>
    </div>`;
}

function showLeadModal() {
  showModal('新建线索', `<div class="modal-form">
    <div class="form-group"><label>公司名称 <span class="req">*</span></label><input placeholder="请输入公司名称"></div>
    <div class="form-group"><label>联系人 <span class="req">*</span></label><input placeholder="请输入联系人姓名"></div>
    <div class="form-group"><label>联系电话 <span class="req">*</span></label><input placeholder="请输入联系电话"></div>
    <div class="form-group"><label>邮箱</label><input placeholder="请输入邮箱"></div>
    <div class="form-group"><label>线索来源 <span class="req">*</span></label><select><option>手动录入</option><option>渠道推荐</option></select></div>
    <div class="form-group"><label>需求描述</label><textarea placeholder="请描述客户需求..."></textarea></div>
  </div>`, `<button class="btn btn-secondary" onclick="closeModal()">取消</button><button class="btn btn-primary" onclick="closeModal();showToast('线索创建成功！','success')">保存</button>`);
}

// ─── Assign Lead ───
function showAssignLeadModal(id) {
  const l = leadsData.find(x => x.id === id);
  if (!l) return;
  showModal('手动分配线索', `<div class="modal-form">
    <div style="background:var(--primary-bg);border-radius:8px;padding:16px;margin-bottom:16px">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <div><strong style="font-size:14px">${l.company}</strong><span class="tag ${l.source==='渠道推荐'?'tag-purple':'tag-blue'}" style="margin-left:8px">${l.source}</span></div>
        <span class="score ${({A:'score-a',B:'score-b',C:'score-c',D:'score-d'})[l.level]||''}">${l.level}-${l.score}</span>
      </div>
      <p style="font-size:12px;color:var(--text-2);margin-top:6px">联系人：${l.contact}　|　电话：${l.phone}</p>
    </div>
    <div class="form-group"><label>分配给 <span class="req">*</span></label><select id="assignBd">
      <option value="">请选择BD</option>
      <option value="张三">张三 — 华东区（当前线索：15条）</option>
      <option value="李四">李四 — 华东区（当前线索：12条）</option>
      <option value="王五">王五 — 华南区（当前线索：8条）</option>
    </select></div>
    <div class="form-group"><label>优先级</label><select>
      <option>普通</option><option>紧急</option><option>高优先</option>
    </select></div>
    <div class="form-group"><label>分配备注</label><textarea placeholder="可填写分配原因或跟进建议..."></textarea></div>
  </div>`, `<button class="btn btn-secondary" onclick="closeModal()">取消</button><button class="btn btn-primary" onclick="closeModal();showToast('线索已分配给 '+document.getElementById('assignBd').value,'success');renderPage('leads')">确认分配</button>`);
}

// ═══════════════════════════════════════
//  LEAD RULES
// ═══════════════════════════════════════
function renderLeadRules(c) {
  c.innerHTML = `
    <div class="page-header"><h2>线索规则设置</h2></div>

    <!-- 1. 分配规则 -->
    <div class="section-card" style="margin-bottom:20px">
      <div class="section-card-header"><h3><i class="ri-route-line" style="color:var(--primary);margin-right:6px"></i>线索分配规则</h3></div>
      <div class="section-card-body">
        <div style="display:flex;gap:20px;margin-bottom:20px">
          <label style="display:flex;align-items:center;gap:8px;padding:16px 24px;border:2px solid var(--primary);border-radius:8px;background:var(--primary-bg);cursor:pointer;flex:1">
            <input type="radio" name="assignMode" value="auto" checked style="width:16px;height:16px;accent-color:var(--primary)">
            <div><strong style="font-size:14px">自动分配</strong><p style="font-size:12px;color:var(--text-2);margin-top:2px">系统按规则自动分配线索给BD</p></div>
          </label>
          <label style="display:flex;align-items:center;gap:8px;padding:16px 24px;border:2px solid var(--border);border-radius:8px;cursor:pointer;flex:1" onclick="this.style.borderColor='var(--primary)';this.style.background='var(--primary-bg)';this.previousElementSibling.style.borderColor='var(--border)';this.previousElementSibling.style.background='#fff'">
            <input type="radio" name="assignMode" value="manual" style="width:16px;height:16px;accent-color:var(--primary)">
            <div><strong style="font-size:14px">手动分配</strong><p style="font-size:12px;color:var(--text-2);margin-top:2px">主管手动分配线索给BD</p></div>
          </label>
        </div>

        <div style="background:var(--bg-page);border-radius:8px;padding:20px;margin-bottom:16px">
          <h4 style="font-size:14px;margin-bottom:16px"><i class="ri-settings-3-line" style="color:var(--primary);margin-right:4px"></i> 自动分配策略</h4>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
            <div class="form-group"><label style="font-size:13px;font-weight:500;color:var(--text-2);margin-bottom:4px;display:block">分配方式</label>
              <select style="width:100%;height:38px"><option selected>轮询分配（Round Robin）</option><option>按权重分配</option><option>按区域分配</option><option>按线索来源分配</option></select>
            </div>
            <div class="form-group"><label style="font-size:13px;font-weight:500;color:var(--text-2);margin-bottom:4px;display:block">分配范围</label>
              <select style="width:100%;height:38px"><option selected>全部BD</option><option>同区域BD</option><option>指定BD组</option></select>
            </div>
          </div>
          <div style="margin-top:12px">
            <label style="font-size:13px;font-weight:500;color:var(--text-2);margin-bottom:4px;display:block">排除条件</label>
            <div style="display:flex;gap:16px;margin-top:8px">
              <label style="display:flex;align-items:center;gap:6px;font-size:13px;cursor:pointer"><input type="checkbox" checked style="accent-color:var(--primary)"> 排除已离职BD</label>
              <label style="display:flex;align-items:center;gap:6px;font-size:13px;cursor:pointer"><input type="checkbox" checked style="accent-color:var(--primary)"> 排除休假BD</label>
              <label style="display:flex;align-items:center;gap:6px;font-size:13px;cursor:pointer"><input type="checkbox" style="accent-color:var(--primary)"> 排除线索饱和BD (≥50条)</label>
            </div>
          </div>
        </div>
        <div style="text-align:right"><button class="btn btn-primary" onclick="showToast('分配规则已保存','success')"><i class="ri-save-line"></i> 保存分配规则</button></div>
      </div>
    </div>

    <!-- 2. 超时回收规则 -->
    <div class="section-card" style="margin-bottom:20px">
      <div class="section-card-header"><h3><i class="ri-time-line" style="color:var(--warning);margin-right:6px"></i>线索超时回收</h3>
        <div style="display:flex;align-items:center;gap:8px">
          <span style="font-size:13px;color:var(--text-2)">启用</span>
          <label style="position:relative;width:44px;height:24px;cursor:pointer">
            <input type="checkbox" checked style="opacity:0;width:0;height:0" onchange="this.parentElement.querySelector('span').style.transform=this.checked?'translateX(20px)':'translateX(0)';this.parentElement.style.background=this.checked?'var(--success)':'var(--border)'">
            <span style="position:absolute;inset:2px;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.2);transition:transform .2s;transform:translateX(20px)"></span>
            <span style="position:absolute;inset:0;border-radius:12px;background:var(--success);transition:background .2s"></span>
          </label>
        </div>
      </div>
      <div class="section-card-body">
        <table>
          <thead><tr><th>规则名称</th><th>线索状态</th><th>超时天数</th><th>回收至</th><th>状态</th><th>操作</th></tr></thead>
          <tbody>
            <tr>
              <td style="font-weight:500">新建线索未跟进回收</td>
              <td><span class="tag tag-blue">已分配</span></td>
              <td><strong>3 天</strong></td>
              <td>线索公海</td>
              <td><span class="tag tag-green">已启用</span></td>
              <td><button class="btn btn-sm btn-secondary" onclick="showEditRecycleRuleModal('新建线索未跟进回收','已分配',3)">编辑</button></td>
            </tr>
            <tr>
              <td style="font-weight:500">跟进中超时回收</td>
              <td><span class="tag tag-orange">跟进中</span></td>
              <td><strong>30 天</strong></td>
              <td>线索公海</td>
              <td><span class="tag tag-green">已启用</span></td>
              <td><button class="btn btn-sm btn-secondary" onclick="showEditRecycleRuleModal('跟进中超时回收','跟进中',30)">编辑</button></td>
            </tr>
            <tr>
              <td style="font-weight:500">已关闭线索清理</td>
              <td><span class="tag tag-gray">已关闭</span></td>
              <td><strong>90 天</strong></td>
              <td>归档</td>
              <td><span class="tag tag-red">已禁用</span></td>
              <td><button class="btn btn-sm btn-secondary" onclick="showEditRecycleRuleModal('已关闭线索清理','已关闭',90)">编辑</button></td>
            </tr>
          </tbody>
        </table>
        <div style="padding:16px 0;text-align:center"><button class="btn btn-secondary" onclick="showAddRecycleRuleModal()"><i class="ri-add-line"></i> 添加回收规则</button></div>
      </div>
    </div>

    <!-- 3. 超时提醒规则 -->
    <div class="section-card">
      <div class="section-card-header"><h3><i class="ri-notification-3-line" style="color:var(--info);margin-right:6px"></i>线索超时提醒</h3>
        <div style="display:flex;align-items:center;gap:8px">
          <span style="font-size:13px;color:var(--text-2)">启用</span>
          <label style="position:relative;width:44px;height:24px;cursor:pointer">
            <input type="checkbox" checked style="opacity:0;width:0;height:0" onchange="this.parentElement.querySelector('span').style.transform=this.checked?'translateX(20px)':'translateX(0)';this.parentElement.style.background=this.checked?'var(--success)':'var(--border)'">
            <span style="position:absolute;inset:2px;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.2);transition:transform .2s;transform:translateX(20px)"></span>
            <span style="position:absolute;inset:0;border-radius:12px;background:var(--success);transition:background .2s"></span>
          </label>
        </div>
      </div>
      <div class="section-card-body">
        <table>
          <thead><tr><th>提醒场景</th><th>触发条件</th><th>提醒方式</th><th>提醒对象</th><th>操作</th></tr></thead>
          <tbody>
            <tr>
              <td style="font-weight:500">即将超时提醒</td>
              <td>距离回收 <strong style="color:var(--warning)">≤ 24小时</strong></td>
              <td><span class="tag tag-blue">站内通知</span> <span class="tag tag-purple">邮件</span></td>
              <td>线索负责人</td>
              <td><button class="btn btn-sm btn-secondary" onclick="showEditReminderModal('即将超时提醒','≤ 24小时','站内通知,邮件','线索负责人')">编辑</button></td>
            </tr>
            <tr>
              <td style="font-weight:500">新线索分配提醒</td>
              <td>线索分配后 <strong style="color:var(--info)">立即</strong></td>
              <td><span class="tag tag-blue">站内通知</span></td>
              <td>线索负责人</td>
              <td><button class="btn btn-sm btn-secondary" onclick="showEditReminderModal('新线索分配提醒','立即','站内通知','线索负责人')">编辑</button></td>
            </tr>
            <tr>
              <td style="font-weight:500">线索被回收通知</td>
              <td>线索回收后 <strong style="color:var(--error)">立即</strong></td>
              <td><span class="tag tag-blue">站内通知</span> <span class="tag tag-purple">邮件</span></td>
              <td>线索负责人 + 主管</td>
              <td><button class="btn btn-sm btn-secondary" onclick="showEditReminderModal('线索被回收通知','立即','站内通知,邮件','线索负责人 + 主管')">编辑</button></td>
            </tr>
            <tr>
              <td style="font-weight:500">长期未跟进提醒</td>
              <td>超过 <strong style="color:var(--warning)">7 天</strong> 未跟进</td>
              <td><span class="tag tag-blue">站内通知</span></td>
              <td>主管</td>
              <td><button class="btn btn-sm btn-secondary" onclick="showEditReminderModal('长期未跟进提醒','7天未跟进','站内通知','主管')">编辑</button></td>
            </tr>
          </tbody>
        </table>
        <div style="padding:16px 0;text-align:center"><button class="btn btn-secondary" onclick="showAddReminderModal()"><i class="ri-add-line"></i> 添加提醒规则</button></div>
      </div>
    </div>`;
}

// ─── Lead Rule Modals ───
function showEditRecycleRuleModal(name, status, days) {
  showModal('编辑回收规则 — ' + name, `<div class="modal-form">
    <div class="form-group"><label>规则名称 <span class="req">*</span></label><input value="${name}"></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
      <div class="form-group"><label>适用线索状态 <span class="req">*</span></label><select>
        <option ${status==='已分配'?'selected':''}>已分配</option>
        <option ${status==='跟进中'?'selected':''}>跟进中</option>
        <option ${status==='已关闭'?'selected':''}>已关闭</option>
        <option>新建</option>
      </select></div>
      <div class="form-group"><label>超时天数 <span class="req">*</span></label><input type="number" value="${days}" min="1"></div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
      <div class="form-group"><label>回收至</label><select><option selected>线索公海</option><option>归档</option></select></div>
      <div class="form-group"><label>状态</label><select><option selected>启用</option><option>禁用</option></select></div>
    </div>
  </div>`, `<button class="btn btn-secondary" onclick="closeModal()">取消</button><button class="btn btn-primary" onclick="closeModal();showToast('回收规则已保存','success')">保存</button>`);
}
function showAddRecycleRuleModal() { showEditRecycleRuleModal('', '', 7); }

function showEditReminderModal(name, condition, methods, target) {
  showModal('编辑提醒规则 — ' + name, `<div class="modal-form">
    <div class="form-group"><label>提醒场景 <span class="req">*</span></label><input value="${name}"></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
      <div class="form-group"><label>触发条件 <span class="req">*</span></label><input value="${condition}"></div>
      <div class="form-group"><label>提醒对象</label><select>
        <option ${target==='线索负责人'?'selected':''}>线索负责人</option>
        <option ${target==='主管'?'selected':''}>主管</option>
        <option ${target.includes('+')?'selected':''}>线索负责人 + 主管</option>
      </select></div>
    </div>
    <div class="form-group"><label>提醒方式</label>
      <div style="display:flex;gap:16px;margin-top:8px">
        <label style="display:flex;align-items:center;gap:6px;font-size:13px;cursor:pointer"><input type="checkbox" ${methods.includes('站内')?'checked':''} style="accent-color:var(--primary)"> 站内通知</label>
        <label style="display:flex;align-items:center;gap:6px;font-size:13px;cursor:pointer"><input type="checkbox" ${methods.includes('邮件')?'checked':''} style="accent-color:var(--primary)"> 邮件</label>
        <label style="display:flex;align-items:center;gap:6px;font-size:13px;cursor:pointer"><input type="checkbox" style="accent-color:var(--primary)"> 短信</label>
        <label style="display:flex;align-items:center;gap:6px;font-size:13px;cursor:pointer"><input type="checkbox" style="accent-color:var(--primary)"> 企业微信</label>
      </div>
    </div>
  </div>`, `<button class="btn btn-secondary" onclick="closeModal()">取消</button><button class="btn btn-primary" onclick="closeModal();showToast('提醒规则已保存','success')">保存</button>`);
}
function showAddReminderModal() { showEditReminderModal('', '', '', '线索负责人'); }

// ═══════════════════════════════════════
//  CUSTOMERS
// ═══════════════════════════════════════
const customersData = [
  { 
    id:'C001', 
    company:'深圳跨境电商科技', 
    city:'深圳', 
    gmv:'$500万+', 
    brand:'SoundMax', 
    category:'3C数码', 
    patent:'齐全', 
    leadTime:'15天', 
    accountAttr:'SC', 
    warehouse:'美西/美东', 
    contact:'张总', 
    phone:'138****5678', 
    position:'CEO', 
    status:'06-正常运营', 
    level:'A', 
    owner:'张三', 
    roles: { bd:'张三', gl:'3C配件', ops:'小陈' },
    storeName: 'VC001-US',
    nextAction: 'Q2 补货对账，推进 VC 账号授权',
    perfSnapshot: { sc_ytd: '¥320万', vc_ytd: '¥120万', weekly: '¥15.5万', asin_gmv: '¥85万' },
    contracts:3, 
    amount:'¥320万', 
    lastFollow:'2026-03-23' 
  },
  { 
    id:'C002', 
    company:'GHI Trading Ltd', 
    city:'广州', 
    gmv:'$200万-$500万', 
    brand:'Lumix', 
    category:'家居', 
    patent:'部分', 
    leadTime:'30天', 
    accountAttr:'VC', 
    warehouse:'英/德', 
    contact:'李总', 
    phone:'136****7890', 
    position:'采购总监', 
    status:'04-合同签约', 
    level:'B', 
    owner:'李四', 
    roles: { bd:'李四', gl:'家居装饰', ops:'—' },
    storeName: 'VC002-EU',
    nextAction: '寄送纸质合同，等待法务回传',
    perfSnapshot: { sc_ytd: '¥80万', vc_ytd: '—', weekly: '¥2.1万', asin_gmv: '—' },
    contracts:1, 
    amount:'¥80万', 
    lastFollow:'2026-03-22' 
  },
  { 
    id:'C003', 
    company:'北京星辰科技', 
    city:'北京', 
    gmv:'$100万-$200万', 
    brand:'StarTech', 
    category:'办公', 
    patent:'无', 
    leadTime:'7天', 
    accountAttr:'SC', 
    warehouse:'美东', 
    contact:'孙经理', 
    phone:'131****5678', 
    position:'运营经理', 
    status:'02-入驻审核', 
    level:'B', 
    owner:'李四', 
    roles: { bd:'李四', gl:'办公耗材', ops:'—' },
    storeName: 'SC-Tech03',
    nextAction: '补充营业执照扫描件',
    perfSnapshot: { sc_ytd: '—', vc_ytd: '—', weekly: '—', asin_gmv: '—' },
    contracts:0, 
    amount:'—', 
    lastFollow:'2026-03-20' 
  },
  { 
    id:'C004', 
    company:'广州万通贸易', 
    city:'广州', 
    gmv:'$50万-$100万', 
    brand:'WanTong', 
    category:'户外', 
    patent:'齐全', 
    leadTime:'20天', 
    accountAttr:'SC', 
    warehouse:'美西', 
    contact:'周总', 
    phone:'135****6789', 
    position:'老板', 
    status:'01-信息收集', 
    level:'C', 
    owner:'王五', 
    roles: { bd:'王五', gl:'户外休闲', ops:'—' },
    storeName: 'WT-004-US',
    nextAction: '整理主营品类 ASIN 列表',
    perfSnapshot: { sc_ytd: '—', vc_ytd: '—', weekly: '—', asin_gmv: '—' },
    contracts:0, 
    amount:'—', 
    lastFollow:'2026-03-18' 
  },
  { 
    id:'C005', 
    company:'杭州云购供应链', 
    city:'杭州', 
    gmv:'$500万+', 
    brand:'CloudBuy', 
    category:'服装', 
    patent:'齐全', 
    leadTime:'10天', 
    accountAttr:'VC', 
    warehouse:'全美', 
    contact:'赵总', 
    phone:'137****3456', 
    position:'供应链总监', 
    status:'06-正常运营', 
    level:'A', 
    owner:'王五', 
    roles: { bd:'王五', gl:'服装鞋帽', ops:'小李' },
    storeName: 'VC005-US',
    nextAction: '沟通夏季新款选品建议',
    perfSnapshot: { sc_ytd: '¥150万', vc_ytd: '¥80万', weekly: '¥4.2万', asin_gmv: '¥30万' },
    contracts:2, 
    amount:'¥150万', 
    lastFollow:'2026-03-21' 
  },
];

function renderCustomers(c) {
  const statusTag = s => {
    const map = { 
      '01-信息收集':'tag-blue',
      '02-入驻审核':'tag-purple',
      '03-运营风控':'tag-orange',
      '04-合同签约':'tag-indigo',
      '05-产品报价':'tag-cyan',
      '06-正常运营':'tag-green',
      '07-不合作完结':'tag-gray'
    };
    return map[s] || 'tag-gray';
  };
  c.innerHTML = `
    <div class="page-header"><h2>我的客户</h2><div class="page-header-actions">
      <button class="btn btn-secondary" onclick="showImportModal('客户', false)"><i class="ri-upload-2-line"></i> 批量导入</button>
      <button class="btn btn-primary" onclick="showCreateCustomerModal()"><i class="ri-add-line"></i> 新建客户</button>
    </div></div>
    <div class="section-card">
      <div style="padding:16px 20px;border-bottom:1px solid var(--border)">
        <div class="filter-bar">
          <div class="search-input"><i class="ri-search-line"></i><input placeholder="搜索公司名/联系人/电话/后续动作"></div>
          <select>
            <option>全部进度</option>
            <option>01-信息收集</option>
            <option>02-入驻审核</option>
            <option>03-运营风控</option>
            <option>04-合同签约</option>
            <option>05-产品报价</option>
            <option>06-正常运营</option>
            <option>07-不合作完结</option>
          </select>
          <select><option>全部负责人</option><option>张三</option><option>李四</option><option>王五</option></select>
        </div>
      </div>
      <div class="table-wrap" style="overflow-x:auto;">
        <table style="min-width:1400px;white-space:nowrap;">
        <thead><tr>
          <th>公司名称</th><th style="color:var(--primary)">店铺账号/名称</th><th>进度状态</th><th style="color:var(--primary)">后续动作 (Next Action)</th><th>主营类目</th>
          <th>等级</th><th>成交金额</th><th>负责人</th><th>最近跟进</th><th>操作</th>
        </tr></thead><tbody>
        ${customersData.map(cu => `<tr>
          <td style="font-weight:600;color:var(--text-1)">${cu.company}</td>
          <td style="color:var(--primary);font-weight:600">${cu.storeName || '—'}</td>
          <td><span class="tag ${statusTag(cu.status)}">${cu.status}</span></td>
          <td style="color:var(--primary);font-weight:500;max-width:250px;overflow:hidden;text-overflow:ellipsis">${cu.nextAction || '—'}</td>
          <td>${cu.category}</td>
          <td><span class="score score-${cu.level.toLowerCase()}">${cu.level}级</span></td>
          <td style="font-weight:500">${cu.amount}</td><td>${cu.owner}</td>
          <td style="color:var(--text-3)">${cu.lastFollow}</td>
          <td><button class="btn btn-sm btn-secondary" onclick="showCustomerDetail('${cu.id}')">详情</button></td>
        </tr>`).join('')}
      </tbody></table></div>
      <div class="pagination"><span>共 ${customersData.length} 条记录</span><div class="pagination-pages"><button class="active">1</button></div></div>
    </div>`;
}

const customerPoolData = [
  { id:'C101', company:'上海星迈科技', city:'上海', gmv:'$100万-$200万', brand:'StarMax', category:'3C数码', patent:'齐全', leadTime:'15天', accountAttr:'SC', warehouse:'美西', contact:'赵总', phone:'139****1111', position:'CEO', status:'公海', lastFollow:'2025-11-20', reason:'超时未跟进' },
  { id:'C102', company:'武汉光谷跨境', city:'武汉', gmv:'$50万-$100万', brand:'OpticCross', category:'户外', patent:'无', leadTime:'30天', accountAttr:'SC', warehouse:'英/德', contact:'钱总', phone:'138****2222', position:'采购经理', status:'公海', lastFollow:'2025-12-05', reason:'主动释放' }
];

function renderCustomerPool(c) {
  c.innerHTML = `
    <div class="page-header"><h2>客户公海</h2></div>
    <div class="section-card">
      <div style="padding:16px 20px;border-bottom:1px solid var(--border)">
        <div class="filter-bar">
          <div class="search-input"><i class="ri-search-line"></i><input placeholder="搜索公司名/联系人/电话"></div>
          <select><option>全部城市</option><option>深圳</option><option>广州</option><option>上海</option></select>
          <select><option>掉入原因</option><option>超时未跟进</option><option>主动释放</option></select>
        </div>
      </div>
      <div class="table-wrap" style="overflow-x:auto;">
        <table style="min-width:1100px;white-space:nowrap;">
        <thead><tr>
          <th>公司名称</th><th>城市</th><th>主营类目</th><th>状态</th><th>掉入原因</th><th>掉入时间</th><th>操作</th>
        </tr></thead><tbody>
        ${customerPoolData.map(cu => `<tr>
          <td style="font-weight:600;color:var(--text-1)">${cu.company}</td>
          <td>${cu.city}</td><td>${cu.category}</td>
          <td><span class="tag tag-gray">${cu.status}</span></td>
          <td>${cu.reason}</td>
          <td style="color:var(--text-3)">${cu.lastFollow}</td>
          <td>
            <button class="btn btn-sm btn-primary" onclick="showToast('已成功认领该客户！','success')">认领</button>
            <button class="btn btn-sm btn-secondary" onclick="showToast('分配功能演示','info')">分配</button>
            <button class="btn btn-sm btn-secondary" onclick="showToast('公海客户不支持查看完整详情，请先认领','warning')">详情</button>
          </td>
        </tr>`).join('')}
      </tbody></table></div>
      <div class="pagination"><span>共 ${customerPoolData.length} 条记录</span><div class="pagination-pages"><button class="active">1</button></div></div>
    </div>`;
}


// ═══════════════════════════════════════
//  CONTRACTS
// ═══════════════════════════════════════
const contractsData = [
  { no:'C2026-018', customer:'深圳跨境电商科技', title:'2026年度分销协议', type:'分销协议', amount:1200000, status:'待审批', owner:'张三', date:'2026-03-24' },
  { no:'C2026-017', customer:'杭州云购供应链', title:'代理合作协议', type:'代理协议', amount:800000, status:'待审批', owner:'王五', date:'2026-03-23' },
  { no:'C2026-016', customer:'GHI Trading Ltd', title:'Q2分销协议', type:'分销协议', amount:500000, status:'待审批', owner:'李四', date:'2026-03-22' },
  { no:'C2026-015', customer:'深圳跨境电商科技', title:'补充协议-佣金调整', type:'补充协议', amount:0, status:'已通过', owner:'张三', date:'2026-03-20' },
  { no:'C2026-014', customer:'广州万通贸易', title:'年度分销合同', type:'分销协议', amount:600000, status:'已生效', owner:'王五', date:'2026-03-15' },
  { no:'C2026-013', customer:'北京星辰科技', title:'试用合同', type:'分销协议', amount:200000, status:'已驳回', owner:'李四', date:'2026-03-10' },
  { no:'C2026-010', customer:'杭州云购供应链', title:'2025年度合同', type:'分销协议', amount:950000, status:'已到期', owner:'王五', date:'2025-12-01' },
];

function renderContracts(c) {
  const statusTag = s => ({ '草稿':'tag-gray','待审批':'tag-purple','已通过':'tag-blue','已生效':'tag-green','已驳回':'tag-red','已到期':'tag-gray','已终止':'tag-red' }[s] || 'tag-gray');
  c.innerHTML = `
    <div class="page-header"><h2>合同管理</h2><div class="page-header-actions">
      <button class="btn btn-primary" onclick="showContractModal()"><i class="ri-add-line"></i> 新建合同</button>
    </div></div>
    <div class="section-card">
      <div style="padding:16px 20px;border-bottom:1px solid var(--border)">
        <div class="filter-bar">
          <div class="search-input"><i class="ri-search-line"></i><input placeholder="搜索合同编号/客户名称"></div>
          <select><option>全部状态</option><option>草稿</option><option>待审批</option><option>已通过</option><option>已生效</option><option>已驳回</option></select>
        </div>
      </div>
      <div class="table-wrap"><table><thead><tr><th>合同编号</th><th>客户</th><th>合同标题</th><th>类型</th><th>金额</th><th>状态</th><th>创建人</th><th>创建日期</th><th>操作</th></tr></thead><tbody>
        ${contractsData.map(ct => `<tr>
          <td style="font-weight:500;color:var(--primary)">${ct.no}</td><td>${ct.customer}</td><td>${ct.title}</td>
          <td><span class="tag tag-gray">${ct.type}</span></td>
          <td style="font-weight:600">${ct.amount > 0 ? '¥' + fmtMoney(ct.amount) : '—'}</td>
          <td><span class="tag ${statusTag(ct.status)}">${ct.status}</span></td>
          <td>${ct.owner}</td><td style="color:var(--text-3)">${ct.date}</td>
          <td>${ct.status === '待审批' ? `<button class="btn btn-sm btn-success" onclick="approveContract('${ct.no}')">审批</button>` : `<button class="btn btn-sm btn-secondary" onclick="showContractDetail('${ct.no}')">详情</button>`}</td>
        </tr>`).join('')}
      </tbody></table></div>
      <div class="pagination"><span>共 ${contractsData.length} 条记录</span><div class="pagination-pages"><button class="active">1</button></div></div>
    </div>`;
}

function showContractModal() {
  showModal('新建合同', `<div class="modal-form">
    <div class="form-group"><label>关联客户 <span class="req">*</span></label><select><option>深圳跨境电商科技</option><option>GHI Trading Ltd</option><option>杭州云购供应链</option></select></div>
    <div class="form-group"><label>合同标题 <span class="req">*</span></label><input placeholder="请输入合同标题"></div>
    <div class="form-group"><label>合同类型 <span class="req">*</span></label><select><option>分销协议</option><option>代理协议</option><option>补充协议</option></select></div>
    <div class="form-group"><label>合同金额 <span class="req">*</span></label><input type="number" placeholder="请输入金额（元）"></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
      <div class="form-group"><label>开始日期 <span class="req">*</span></label><input type="date"></div>
      <div class="form-group"><label>结束日期 <span class="req">*</span></label><input type="date"></div>
    </div>
    <div class="form-group"><label>合同附件 <span class="req">*</span></label>
      <div style="border:2px dashed var(--border);border-radius:8px;padding:24px;text-align:center;cursor:pointer;transition:border-color .2s;background:var(--bg-page)" onmouseover="this.style.borderColor='var(--primary)'" onmouseout="this.style.borderColor='var(--border)'" onclick="this.querySelector('input').click()">
        <input type="file" multiple accept=".pdf,.doc,.docx,.jpg,.png" style="display:none" onchange="this.parentElement.innerHTML='<div style=\\'display:flex;flex-direction:column;gap:6px;text-align:left\\'>'+Array.from(this.files).map(f=>'<div style=\\'display:flex;align-items:center;gap:8px;padding:8px 12px;background:#fff;border:1px solid var(--border);border-radius:6px\\'><i class=\\'ri-file-text-line\\' style=\\'color:var(--primary);font-size:18px\\'></i><span style=\\'flex:1;font-size:13px\\'>'+f.name+'</span><span style=\\'font-size:11px;color:var(--text-3)\\'>'+(f.size/1024).toFixed(0)+'KB</span><i class=\\'ri-close-line\\' style=\\'cursor:pointer;color:var(--text-3)\\' onclick=\\'event.stopPropagation();this.parentElement.remove()\\'></i></div>').join('')+'</div>'">
        <i class="ri-upload-cloud-line" style="font-size:32px;color:var(--text-3)"></i>
        <p style="font-size:13px;color:var(--text-2);margin-top:8px">点击选择文件或拖拽文件到此处</p>
        <p style="font-size:11px;color:var(--text-3);margin-top:4px">支持 PDF、Word、JPG、PNG，单文件不超过 20MB</p>
      </div>
    </div>
    <div class="form-group"><label>备注</label><textarea placeholder="备注信息..."></textarea></div>
  </div>`, `<button class="btn btn-secondary" onclick="closeModal()">取消</button><button class="btn btn-primary" onclick="closeModal();showToast('合同创建成功！','success')">保存草稿</button>`);
}

function approveContract(no) {
  showModal('审批合同 ' + no, `<div class="modal-form">
    <p style="margin-bottom:16px;color:var(--text-2)">请审阅合同内容后进行审批操作。</p>
    <div class="form-group"><label>审批意见</label><textarea placeholder="请输入审批意见（驳回时必填50字以上）..."></textarea></div>
  </div>`, `<button class="btn btn-secondary" onclick="closeModal()">取消</button><button class="btn btn-danger" onclick="closeModal();showToast('合同已驳回','warning')">驳回</button><button class="btn btn-success" onclick="closeModal();showToast('审批通过！','success')">通过</button>`);
}

// ═══════════════════════════════════════
//  COMMISSION
// ═══════════════════════════════════════
function renderCommission(c) {
  c.innerHTML = `
    <div class="page-header"><h2>分润结算</h2></div>
    <div class="tabs">
      <button class="tab-btn active" onclick="showCommTab(this,'rules')">分润规则</button>
      <button class="tab-btn" onclick="showCommTab(this,'my')">我的提成</button>
      <button class="tab-btn" onclick="showCommTab(this,'profit')">我的分润</button>
      <button class="tab-btn" onclick="showCommTab(this,'channel')">渠道返佣</button>
      <button class="tab-btn" onclick="showCommTab(this,'settlement')">结算/发薪</button>
    </div>
    <div id="commContent"></div>`;
  showCommRules();
}

function showCommTab(btn, tab) {
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  if (tab === 'rules') showCommRules();
  else if (tab === 'my') showMyCommission();
  else if (tab === 'profit') showMyProfit();
  else if (tab === 'channel') showChannelComm();
  else showSettlement();
}

function showCommRules() {
  document.getElementById('commContent').innerHTML = `
    <div class="section-grid" style="grid-template-columns:1fr 1fr">
      <div class="section-card">
        <div class="section-card-header"><h3>阶梯提成规则</h3><button class="btn btn-sm btn-secondary" onclick="showEditCommRulesModal()"><i class="ri-edit-line"></i> 编辑</button></div>
        <div class="section-card-body">
          <div style="background:var(--primary-bg);border-radius:6px;padding:10px 14px;margin-bottom:14px;font-size:12px;color:var(--primary);display:flex;align-items:center;gap:6px"><i class="ri-information-line"></i> 提成来源：ERP系统客户实际销售额（非合同金额）</div>
          <table><thead><tr><th>月累计ERP销售额</th><th>提成比例</th></tr></thead><tbody>
            <tr><td>0 ~ 50 万</td><td style="font-weight:600;color:var(--primary)">5%</td></tr>
            <tr><td>50 ~ 100 万</td><td style="font-weight:600;color:var(--primary)">6%</td></tr>
            <tr><td>100 ~ 200 万</td><td style="font-weight:600;color:var(--primary)">7%</td></tr>
            <tr><td>> 200 万</td><td style="font-weight:600;color:var(--primary)">8%</td></tr>
          </tbody></table>
        </div>
      </div>
      <div class="section-card">
        <div class="section-card-header"><h3>分润比例配置</h3></div>
        <div class="section-card-body">
          <div class="stat-row"><span class="stat-label">数据来源</span><span class="stat-value" style="color:var(--warning)"><i class="ri-database-2-line" style="margin-right:4px"></i>ERP实际销售额</span></div>
          <div class="stat-row"><span class="stat-label">提成持续期</span><span class="stat-value" style="color:var(--error)">连续 12 个月</span></div>
          <div class="stat-row"><span class="stat-label">起算时间</span><span class="stat-value">客户首次产生销售额之日</span></div>
          <div class="stat-row"><span class="stat-label">直属主管分润</span><span class="stat-value" style="color:var(--success)">20%</span></div>
          <div class="stat-row"><span class="stat-label">间接主管分润</span><span class="stat-value" style="color:var(--info)">5%</span></div>
          <div class="stat-row"><span class="stat-label">结算周期</span><span class="stat-value">半年</span></div>
        </div>
      </div>
    </div>
    <div class="section-card" style="margin-top:20px">
      <div class="section-card-header"><h3>💡 提成计算示例</h3></div>
      <div class="section-card-body" style="background:var(--primary-bg);border-radius:0 0 8px 8px;font-size:13px;line-height:2">
        <strong>BD 张三 — 客户「深圳跨境电商科技」首次销售日：2026-01-15</strong><br>
        <span style="color:var(--text-2)">提成有效期：2026-01-15 至 2027-01-14（连续12个月）</span><br>
        <strong>本月ERP实际销售额：120 万</strong><br>
        提成计算（阶梯累进）：50万 × 5% + 50万 × 6% + 20万 × 7% = <strong style="color:var(--primary)">¥6.9万</strong><br>
        直属主管李经理分润 = 6.9万 × 20% = <strong style="color:var(--success)">¥1.38万</strong><br>
        间接主管王总监分润 = 6.9万 × 5% = <strong style="color:var(--info)">¥0.345万</strong><br>
        <em style="color:var(--text-3)">⚠ 分润不从 BD 提成中扣除，由公司额外支出。提成到期后需续签新协议方可继续。</em>
      </div>
    </div>`;
}

function showMyCommission() {
  document.getElementById('commContent').innerHTML = `
    <div class="kpi-grid" style="grid-template-columns:repeat(4,1fr);margin-bottom:20px">
      <div class="card"><div class="card-title">累计提成</div><div class="card-value" style="color:var(--primary)">¥52.3万</div></div>
      <div class="card"><div class="card-title">本期待结算</div><div class="card-value" style="color:var(--warning)">¥13.7万</div></div>
      <div class="card"><div class="card-title">已发放</div><div class="card-value" style="color:var(--success)">¥38.6万</div></div>
      <div class="card"><div class="card-title">提成中客户数</div><div class="card-value">5</div><div class="card-change up"><i class="ri-arrow-up-s-fill"></i>含2个即将到期</div></div>
    </div>
    <div class="section-card"><div class="section-card-header"><h3>提成明细 <span style='font-size:12px;color:var(--text-3);font-weight:400;margin-left:8px'>数据来源：ERP实际销售额</span></h3></div>
      <div class="table-wrap"><table><thead><tr><th>客户</th><th>首次销售日</th><th>提成截止</th><th>本月ERP销售额</th><th>比例</th><th>本月提成</th><th>状态</th><th>操作</th></tr></thead><tbody>
        <tr><td style="font-weight:500">广州万通贸易</td><td>2025-08-10</td><td style="color:var(--warning)">2026-08-09</td><td>¥60万</td><td>6%</td><td style="font-weight:600">¥3.6万</td><td><span class="tag tag-green">已发放</span></td><td><button class="btn btn-sm btn-secondary" onclick="showErpOrderDetail('广州万通贸易','2026-03',600000)">详情</button></td></tr>
        <tr><td style="font-weight:500">深圳跨境电商科技</td><td>2026-01-15</td><td>2027-01-14</td><td>¥120万</td><td>7%</td><td style="font-weight:600">¥8.4万</td><td><span class="tag tag-orange">待结算</span></td><td><button class="btn btn-sm btn-secondary" onclick="showErpOrderDetail('深圳跨境电商科技','2026-03',1200000)">详情</button></td></tr>
        <tr><td style="font-weight:500">杭州云购供应链</td><td>2025-11-20</td><td style="color:var(--warning)">2026-11-19</td><td>¥80万</td><td>5%</td><td style="font-weight:600">¥4.0万</td><td><span class="tag tag-orange">待结算</span></td><td><button class="btn btn-sm btn-secondary" onclick="showErpOrderDetail('杭州云购供应链','2026-03',800000)">详情</button></td></tr>
      </tbody></table></div>
      <div style="padding:12px 16px;font-size:12px;color:var(--text-3);border-top:1px solid var(--border)"><i class="ri-information-line" style="margin-right:4px"></i>提成自客户首次产生ERP销售额起连续计提12个月，到期后自动停止。</div>
    </div>`;
}

function showMyProfit() {
  document.getElementById('commContent').innerHTML = `
    <div class="kpi-grid" style="grid-template-columns:repeat(3,1fr);margin-bottom:20px">
      <div class="card"><div class="card-title">累计分润</div><div class="card-value" style="color:var(--primary)">¥15.8万</div></div>
      <div class="card"><div class="card-title">本期待结算</div><div class="card-value" style="color:var(--warning)">¥3.2万</div></div>
      <div class="card"><div class="card-title">已发放</div><div class="card-value" style="color:var(--success)">¥12.6万</div></div>
    </div>
    <div class="section-card"><div class="section-card-header"><h3>分润明细 <span style='font-size:12px;color:var(--text-3);font-weight:400;margin-left:8px'>基于下属BD的ERP销售提成</span></h3></div>
      <div class="table-wrap"><table><thead><tr><th>BD</th><th>客户</th><th>BD本月提成</th><th>类型</th><th>分润</th><th>状态</th></tr></thead><tbody>
        <tr><td>张三</td><td>广州万通贸易</td><td>¥3.6万</td><td><span class="tag tag-green">直属20%</span></td><td style="font-weight:600">¥0.72万</td><td><span class="tag tag-green">已发放</span></td></tr>
        <tr><td>李四</td><td>北京星辰科技</td><td>¥2.5万</td><td><span class="tag tag-green">直属20%</span></td><td style="font-weight:600">¥0.5万</td><td><span class="tag tag-orange">待结算</span></td></tr>
        <tr><td>王五</td><td>杭州云购供应链</td><td>¥4.0万</td><td><span class="tag tag-blue">间接5%</span></td><td style="font-weight:600">¥0.2万</td><td><span class="tag tag-orange">待结算</span></td></tr>
      </tbody></table></div>
    </div>`;
}

function showChannelComm() {
  document.getElementById('commContent').innerHTML = `
    <div class="kpi-grid" style="grid-template-columns:repeat(3,1fr);margin-bottom:20px">
      <div class="card"><div class="card-title">累计发放返佣</div><div class="card-value" style="color:var(--primary)">¥4.5万</div></div>
      <div class="card"><div class="card-title">待审核返佣</div><div class="card-value" style="color:var(--warning)">¥1.2万</div></div>
      <div class="card"><div class="card-title">本月活跃渠道</div><div class="card-value">12 家</div></div>
    </div>
    <div class="section-card"><div class="section-card-header"><h3>外部渠道返佣明细 <span style='font-size:12px;color:var(--text-3);font-weight:400;margin-left:8px'>系统根据线索来源为"渠道推荐"自动计算</span></h3></div>
      <div class="table-wrap"><table><thead><tr><th>渠道名称/推荐人</th><th>成交客户</th><th>当前累计销售额</th><th>约定返佣方案</th><th>应付返佣金额</th><th>状态</th><th>操作</th></tr></thead><tbody>
        <tr><td style="font-weight:500">李老板 (物流合作商)</td><td>深圳跨境电商科技</td><td>¥120万</td><td><span class="tag tag-blue">按销售额 1.5%</span></td><td style="font-weight:600;color:var(--primary)">¥1.8万</td><td><span class="tag tag-purple">待财务打款</span></td><td><button class="btn btn-sm btn-success" onclick="showToast('已确认打款并留存凭证','success')">确认打款</button></td></tr>
        <tr><td style="font-weight:500">KOL出海老王</td><td>广州万通贸易</td><td>¥60万</td><td><span class="tag tag-orange">单笔固定奖 ¥5000</span></td><td style="font-weight:600;color:var(--primary)">¥0.5万</td><td><span class="tag tag-green">已打款</span></td><td><button class="btn btn-sm btn-secondary" onclick="showToast('打款凭证预览中','info')">查看凭证</button></td></tr>
      </tbody></table></div>
      <div style="padding:12px 16px;font-size:12px;color:var(--text-3);border-top:1px solid var(--border)"><i class="ri-information-line" style="margin-right:4px"></i>财务人员可以通过上方操作按钮，在确认实际打款后流转外部渠道返佣状态以完成闭环。</div>
    </div>`;
}

function showSettlement() {
  document.getElementById('commContent').innerHTML = `
    <div class="section-card"><div class="section-card-header"><h3>结算单列表</h3>
      <button class="btn btn-sm btn-primary" onclick="showToast('已生成结算单','success')"><i class="ri-add-line"></i> 手动生成</button></div>
      <div class="table-wrap"><table><thead><tr><th>结算单号</th><th>结算周期</th><th>结算人</th><th>角色</th><th>金额</th><th>状态</th><th>操作</th></tr></thead><tbody>
        <tr><td style="font-weight:500">S2026-H1-001</td><td>2026-01 ~ 2026-06</td><td>张三</td><td>BD</td><td style="font-weight:600">¥13.7万</td><td><span class="tag tag-purple">待审核</span></td><td><button class="btn btn-sm btn-secondary" onclick="showSettlementDetail('S2026-H1-001','张三','2026-01 ~ 2026-06',137000)">详情</button> <button class="btn btn-sm btn-success" onclick="showToast('审核通过！','success')">通过</button> <button class="btn btn-sm btn-danger" onclick="showToast('已驳回','warning')">驳回</button></td></tr>
        <tr><td style="font-weight:500">S2026-H1-002</td><td>2026-01 ~ 2026-06</td><td>李四</td><td>BD</td><td style="font-weight:600">¥8.2万</td><td><span class="tag tag-purple">待审核</span></td><td><button class="btn btn-sm btn-secondary" onclick="showSettlementDetail('S2026-H1-002','李四','2026-01 ~ 2026-06',82000)">详情</button> <button class="btn btn-sm btn-success" onclick="showToast('审核通过！','success')">通过</button> <button class="btn btn-sm btn-danger" onclick="showToast('已驳回','warning')">驳回</button></td></tr>
        <tr><td style="font-weight:500">S2025-H2-005</td><td>2025-07 ~ 2025-12</td><td>王五</td><td>BD</td><td style="font-weight:600">¥9.8万</td><td><span class="tag tag-green">已发放</span></td><td><button class="btn btn-sm btn-secondary" onclick="showSettlementDetail('S2025-H2-005','王五','2025-07 ~ 2025-12',98000)">详情</button></td></tr>
      </tbody></table></div>
    </div>`;
}

// ─── ERP Order Detail Modal ───
function showErpOrderDetail(customer, month, total) {
  const poAmt = Math.round(total * 0.65);
  const dfAmt = total - poAmt;
  const fmt = v => '¥' + (v/10000).toFixed(2) + '万';
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.onclick = e => { if (e.target === overlay) overlay.remove(); };
  overlay.innerHTML = `<div class="modal" style="width:780px;max-width:95vw">
    <div class="modal-header"><h3>ERP销售额明细 — ${customer}（${month}）</h3><button class="modal-close" onclick="this.closest('.modal-overlay').remove()"><i class="ri-close-line"></i></button></div>
    <div class="modal-body" style="max-height:70vh">
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;margin-bottom:20px">
        <div style="background:var(--primary-bg);border-radius:8px;padding:14px;text-align:center"><div style="font-size:12px;color:var(--text-2)">当月总销售额</div><div style="font-size:22px;font-weight:700;color:var(--primary);margin-top:4px">${fmt(total)}</div></div>
        <div style="background:#DBEAFE;border-radius:8px;padding:14px;text-align:center"><div style="font-size:12px;color:var(--text-2)">PO订单</div><div style="font-size:22px;font-weight:700;color:#1D4ED8;margin-top:4px">${fmt(poAmt)}</div></div>
        <div style="background:#FEF3C7;border-radius:8px;padding:14px;text-align:center"><div style="font-size:12px;color:var(--text-2)">DF订单</div><div style="font-size:22px;font-weight:700;color:#D97706;margin-top:4px">${fmt(dfAmt)}</div></div>
      </div>

      <h4 style="font-size:14px;margin-bottom:12px;display:flex;align-items:center;gap:6px"><span style="background:#1D4ED8;color:#fff;padding:2px 8px;border-radius:4px;font-size:11px">PO</span> Purchase Order 明细 <span style="color:var(--text-3);font-size:12px;font-weight:400">共 3 笔 / ${Math.round(poAmt/10000/0.65*65/10000)} 件</span></h4>
      <div class="table-wrap" style="margin-bottom:20px;border:1px solid var(--border);border-radius:6px">
        <table><thead><tr><th>ASIN</th><th>MSKU</th><th>产品名称</th><th>数量</th><th>单价</th><th>采购金额</th><th>下单日期</th></tr></thead><tbody>
          <tr><td style="font-family:monospace;font-size:12px">B0DFWCR1M3</td><td style="font-family:monospace;font-size:12px">SKU-WH-2301</td><td>智能手表 Pro Max</td><td style="text-align:center">500</td><td>¥580</td><td style="font-weight:600">¥29.0万</td><td style="color:var(--text-3)">2026-03-05</td></tr>
          <tr><td style="font-family:monospace;font-size:12px">B0BN9TD81K</td><td style="font-family:monospace;font-size:12px">SKU-EP-1205</td><td>无线蓝牙耳机 S3</td><td style="text-align:center">800</td><td>¥120</td><td style="font-weight:600">¥9.6万</td><td style="color:var(--text-3)">2026-03-12</td></tr>
          <tr><td style="font-family:monospace;font-size:12px">B0C5G84FPR</td><td style="font-family:monospace;font-size:12px">SKU-CB-0918</td><td>Type-C 快充数据线</td><td style="text-align:center">2000</td><td>¥12.5</td><td style="font-weight:600">¥2.5万</td><td style="color:var(--text-3)">2026-03-18</td></tr>
          <tr style="background:var(--bg-page);font-weight:600"><td colspan="3" style="text-align:right">PO 小计</td><td style="text-align:center">3,300</td><td></td><td style="color:#1D4ED8">${fmt(poAmt)}</td><td></td></tr>
        </tbody></table>
      </div>

      <h4 style="font-size:14px;margin-bottom:12px;display:flex;align-items:center;gap:6px"><span style="background:#D97706;color:#fff;padding:2px 8px;border-radius:4px;font-size:11px">DF</span> Direct Fulfillment 明细 <span style="color:var(--text-3);font-size:12px;font-weight:400">共 2 笔</span></h4>
      <div class="table-wrap" style="border:1px solid var(--border);border-radius:6px">
        <table><thead><tr><th>ASIN</th><th>MSKU</th><th>产品名称</th><th>数量</th><th>单价</th><th>采购金额</th><th>下单日期</th></tr></thead><tbody>
          <tr><td style="font-family:monospace;font-size:12px">B0DFWCR1M3</td><td style="font-family:monospace;font-size:12px">SKU-WH-2301</td><td>智能手表 Pro Max</td><td style="text-align:center">150</td><td>¥620</td><td style="font-weight:600">¥9.3万</td><td style="color:var(--text-3)">2026-03-08</td></tr>
          <tr><td style="font-family:monospace;font-size:12px">B0C9R7THDF</td><td style="font-family:monospace;font-size:12px">SKU-PB-0533</td><td>10000mAh 移动电源</td><td style="text-align:center">300</td><td>¥85</td><td style="font-weight:600">¥2.55万</td><td style="color:var(--text-3)">2026-03-21</td></tr>
          <tr style="background:var(--bg-page);font-weight:600"><td colspan="3" style="text-align:right">DF 小计</td><td style="text-align:center">450</td><td></td><td style="color:#D97706">${fmt(dfAmt)}</td><td></td></tr>
        </tbody></table>
      </div>
    </div>
    <div class="modal-footer"><button class="btn btn-secondary" onclick="this.closest('.modal-overlay').remove()">关闭</button></div>
  </div>`;
  document.body.appendChild(overlay);
}

// ─── Settlement Detail Modal ───
function showSettlementDetail(no, person, period, amount) {
  const fmt = v => '¥' + (v/10000).toFixed(1) + '万';
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.onclick = e => { if (e.target === overlay) overlay.remove(); };
  overlay.innerHTML = `<div class="modal" style="width:780px;max-width:95vw">
    <div class="modal-header"><h3>结算单详情 — ${no}</h3><button class="modal-close" onclick="this.closest('.modal-overlay').remove()"><i class="ri-close-line"></i></button></div>
    <div class="modal-body" style="max-height:70vh">
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:12px;margin-bottom:20px">
        <div class="detail-field"><span class="detail-label">结算单号</span><span class="detail-value">${no}</span></div>
        <div class="detail-field"><span class="detail-label">结算人</span><span class="detail-value">${person}</span></div>
        <div class="detail-field"><span class="detail-label">结算周期</span><span class="detail-value">${period}</span></div>
        <div class="detail-field"><span class="detail-label">结算总额</span><span class="detail-value" style="color:var(--primary);font-size:18px">${fmt(amount)}</span></div>
      </div>

      <h4 style="font-size:14px;margin-bottom:12px"><i class="ri-file-list-3-line" style="color:var(--primary);margin-right:4px"></i>客户提成汇总 <span style="font-size:12px;color:var(--text-3);font-weight:400">按ERP实际销售额计算</span></h4>
      <div class="table-wrap" style="border:1px solid var(--border);border-radius:6px;margin-bottom:20px">
        <table><thead><tr><th>客户</th><th>PO销售额</th><th>DF销售额</th><th>合计销售额</th><th>提成比例</th><th>提成金额</th><th>操作</th></tr></thead><tbody>
          <tr><td style="font-weight:500">深圳跨境电商科技</td><td>¥390万</td><td>¥210万</td><td style="font-weight:600">¥600万</td><td>7%</td><td style="font-weight:600;color:var(--primary)">¥42.0万</td><td><button class="btn btn-sm btn-secondary" onclick="showErpOrderDetail('深圳跨境电商科技','${period}',6000000)">订单明细</button></td></tr>
          <tr><td style="font-weight:500">广州万通贸易</td><td>¥195万</td><td>¥105万</td><td style="font-weight:600">¥300万</td><td>8%</td><td style="font-weight:600;color:var(--primary)">¥24.0万</td><td><button class="btn btn-sm btn-secondary" onclick="showErpOrderDetail('广州万通贸易','${period}',3000000)">订单明细</button></td></tr>
          <tr><td style="font-weight:500">杭州云购供应链</td><td>¥130万</td><td>¥70万</td><td style="font-weight:600">¥200万</td><td>7%</td><td style="font-weight:600;color:var(--primary)">¥14.0万</td><td><button class="btn btn-sm btn-secondary" onclick="showErpOrderDetail('杭州云购供应链','${period}',2000000)">订单明细</button></td></tr>
          <tr style="background:var(--bg-page);font-weight:600"><td>合计</td><td>¥715万</td><td>¥385万</td><td style="color:var(--primary)">¥1,100万</td><td></td><td style="color:var(--primary)">¥80.0万</td><td></td></tr>
        </tbody></table>
      </div>

      <div style="background:var(--bg-page);border-radius:8px;padding:16px;font-size:13px">
        <h4 style="font-size:14px;margin-bottom:8px"><i class="ri-calculator-line" style="color:var(--warning);margin-right:4px"></i>提成计算说明</h4>
        <ul style="margin:0;padding-left:20px;color:var(--text-2);line-height:2">
          <li>提成来源：ERP系统客户实际销售额（PO + DF 订单）</li>
          <li>计算方式：按月累计销售额匹配阶梯比例</li>
          <li>提成周期：自客户首次产生销售额起连续12个月</li>
          <li>数据同步频率：每日凌晨 02:00 从 ERP 系统自动同步</li>
        </ul>
      </div>
    </div>
    <div class="modal-footer"><button class="btn btn-secondary" onclick="this.closest('.modal-overlay').remove()">关闭</button></div>
  </div>`;
  document.body.appendChild(overlay);
}

// ═══════════════════════════════════════
//  PERMISSIONS
// ═══════════════════════════════════════
function renderPermissions(c) {
  c.innerHTML = `
    <div class="page-header"><h2>权限管理</h2></div>
    <div class="tabs">
      <button class="tab-btn active" onclick="showPermTab(this,'users')">用户管理</button>
      <button class="tab-btn" onclick="showPermTab(this,'roles')">角色管理</button>
    </div>
    <div id="permContent"></div>`;
  showUsersTab();
}

function showPermTab(btn, tab) {
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  if (tab === 'users') showUsersTab(); else showRolesTab();
}

function showUsersTab() {
  const users = [
    { name:'管理员', email:'admin@lotus.com', phone:'130****0000', role:'管理员', dept:'总部', status:'启用', up:'—' },
    { name:'李经理', email:'li@lotus.com', phone:'131****1111', role:'BD主管', dept:'华东区', status:'启用', up:'管理员' },
    { name:'张三', email:'zhang@lotus.com', phone:'138****5678', role:'BD', dept:'华东区', status:'启用', up:'李经理' },
    { name:'李四', email:'lisi@lotus.com', phone:'139****2345', role:'BD', dept:'华东区', status:'启用', up:'李经理' },
    { name:'王五', email:'wang@lotus.com', phone:'135****6789', role:'BD', dept:'华南区', status:'启用', up:'管理员' },
    { name:'王财务', email:'finance@lotus.com', phone:'132****9012', role:'财务', dept:'总部', status:'启用', up:'管理员' },
    { name:'前员工', email:'ex@lotus.com', phone:'133****0000', role:'BD', dept:'华北区', status:'禁用', up:'—' },
  ];
  document.getElementById('permContent').innerHTML = `
    <div class="section-card">
      <div style="padding:16px 20px;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;align-items:center">
        <div class="filter-bar" style="margin:0"><div class="search-input"><i class="ri-search-line"></i><input placeholder="搜索姓名/邮箱/手机号"></div>
          <select><option>全部角色</option><option>管理员</option><option>BD主管</option><option>BD</option><option>财务</option></select></div>
        <button class="btn btn-primary btn-sm" onclick="showUserModal()"><i class="ri-add-line"></i> 新建用户</button>
      </div>
      <div class="table-wrap"><table><thead><tr><th>姓名</th><th>邮箱</th><th>手机号</th><th>角色</th><th>部门</th><th>上级</th><th>状态</th><th>操作</th></tr></thead><tbody>
        ${users.map(u => `<tr>
          <td style="font-weight:500">${u.name}</td><td>${u.email}</td><td>${u.phone}</td>
          <td><span class="tag ${u.role==='管理员'?'tag-purple':u.role==='BD主管'?'tag-blue':u.role==='BD'?'tag-green':'tag-orange'}">${u.role}</span></td>
          <td>${u.dept}</td><td>${u.up}</td>
          <td><span class="tag ${u.status==='启用'?'tag-green':'tag-red'}">${u.status}</span></td>
          <td><button class="btn btn-sm btn-secondary" onclick="showUserModal('${u.name}','${u.email}','${u.phone}','${u.role}','${u.dept}','${u.up}')">编辑</button> ${u.status==='启用'?`<button class="btn btn-sm btn-danger" onclick="showConfirmModal('禁用用户','确定要禁用用户「${u.name}」吗？禁用后该用户将无法登录系统。',function(){closeModal();showToast('用户已禁用','warning')})">禁用</button>`:`<button class="btn btn-sm btn-success" onclick="showConfirmModal('启用用户','确定要重新启用用户「${u.name}」吗？',function(){closeModal();showToast('用户已启用','success')})">启用</button>`}</td>
        </tr>`).join('')}
      </tbody></table></div>
    </div>`;
}

function showRolesTab() {
  const roles = [
    { name:'管理员', code:'admin', users:1, desc:'拥有全部权限', preset:true },
    { name:'BD主管', code:'manager', users:1, desc:'团队管理+审批', preset:true },
    { name:'BD', code:'bd', users:3, desc:'一线销售操作', preset:true },
    { name:'财务', code:'finance', users:1, desc:'结算+合同复审', preset:true },
  ];
  document.getElementById('permContent').innerHTML = `
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:16px">
      ${roles.map(r => `<div class="card" style="cursor:pointer" onclick="showRoleDetailModal('${r.name}','${r.code}',${r.users},'${r.desc}')">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
          <h3 style="font-size:16px;font-weight:600">${r.name}</h3>
          <span class="tag tag-blue">${r.code}</span>
        </div>
        <p style="font-size:13px;color:var(--text-2);margin-bottom:12px">${r.desc}</p>
        <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--text-3)">
          <span><i class="ri-user-line"></i> ${r.users} 个用户</span>
          <span>${r.preset ? '系统预置' : '自定义'}</span>
        </div>
      </div>`).join('')}
    </div>`;
}

// ═══════════════════════════════════════
//  LOGS
// ═══════════════════════════════════════
function renderLogs(c) {
  const logs = [
    { time:'14:30:25', user:'张三', module:'线索管理', action:'新建线索「深圳跨境电商科技」', ip:'10.0.1.35', sensitive:false },
    { time:'14:25:30', user:'李经理', module:'合同管理', action:'审批通过 C2026-015', ip:'10.0.1.52', sensitive:true },
    { time:'14:20:10', user:'管理员', module:'权限管理', action:'修改角色权限「BD主管」', ip:'10.0.1.10', sensitive:true },
    { time:'14:15:45', user:'王财务', module:'分润结算', action:'审核结算单 S2026-H1-001', ip:'10.0.1.60', sensitive:true },
    { time:'13:50:00', user:'李四', module:'客户管理', action:'更新客户「GHI Trading」状态为谈判中', ip:'10.0.1.38', sensitive:false },
    { time:'13:30:12', user:'王五', module:'合同管理', action:'创建合同 C2026-017', ip:'10.0.1.42', sensitive:false },
    { time:'12:00:00', user:'系统', module:'客户管理', action:'自动回收客户「义乌小商品」到公海', ip:'系统', sensitive:false },
    { time:'11:45:30', user:'管理员', module:'权限管理', action:'禁用用户「前员工」', ip:'10.0.1.10', sensitive:true },
    { time:'10:30:00', user:'张三', module:'线索管理', action:'添加跟进记录（电话）', ip:'10.0.1.35', sensitive:false },
    { time:'09:10:15', user:'管理员', module:'分润结算', action:'修改基础提成比例 4%→5%', ip:'10.0.1.10', sensitive:true },
  ];
  c.innerHTML = `
    <div class="page-header"><h2>操作日志</h2><div class="page-header-actions">
      <button class="btn btn-secondary" onclick="showExportModal()"><i class="ri-download-2-line"></i> 导出</button>
    </div></div>
    <div class="section-card">
      <div style="padding:16px 20px;border-bottom:1px solid var(--border)">
        <div class="filter-bar">
          <select><option>全部操作人</option><option>张三</option><option>李经理</option><option>管理员</option><option>王财务</option></select>
          <select><option>全部模块</option><option>线索管理</option><option>客户管理</option><option>合同管理</option><option>分润结算</option><option>权限管理</option></select>
          <select><option>全部类型</option><option>创建</option><option>更新</option><option>删除</option><option>审批</option></select>
          <label class="checkbox-label" style="font-size:13px"><input type="checkbox"> 仅看敏感操作</label>
        </div>
      </div>
      <div class="table-wrap"><table><thead><tr><th>时间</th><th>操作人</th><th>模块</th><th>操作描述</th><th>IP</th><th>标记</th></tr></thead><tbody>
        ${logs.map(l => `<tr>
          <td style="color:var(--text-3);font-family:monospace">${l.time}</td><td>${l.user}</td>
          <td><span class="tag tag-gray">${l.module}</span></td>
          <td>${l.action}</td><td style="color:var(--text-3);font-family:monospace;font-size:12px">${l.ip}</td>
          <td>${l.sensitive ? '<span style="color:var(--error)">🔴</span>' : ''}</td>
        </tr>`).join('')}
      </tbody></table></div>
      <div class="pagination"><span>共 3,258 条记录</span><div class="pagination-pages"><button class="active">1</button><button>2</button><button>3</button><button>...</button><button>163</button></div></div>
    </div>`;
}

// ═══════════════════════════════════════
//  DETAIL PAGES
// ═══════════════════════════════════════

// ─── Lead Detail ───
function showLeadDetail(id) {
  const l = leadsData.find(x => x.id === id);
  if (!l) return;
  const c = document.getElementById('content');
  document.getElementById('breadcrumb').textContent = '线索管理 / ' + l.company;
  const statusTag = s => ({ '新建':'tag-blue','已分配':'tag-purple','跟进中':'tag-orange','已转化':'tag-green','已关闭':'tag-gray' }[s] || 'tag-gray');
  const scoreClass = lv => ({ A:'score-a', B:'score-b', C:'score-c', D:'score-d' }[lv] || '');
  c.innerHTML = `
    <div class="page-header"><div style="display:flex;align-items:center;gap:12px">
      <button class="btn btn-secondary btn-sm" onclick="renderPage('leads')"><i class="ri-arrow-left-line"></i> 返回</button>
      <h2>${l.company}</h2><span class="tag ${statusTag(l.status)}">${l.status}</span>
    </div><div class="page-header-actions">
      <button class="btn btn-secondary" onclick="showEditLeadModal('${l.id}')"><i class="ri-edit-line"></i> 编辑</button>
      ${l.status==='跟进中'?'<button class="btn btn-success" onclick="showConvertLeadModal(\x27'+l.id+'\x27)"><i class="ri-exchange-line"></i> 转为客户</button>':''}
    </div></div>
    <div class="section-grid">
      <div class="section-card">
        <div class="section-card-header"><h3>基本信息</h3></div>
        <div class="section-card-body">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
            <div class="detail-field"><span class="detail-label">线索编号</span><span class="detail-value">${l.id}</span></div>
            <div class="detail-field"><span class="detail-label">评分等级</span><span class="detail-value"><span class="score ${scoreClass(l.level)}" style="font-size:16px">${l.level}-${l.score}</span></span></div>
            <div class="detail-field"><span class="detail-label">联系人</span><span class="detail-value">${l.contact}</span></div>
            <div class="detail-field"><span class="detail-label">联系电话</span><span class="detail-value">${l.phone}</span></div>
            <div class="detail-field"><span class="detail-label">来源渠道</span><span class="detail-value"><span class="tag ${l.source==='渠道推荐'?'tag-purple':l.source==='手动录入'?'tag-blue':'tag-gray'}">${l.source}</span></span></div>
            <div class="detail-field"><span class="detail-label">负责人</span><span class="detail-value">${l.owner}</span></div>
            <div class="detail-field"><span class="detail-label">创建时间</span><span class="detail-value">${l.date}</span></div>
            <div class="detail-field"><span class="detail-label">最近更新</span><span class="detail-value">2026-03-24 14:30</span></div>
          </div>
          <div class="detail-field" style="margin-top:16px"><span class="detail-label">需求描述</span><span class="detail-value" style="color:var(--text-2)">客户主营跨境电商分销业务，目前使用 Excel 管理客户和订单，希望寻找一套 CRM 系统来提升团队协作效率，尤其关注分润结算和 ERP 对接能力。</span></div>
        </div>
      </div>
      <div class="section-card">
        <div class="section-card-header"><h3>跟进记录</h3><button class="btn btn-sm btn-primary" onclick="showFollowUpModal()"><i class="ri-add-line"></i> 添加</button></div>
        <div class="section-card-body" style="padding:0">
          <div class="timeline">
            <div class="timeline-item"><div class="timeline-dot blue"></div><div class="timeline-content"><div class="timeline-head"><strong>张三</strong> 电话沟通<span class="timeline-time">03-24 14:30</span></div><p>与张总电话沟通了 30 分钟，确认了对 CRM 系统的核心需求：1) 分润自动计算 2) ERP 数据同步。计划安排产品演示。</p></div></div>
            <div class="timeline-item"><div class="timeline-dot green"></div><div class="timeline-content"><div class="timeline-head"><strong>张三</strong> 微信沟通<span class="timeline-time">03-22 10:00</span></div><p>发送了产品介绍资料，客户表示很感兴趣，要求安排详细沟通。</p></div></div>
            <div class="timeline-item"><div class="timeline-dot purple"></div><div class="timeline-content"><div class="timeline-head"><strong>系统</strong> 自动分配<span class="timeline-time">03-20 09:15</span></div><p>线索通过轮询规则自动分配给 BD 张三。</p></div></div>
            <div class="timeline-item"><div class="timeline-dot orange"></div><div class="timeline-content"><div class="timeline-head"><strong>系统</strong> 线索创建<span class="timeline-time">03-20 09:00</span></div><p>渠道合作伙伴推荐，系统自动评分 85 分 (A级)。</p></div></div>
          </div>
        </div>
      </div>
    </div>`;
}

// ─── Customer Detail ───
function showCustomerDetail(id) {
  const cu = customersData.find(x => x.id === id);
  if (!cu) return;
  const c = document.getElementById('content');
  document.getElementById('breadcrumb').textContent = '客户管理 / ' + cu.company;
  const statusTag = s => {
    const map = { 
      '01-信息收集':'tag-blue',
      '02-入驻审核':'tag-purple',
      '03-运营风控':'tag-orange',
      '04-合同签约':'tag-indigo',
      '05-产品报价':'tag-cyan',
      '06-正常运营':'tag-green',
      '07-不合作完结':'tag-gray'
    };
    return map[s] || 'tag-gray';
  };
  c.innerHTML = `
    <div class="page-header"><div style="display:flex;align-items:center;gap:12px">
      <button class="btn btn-secondary btn-sm" onclick="renderPage('customers')"><i class="ri-arrow-left-line"></i> 返回</button>
      <h2>${cu.company}</h2><span class="tag ${statusTag(cu.status)}">${cu.status}</span><span class="score score-${cu.level.toLowerCase()}" style="font-size:16px">${cu.level}级</span>
    </div><div class="page-header-actions">
      <button class="btn btn-secondary" onclick="showEditCustomerModal('${cu.id}')"><i class="ri-edit-line"></i> 编辑</button>
      <button class="btn btn-primary" onclick="showVisitModal('${cu.company}')"><i class="ri-map-pin-line"></i> 拜访签到</button>
    </div></div>
    <div class="kpi-grid" style="grid-template-columns:repeat(4,1fr);margin-bottom:20px">
      <div class="card" style="border-left:4px solid var(--primary)">
        <div class="card-title">SC GMV (YTD)</div>
        <div class="card-value" style="color:var(--primary)">${cu.perfSnapshot?.sc_ytd || '—'}</div>
      </div>
      <div class="card" style="border-left:4px solid #1D4ED8">
        <div class="card-title">VC GMV (YTD)</div>
        <div class="card-value" style="color:#1D4ED8">${cu.perfSnapshot?.vc_ytd || '—'}</div>
      </div>
      <div class="card" style="border-left:4px solid var(--warning)">
        <div class="card-title">最近周 GMV</div>
        <div class="card-value" style="color:var(--warning)">${cu.perfSnapshot?.weekly || '—'}</div>
      </div>
      <div class="card" style="border-left:4px solid var(--success)">
        <div class="card-title">评估 ASIN GMV</div>
        <div class="card-value" style="color:var(--success)">${cu.perfSnapshot?.asin_gmv || '—'}</div>
      </div>
    </div>
    <div class="section-grid">
      <div class="section-card">
        <div class="section-card-header"><h3><i class="ri-team-line" style="margin-right:6px"></i>团队协同角色</h3></div>
        <div class="section-card-body">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
            <div class="detail-field"><span class="detail-label">BD 负责人</span><span class="detail-value"><i class="ri-user-star-line"></i> ${cu.roles?.bd || cu.owner}</span></div>
            <div class="detail-field"><span class="detail-label">运营负责人</span><span class="detail-value"><i class="ri-customer-service-2-line"></i> ${cu.roles?.ops || '—'}</span></div>
          </div>
        </div>
      </div>
      <div class="section-card">
        <div class="section-card-header"><h3><i class="ri-compass-3-line" style="margin-right:6px"></i>下一步行动 (Next Action)</h3></div>
        <div class="section-card-body" style="background:var(--primary-bg);border-radius:0 0 8px 8px">
          <div style="font-size:15px;font-weight:600;color:var(--primary);margin-bottom:8px">当前任务：</div>
          <p style="font-size:14px;color:var(--text-1);line-height:1.6">${cu.nextAction || '暂无计划，请尽快添加后续跟进动作'}</p>
        </div>
      </div>
    </div>
    <div class="section-grid" style="margin-top:20px">
      <div class="section-card">
        <div class="section-card-header"><h3>客户画像</h3></div>
        <div class="section-card-body">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:16px">
            <div class="detail-field" style="padding:12px;background:var(--primary-bg);border-radius:6px;border:1px dashed var(--primary)">
              <span class="detail-label" style="color:var(--primary)">店铺账号/名称</span>
              <span class="detail-value" style="color:var(--primary);font-weight:700;font-size:16px">${cu.storeName || '—'}</span>
            </div>
            <div class="detail-field" style="padding:12px;background:#f0f7ff;border-radius:6px;border:1px dashed #2563eb">
              <span class="detail-label" style="color:#2563eb">亚马逊品类 (GL)</span>
              <span class="detail-value" style="color:#2563eb;font-weight:700;font-size:16px">${cu.roles?.gl || '—'}</span>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:16px">
            <div class="detail-field"><span class="detail-label">客户编号</span><span class="detail-value">${cu.id}</span></div>
            <div class="detail-field"><span class="detail-label">公司名称</span><span class="detail-value">${cu.company}</span></div>
            <div class="detail-field"><span class="detail-label">城市</span><span class="detail-value">${cu.city}</span></div>
            
            <div class="detail-field"><span class="detail-label">年GMV</span><span class="detail-value">${cu.gmv}</span></div>
            <div class="detail-field"><span class="detail-label">主营品牌名称</span><span class="detail-value">${cu.brand}</span></div>
            <div class="detail-field"><span class="detail-label">主营类目</span><span class="detail-value">${cu.category}</span></div>
            
            <div class="detail-field"><span class="detail-label">是否有专利/认证</span><span class="detail-value">${cu.patent}</span></div>
            <div class="detail-field"><span class="detail-label">采购交期</span><span class="detail-value">${cu.leadTime}</span></div>
            <div class="detail-field"><span class="detail-label">账号属性 SC/VC</span><span class="detail-value">${cu.accountAttr}</span></div>
            
            <div class="detail-field"><span class="detail-label">海外仓分布</span><span class="detail-value">${cu.warehouse}</span></div>
            <div class="detail-field"><span class="detail-label">姓名 (联系人)</span><span class="detail-value">${cu.contact}</span></div>
            <div class="detail-field"><span class="detail-label">电话</span><span class="detail-value">${cu.phone}</span></div>
            
            <div class="detail-field"><span class="detail-label">职位</span><span class="detail-value">${cu.position}</span></div>
            <div class="detail-field"><span class="detail-label">转化来源</span><span class="detail-value">线索转化</span></div>
          </div>
        </div>
      </div>
      <div class="section-card">
        <div class="section-card-header"><h3>跟进记录</h3><button class="btn btn-sm btn-primary" onclick="showFollowUpModal()"><i class="ri-add-line"></i> 添加</button></div>
        <div class="section-card-body" style="padding:0">
          <div class="timeline">
            <div class="timeline-item"><div class="timeline-dot green"></div><div class="timeline-content"><div class="timeline-head"><strong>${cu.owner || '张三'}</strong> 上门拜访<span class="timeline-time">03-23 15:00</span></div><p>拜访客户总部，参观了仓库和运营团队。客户对系统功能满意，计划下周签约。</p></div></div>
            <div class="timeline-item"><div class="timeline-dot blue"></div><div class="timeline-content"><div class="timeline-head"><strong>${cu.owner || '张三'}</strong> 产品演示<span class="timeline-time">03-18 14:00</span></div><p>远程演示了 CRM 核心功能，重点展示分润结算模块和报表功能。</p></div></div>
            <div class="timeline-item"><div class="timeline-dot orange"></div><div class="timeline-content"><div class="timeline-head"><strong>${cu.owner || '张三'}</strong> 电话跟进<span class="timeline-time">03-12 10:30</span></div><p>跟进需求确认，客户要求增加自定义报表功能。</p></div></div>
          </div>
        </div>
      </div>
    </div>
    <div class="section-grid" style="margin-top:20px">
      <div class="section-card" style="grid-column:1/-1">
        <div class="section-card-header">
          <h3>ASIN 授权商品</h3>
          <div>
             <button class="btn btn-sm btn-secondary" onclick="showImportModal('ASIN', true)"><i class="ri-upload-2-line"></i> 批量导入</button>
             <button class="btn btn-sm btn-primary" onclick="showToast('添加功能演示', 'info')"><i class="ri-add-line"></i> 手动添加</button>
          </div>
        </div>
        <div class="section-card-body" style="padding:0">
          <div class="table-wrap" style="overflow-x:auto;">
            <table style="min-width: 2500px; white-space: nowrap;">
            <thead>
              <tr>
                <th>站点</th><th>类目GL</th><th>品牌名</th><th>产品名称</th><th>SPU</th>
                <th>SKU</th><th>ASIN</th><th>平均日销</th><th>VC供价($)</th><th>采购成本($)</th>
                <th>头程运费($)</th><th>平台佣金比例(%)</th><th>FBA配送费($)</th><th>广告花费占比(%)</th>
                <th>单包装长(inch)</th><th>单包装宽(inch)</th><th>单包装高(inch)</th><th>单个包装重量(lb)</th>
                <th>退货&退款率(%)</th><th>FBA库存</th><th>海外仓库存</th><th>仓库数量</th>
                <th>仓库区域分布</th><th>Review</th><th>VC BAT活动价</th><th>上拉/消费券</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>US</td><td>Electronics</td><td>SoundMax</td><td>无线蓝牙耳机 降噪版 Pro / Wireless Earbuds Pro</td><td>SM-EB-01</td>
                <td>BT-EAR-PRO-01</td><td style="font-family:monospace;font-weight:600;color:var(--primary)">B08XYZ1234</td><td>120</td><td>25.50</td><td>12.00</td>
                <td>1.50</td><td>15%</td><td>3.20</td><td>10%</td>
                <td>4.5</td><td>3.2</td><td>1.8</td><td>0.35</td>
                <td>2.5%</td><td>1500</td><td>5000</td><td>3</td>
                <td>美西-1/美东-1/美中-1</td><td>4.8/1250</td><td>19.99</td><td>5% Coupon</td>
              </tr>
              <tr>
                <td>EU</td><td>Sports</td><td>AquaFit</td><td>便携式运动水壶 1000ml / Sports Water Bottle 1L</td><td>AF-WB-02</td>
                <td>SPORT-BOT-1L</td><td style="font-family:monospace;font-weight:600;color:var(--primary)">B08XYZ5678</td><td>85</td><td>12.00</td><td>4.50</td>
                <td>0.80</td><td>15%</td><td>4.10</td><td>8%</td>
                <td>10.2</td><td>3.5</td><td>3.5</td><td>0.65</td>
                <td>1.2%</td><td>800</td><td>3000</td><td>2</td>
                <td>英-1/德-1</td><td>4.6/850</td><td>9.99</td><td>无</td>
              </tr>
              <tr>
                <td>US</td><td>Home</td><td>Lumix</td><td>智能护眼台灯 / Smart Desk Lamp</td><td>LM-DL-03</td>
                <td>SMART-LAMP-US</td><td style="font-family:monospace;font-weight:600;color:var(--primary)">B08XYZ9012</td><td>45</td><td>35.00</td><td>15.50</td>
                <td>2.50</td><td>15%</td><td>5.50</td><td>12%</td>
                <td>15.0</td><td>6.0</td><td>4.5</td><td>2.10</td>
                <td>3.8%</td><td>0</td><td>1200</td><td>1</td>
                <td>美西-1</td><td>4.3/320</td><td>29.99</td><td>$5 Coupon</td>
              </tr>
            </tbody>
          </table>
          </div>
          ${cu.status!=='已签约'? '<div style="background:#FEE2E2;border:1px solid #FECACA;border-radius:0 0 8px 8px;padding:12px 16px;font-size:13px;color:#991B1B;display:flex;align-items:center;gap:8px"><i class="ri-alert-fill"></i> <strong>提示：</strong>在创建合同前，必须至少导入一条在售状态的 ASIN 数据。</div>':''}
        </div>
      </div>
    </div>
    <div class="section-card" style="margin-top:20px">
      <div class="section-card-header"><h3>关联合同</h3></div>
      ${cu.contracts > 0 ? `<div class="table-wrap"><table><thead><tr><th>合同编号</th><th>标题</th><th>金额</th><th>状态</th><th>签约日期</th></tr></thead><tbody>
        ${contractsData.filter(ct => ct.customer === cu.company).map(ct => `<tr>
          <td style="color:var(--primary);font-weight:500;cursor:pointer" onclick="showContractDetail('${ct.no}')">${ct.no}</td>
          <td>${ct.title}</td><td style="font-weight:600">${ct.amount > 0 ? '¥'+fmtMoney(ct.amount) : '—'}</td>
          <td><span class="tag ${({'已生效':'tag-green','待审批':'tag-purple','已通过':'tag-blue','已驳回':'tag-red','已到期':'tag-gray'})[ct.status]||'tag-gray'}">${ct.status}</span></td>
          <td style="color:var(--text-3)">${ct.date}</td>
        </tr>`).join('')}
      </tbody></table></div>` : '<div class="empty" style="padding:30px"><i class="ri-file-text-line"></i><p>暂无关联合同</p></div>'}
    </div>`;
}

// ─── Contract Detail ───
function showContractDetail(no) {
  const ct = contractsData.find(x => x.no === no);
  if (!ct) return;
  const c = document.getElementById('content');
  document.getElementById('breadcrumb').textContent = '合同管理 / ' + ct.no;
  const statusTag = s => ({ '草稿':'tag-gray','待审批':'tag-purple','已通过':'tag-blue','已生效':'tag-green','已驳回':'tag-red','已到期':'tag-gray','已终止':'tag-red' }[s] || 'tag-gray');
  c.innerHTML = `
    <div class="page-header"><div style="display:flex;align-items:center;gap:12px">
      <button class="btn btn-secondary btn-sm" onclick="renderPage('contracts')"><i class="ri-arrow-left-line"></i> 返回</button>
      <h2>${ct.no}</h2><span class="tag ${statusTag(ct.status)}">${ct.status}</span>
    </div><div class="page-header-actions">
      ${ct.status==='待审批'?'<button class="btn btn-danger" onclick="showToast(\x27已驳回\x27,\x27warning\x27)"><i class="ri-close-line"></i> 驳回</button><button class="btn btn-success" onclick="showToast(\x27审批通过！\x27,\x27success\x27)"><i class="ri-check-line"></i> 通过</button>':''}
      <button class="btn btn-secondary" onclick="showPrintPreview('${ct.no}')"><i class="ri-printer-line"></i> 打印</button>
    </div></div>
    <div class="section-grid">
      <div class="section-card">
        <div class="section-card-header"><h3>合同信息</h3></div>
        <div class="section-card-body">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
            <div class="detail-field"><span class="detail-label">合同编号</span><span class="detail-value" style="color:var(--primary);font-weight:600">${ct.no}</span></div>
            <div class="detail-field"><span class="detail-label">合同标题</span><span class="detail-value">${ct.title}</span></div>
            <div class="detail-field"><span class="detail-label">关联客户</span><span class="detail-value" style="color:var(--primary);cursor:pointer" onclick="showCustomerDetail('${customersData.find(x=>x.company===ct.customer)?.id||'C001'}')">${ct.customer} ↗</span></div>
            <div class="detail-field"><span class="detail-label">合同类型</span><span class="detail-value"><span class="tag tag-gray">${ct.type}</span></span></div>
            <div class="detail-field"><span class="detail-label">合同金额</span><span class="detail-value" style="font-size:20px;font-weight:700;color:var(--primary)">${ct.amount > 0 ? '¥'+ct.amount.toLocaleString() : '—'}</span></div>
            <div class="detail-field"><span class="detail-label">创建人</span><span class="detail-value">${ct.owner}</span></div>
            <div class="detail-field"><span class="detail-label">开始日期</span><span class="detail-value">${ct.date}</span></div>
            <div class="detail-field"><span class="detail-label">结束日期</span><span class="detail-value">2027-03-23</span></div>
          </div>
        </div>
      </div>
      <div class="section-card">
        <div class="section-card-header"><h3>审批流程</h3></div>
        <div class="section-card-body" style="padding:0">
          <div class="timeline">
            <div class="timeline-item"><div class="timeline-dot ${ct.status==='已驳回'?'red':'green'}"></div><div class="timeline-content"><div class="timeline-head"><strong>${ct.status==='待审批'?'待审批':'李经理'}</strong> ${ct.status==='待审批'?'等待审批中...':'主管审批'}<span class="timeline-time">${ct.status==='待审批'?'进行中':ct.date+' 16:00'}</span></div>${ct.status!=='待审批'?'<p>审批意见：合同内容审核通过，金额和条款符合公司规定。</p>':''}</div></div>
            ${ct.status!=='待审批'&&ct.status!=='草稿'?`<div class="timeline-item"><div class="timeline-dot blue"></div><div class="timeline-content"><div class="timeline-head"><strong>王财务</strong> 财务复审<span class="timeline-time">${ct.date} 15:00</span></div><p>财务复审通过，确认付款条款和发票要求。</p></div></div>`:'<div class="timeline-item"><div class="timeline-dot"></div><div class="timeline-content"><div class="timeline-head" style="color:var(--text-3)">王财务 财务复审<span class="timeline-time">待流转</span></div></div></div>'}
            <div class="timeline-item"><div class="timeline-dot orange"></div><div class="timeline-content"><div class="timeline-head"><strong>${ct.owner}</strong> 提交审批<span class="timeline-time">${ct.date} 10:30</span></div><p>合同起草完成，提交审批流程。</p></div></div>
            <div class="timeline-item"><div class="timeline-dot purple"></div><div class="timeline-content"><div class="timeline-head"><strong>${ct.owner}</strong> 创建合同<span class="timeline-time">${ct.date} 09:00</span></div><p>草拟合同，关联客户「${ct.customer}」。</p></div></div>
          </div>
        </div>
      </div>
    </div>
    ${ct.amount > 0 ? `<div class="section-card" style="margin-top:20px">
      <div class="section-card-header"><h3>提成预估</h3></div>
      <div class="section-card-body" style="background:var(--primary-bg);border-radius:0 0 8px 8px">
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:20px;text-align:center">
          <div><div style="font-size:12px;color:var(--text-2);margin-bottom:4px">合同金额</div><div style="font-size:22px;font-weight:700">¥${fmtMoney(ct.amount)}</div></div>
          <div><div style="font-size:12px;color:var(--text-2);margin-bottom:4px">预估提成 (${ct.amount>=2000000?'8':ct.amount>=1000000?'7':ct.amount>=500000?'6':'5'}%)</div><div style="font-size:22px;font-weight:700;color:var(--primary)">¥${fmtMoney(Math.round(ct.amount*(ct.amount>=2000000?0.08:ct.amount>=1000000?0.07:ct.amount>=500000?0.06:0.05)))}</div></div>
          <div><div style="font-size:12px;color:var(--text-2);margin-bottom:4px">主管分润 (20%)</div><div style="font-size:22px;font-weight:700;color:var(--success)">¥${fmtMoney(Math.round(ct.amount*(ct.amount>=2000000?0.08:ct.amount>=1000000?0.07:ct.amount>=500000?0.06:0.05)*0.2))}</div></div>
        </div>
      </div>
    </div>` : ''}`;
}

// ─── Follow-up Modal ───
function showFollowUpModal() {
  showModal('添加跟进记录', `<div class="modal-form">
    <div class="form-group"><label>跟进方式 <span class="req">*</span></label><select>
      <option>电话沟通</option><option>微信沟通</option><option>上门拜访</option><option>视频会议</option><option>邮件沟通</option>
    </select></div>
    <div class="form-group"><label>跟进时间 <span class="req">*</span></label><input type="datetime-local"></div>
    <div class="form-group"><label>跟进内容 <span class="req">*</span></label><textarea placeholder="请描述本次跟进的详细内容..."></textarea></div>
    <div class="form-group"><label>下次跟进计划</label><input type="date" placeholder="请选择下次跟进日期"></div>
  </div>`, `<button class="btn btn-secondary" onclick="closeModal()">取消</button><button class="btn btn-primary" onclick="closeModal();showToast('跟进记录已添加','success')">保存</button>`);
}

// ═══════════════════════════════════════
//  EDIT MODALS & ACTIONS
// ═══════════════════════════════════════

// ─── Confirm Dialog ───
function showConfirmModal(title, message, onConfirm) {
  window._confirmCallback = onConfirm;
  showModal(title, `<div style="padding:8px 0"><p style="font-size:14px;color:var(--text-2);line-height:1.7">${message}</p></div>`,
    `<button class="btn btn-secondary" onclick="closeModal()">取消</button><button class="btn btn-danger" onclick="window._confirmCallback && window._confirmCallback()">确认</button>`);
}

// ─── Edit Lead ───
function showEditLeadModal(id) {
  const l = leadsData.find(x => x.id === id);
  if (!l) return;
  showModal('编辑线索 — ' + l.company, `<div class="modal-form">
    <div class="form-group"><label>公司名称 <span class="req">*</span></label><input value="${l.company}"></div>
    <div class="form-group"><label>联系人 <span class="req">*</span></label><input value="${l.contact}"></div>
    <div class="form-group"><label>联系电话 <span class="req">*</span></label><input value="${l.phone}"></div>
    <div class="form-group"><label>邮箱</label><input value="${l.contact.charAt(0).toLowerCase()}@${l.company.includes('Ltd')?'ghi':'company'}.com"></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
      <div class="form-group"><label>线索来源</label><select>
        <option ${l.source==='手动录入'?'selected':''}>手动录入</option>
        <option ${l.source==='渠道推荐'?'selected':''}>渠道推荐</option>
        <option ${l.source==='批量导入'?'selected':''}>批量导入</option>
      </select></div>
      <div class="form-group"><label>负责人</label><select>
        <option ${l.owner==='张三'?'selected':''}>张三</option>
        <option ${l.owner==='李四'?'selected':''}>李四</option>
        <option ${l.owner==='王五'?'selected':''}>王五</option>
        <option ${l.owner==='—'?'selected':''}>待分配</option>
      </select></div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
      <div class="form-group"><label>状态</label><select>
        <option ${l.status==='新建'?'selected':''}>新建</option>
        <option ${l.status==='已分配'?'selected':''}>已分配</option>
        <option ${l.status==='跟进中'?'selected':''}>跟进中</option>
        <option ${l.status==='已转化'?'selected':''}>已转化</option>
        <option ${l.status==='已关闭'?'selected':''}>已关闭</option>
      </select></div>
      <div class="form-group"><label>评分 (0-100)</label><input type="number" value="${l.score}" min="0" max="100"></div>
    </div>
    <div class="form-group"><label>需求描述</label><textarea placeholder="请描述客户需求...">客户主营跨境电商分销业务，希望寻找一套 CRM 系统来提升团队协作效率。</textarea></div>
  </div>`, `<button class="btn btn-secondary" onclick="closeModal()">取消</button><button class="btn btn-primary" onclick="closeModal();showToast('线索信息已保存','success');showLeadDetail('${id}')">保存</button>`);
}

// ─── Convert Lead to Customer ───
function showConvertLeadModal(id) {
  const l = leadsData.find(x => x.id === id);
  if (!l) return;
  showModal('转化线索为客户', `<div class="modal-form">
    <div style="background:var(--primary-bg);border-radius:8px;padding:16px;margin-bottom:16px">
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px"><i class="ri-information-line" style="color:var(--primary)"></i><strong style="font-size:14px">转化确认</strong></div>
      <p style="font-size:13px;color:var(--text-2)">将线索「${l.company}」转化为正式客户后，该线索将标记为"已转化"状态，并在客户模块中创建新的客户记录。</p>
    </div>
    <div class="form-group"><label>客户名称</label><input value="${l.company}" readonly style="background:#f5f5f5"></div>
    <div class="form-group"><label>转化初始进度 <span class="req">*</span></label><select>
      <option selected>01-信息收集</option>
      <option>02-入驻审核</option>
      <option>03-运营风控</option>
    </select></div>
    <div class="form-group"><label>负责BD <span class="req">*</span></label><select>
      <option ${l.owner==='张三'?'selected':''}>张三</option>
      <option ${l.owner==='李四'?'selected':''}>李四</option>
      <option ${l.owner==='王五'?'selected':''}>王五</option>
    </select></div>
    <div class="form-group"><label>备注</label><textarea placeholder="转化备注..."></textarea></div>
  </div>`, `<button class="btn btn-secondary" onclick="closeModal()">取消</button><button class="btn btn-success" onclick="closeModal();showToast('线索已成功转化为客户！','success');renderPage('customers')">确认转化</button>`);
}

// ─── Edit Customer ───
function showEditCustomerModal(id) {
  const cu = customersData.find(x => x.id === id);
  if (!cu) return;
  showModal('编辑客户 — ' + cu.company, `<div class="modal-form">
    <div class="form-group"><label>公司名称 <span class="req">*</span></label><input value="${cu.company}"></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
      <div class="form-group"><label>联系人 <span class="req">*</span></label><input value="${cu.contact}"></div>
      <div class="form-group"><label>联系电话 <span class="req">*</span></label><input value="${cu.phone}"></div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
      <div class="form-group"><label>邮箱</label><input value="${cu.contact.charAt(0).toLowerCase()}@company.com"></div>
      <div class="form-group"><label>行业</label><select>
        <option selected>跨境电商</option><option>外贸</option><option>物流</option><option>供应链</option>
      </select></div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
      <div class="form-group"><label>客户等级</label><select>
        <option ${cu.level=== 'A'? 'selected': ''}>A级</option>
        <option ${cu.level=== 'B'? 'selected': ''}>B级</option>
        <option ${cu.level=== 'C'? 'selected': ''}>C级</option>
      </select></div>
      <div class="form-group"><label>跟进进度</label><select>
        <option ${cu.status=== '01-信息收集'? 'selected': ''}>01-信息收集</option>
        <option ${cu.status=== '02-入驻审核'? 'selected': ''}>02-入驻审核</option>
        <option ${cu.status=== '03-运营风控'? 'selected': ''}>03-运营风控</option>
        <option ${cu.status=== '04-合同签约'? 'selected': ''}>04-合同签约</option>
        <option ${cu.status=== '05-产品报价'? 'selected': ''}>05-产品报价</option>
        <option ${cu.status=== '06-正常运营'? 'selected': ''}>06-正常运营</option>
        <option ${cu.status=== '07-不合作完结'? 'selected': ''}>07-不合作完结</option>
      </select></div>
    </div>
    <div class="form-group"><label>店铺账号/名称 <span class="req">*</span></label><input value="${cu.storeName || ''}" placeholder="如：VC001-US"></div>
    <div class="form-group"><label>后续动作 (Next Action) <span class="req">*</span></label><input value="${cu.nextAction || ''}" placeholder="请输入下一步待办任务..."></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
      <div class="form-group"><label>亚马逊品类 (GL)</label><input value="${cu.roles?.gl || ''}" placeholder="如：3C配件"></div>
      <div class="form-group"><label>运营负责人</label><input value="${cu.roles?.ops || ''}" placeholder="如：小陈"></div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
      <div class="form-group"><label>负责人</label><select>
        <option ${cu.owner==='张三'?'selected':''}>张三</option>
        <option ${cu.owner==='李四'?'selected':''}>李四</option>
        <option ${cu.owner==='王五'?'selected':''}>王五</option>
      </select></div>
      <div class="form-group"><label>公司规模</label><select>
        <option>1-50 人</option><option selected>50-200 人</option><option>200-500 人</option><option>500+ 人</option>
      </select></div>
    </div>
    <div class="form-group"><label>公司地址</label><input value="${cu.company.includes('深圳')?'广东省深圳市南山区科技园':cu.company.includes('杭州')?'浙江省杭州市西湖区':''}"></div>
    <div class="form-group"><label>备注</label><textarea placeholder="客户备注..."></textarea></div>
  </div>`, `<button class="btn btn-secondary" onclick="closeModal()">取消</button><button class="btn btn-primary" onclick="closeModal();showToast('客户信息已保存','success');showCustomerDetail('${id}')">保存</button>`);
}

// ─── Create Customer ───
function showCreateCustomerModal() {
  showModal('新建客户', `<div class="modal-form">
    <div style="background:var(--primary-bg);border-radius:8px;padding:12px 16px;margin-bottom:16px;font-size:13px;color:var(--primary);display:flex;align-items:center;gap:8px">
      <i class="ri-information-line"></i> 通过此处新建的客户将跨过线索阶段，直接进入 CRM 客户库。
    </div>
    <div class="form-group"><label>公司名称 <span class="req">*</span></label><input placeholder="请输入完整公司名称"></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
      <div class="form-group"><label>所在城市</label><input placeholder="如：深圳"></div>
      <div class="form-group"><label>年GMV <span class="req">*</span></label><select>
        <option value="">请选择预计年GMV</option><option>$50万以下</option><option>$50万-$100万</option><option>$100万-$200万</option><option>$200万-$500万</option><option>$500万+</option>
      </select></div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
      <div class="form-group"><label>主营品牌名称</label><input placeholder="如：SoundMax"></div>
      <div class="form-group"><label>主营类目 <span class="req">*</span></label><select>
        <option value="">请选择主营类目</option><option>3C数码</option><option>家居</option><option>办公</option><option>户外</option><option>服装</option><option>百货</option><option>其他</option>
      </select></div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px">
      <div class="form-group"><label>专利/认证</label><select><option>齐全</option><option>部分</option><option>无</option></select></div>
      <div class="form-group"><label>采购交期</label><input placeholder="如：15天"></div>
      <div class="form-group"><label>账号属性</label><select><option>SC</option><option>VC</option><option>SC/VC</option></select></div>
    </div>
    <div class="form-group"><label>海外仓分布</label><input placeholder="如：美东/美西"></div>
    <hr style="border:0;border-top:1px dashed var(--border);margin:16px 0">
    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px">
      <div class="form-group"><label>姓名 <span class="req">*</span></label><input placeholder="联系人姓名"></div>
      <div class="form-group"><label>电话 <span class="req">*</span></label><input placeholder="手机号或座机"></div>
      <div class="form-group"><label>职位</label><input placeholder="如：采购总监"></div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:4px">
      <div class="form-group"><label>跟进进度 <span class="req">*</span></label><select>
        <option>01-信息收集</option><option>02-入驻审核</option><option>03-运营风控</option><option>04-合同签约</option><option>05-产品报价</option><option selected>06-正常运营</option><option>07-不合作完结</option>
      </select></div>
      <div class="form-group"><label>负责人 <span class="req">*</span></label><select><option selected>张三</option><option>李四</option><option>王五</option></select></div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
      <div class="form-group"><label>店铺账号/名称</label><input placeholder="如：VC001-US"></div>
      <div class="form-group"><label>亚马逊品类 (GL)</label><input placeholder="如：3C配件"></div>
    </div>
    <div class="form-group"><label>后续动作 (Next Action)</label><input placeholder="请输入下一步待办任务..."></div>
  </div>`, `<button class="btn btn-secondary" onclick="closeModal()">取消</button><button class="btn btn-primary" onclick="closeModal();showToast('客户新建成功','success');renderPage('customers')">创建客户</button>`);
}

// ─── Visit Check-in ───
function showVisitModal(company) {
  showModal('拜访签到 — ' + company, `<div class="modal-form">
    <div style="background:#F0FDF4;border:1px solid #BBF7D0;border-radius:8px;padding:16px;margin-bottom:16px;display:flex;align-items:center;gap:10px">
      <i class="ri-map-pin-2-fill" style="font-size:24px;color:var(--success)"></i>
      <div><div style="font-size:14px;font-weight:600;color:#166534">定位成功</div><div style="font-size:12px;color:#15803D;margin-top:2px">广东省深圳市南山区科技园南区T2栋</div></div>
    </div>
    <div class="form-group"><label>拜访目的 <span class="req">*</span></label><select>
      <option>首次拜访</option><option selected>日常拜访</option><option>产品演示</option><option>合同签约</option><option>售后服务</option>
    </select></div>
    <div class="form-group"><label>拜访对象</label><input placeholder="请输入拜访对象姓名"></div>
    <div class="form-group"><label>拜访备注 <span class="req">*</span></label><textarea placeholder="请描述本次拜访的主要内容和成果..."></textarea></div>
    <div class="form-group"><label>拜访照片</label>
      <div style="border:2px dashed var(--border);border-radius:8px;padding:24px;text-align:center;cursor:pointer;color:var(--text-3)" onclick="showToast('上传功能演示','info')">
        <i class="ri-camera-line" style="font-size:28px"></i><br><span style="font-size:13px">点击上传拜访现场照片</span>
      </div>
    </div>
  </div>`, `<button class="btn btn-secondary" onclick="closeModal()">取消</button><button class="btn btn-success" onclick="closeModal();showToast('拜访签到成功！','success')"><i class="ri-check-line"></i> 确认签到</button>`);
}

// ─── Import Modal ───
function showImportModal(type, isAsin = false) {
  const isCustomer = (type === '客户');
  const hints = isAsin ? 
    `<li>基于 <strong>ASIN信息收集表-Vendoroad.xlsx</strong> 模板导入</li>
     <li>单次导入上限 <strong>5000</strong> 条 ASIN 记录</li>
     <li>需包含 ASIN、商品名称、MSKU、品牌、店铺等必填项</li>
     <li>导入的 ASIN 默认状态为"在售"，支持重复覆盖更新</li>` : 
    `<li>仅支持 <strong>.xlsx</strong> 和 <strong>.csv</strong> 格式文件</li>
     <li>单次导入上限 <strong>500</strong> 条记录</li>
     <li>系统会自动去重（按公司名称+联系人）</li>
     <li>导入后默认状态为"${isCustomer ? '跟进中' : '新建'}"，${isCustomer ? '可选择统一分配负责人' : '需手动分配'}</li>`;

  showModal('批量导入' + type, `<div class="modal-form">
    <div style="background:var(--primary-bg);border-radius:8px;padding:16px;margin-bottom:16px">
      <h4 style="font-size:14px;margin-bottom:8px"><i class="ri-file-excel-2-line" style="color:var(--success)"></i> 导入说明</h4>
      <ul style="font-size:13px;color:var(--text-2);line-height:2;padding-left:16px">
        ${hints}
      </ul>
    </div>
    <div class="form-group"><label>1. 下载模板</label>
      <button class="btn btn-secondary" style="width:100%" onclick="showToast('模板下载中...','info')"><i class="ri-download-2-line"></i> 下载${isAsin?'ASIN信息收集表-Vendoroad':type+'导入模板'} (.xlsx)</button>
    </div>
    <div class="form-group"><label>2. 上传文件 <span class="req">*</span></label>
      <div style="border:2px dashed var(--border);border-radius:8px;padding:30px;text-align:center;cursor:pointer;transition:border-color .2s" onmouseover="this.style.borderColor='var(--primary)'" onmouseout="this.style.borderColor='var(--border)'" onclick="this.innerHTML='<div style=\\'display:flex;align-items:center;justify-content:center;gap:8px;color:var(--success)\\'><i class=\\'ri-file-excel-2-fill\\' style=\\'font-size:20px\\'></i><span>${isAsin?'ASIN_Data':'user_data'}_20260324.xlsx (12.5 KB)</span><i class=\\'ri-close-circle-line\\' style=\\'color:var(--text-3)\\'></i></div>'">
        <i class="ri-upload-cloud-2-line" style="font-size:32px;color:var(--text-3)"></i><br>
        <span style="font-size:13px;color:var(--text-3)">点击选择文件或拖拽文件到此处</span>
      </div>
    </div>
    <div class="form-group"><label>3. 重复处理策略</label><select>
      <option>${isAsin?'覆盖更新信息':'跳过重复记录'}</option><option>${isAsin?'跳过存在项':'覆盖重复记录'}</option><option>标记为异常记录</option>
    </select></div>
  </div>`, `<button class="btn btn-secondary" onclick="closeModal()">取消</button><button class="btn btn-primary" onclick="closeModal();showToast('正在导入，请稍候...','info');setTimeout(()=>showToast('成功导入 ${isAsin?'128':'23'} 条${type}记录','success'),1500)">开始导入</button>`);
}

// ─── Customer Pool ───
function showCustomerPool() {
  const poolData = [
    { company:'义乌小商品集团', contact:'刘总', phone:'134****2222', reason:'超30天未跟进', releaseDate:'2026-03-10', prevOwner:'王五' },
    { company:'成都锐进商贸',  contact:'陈总', phone:'132****9012', reason:'BD离职释放', releaseDate:'2026-03-05', prevOwner:'前员工' },
  ];
  showModal('客户公海', `<div>
    <div style="display:flex;gap:12px;margin-bottom:16px">
      <div class="card" style="flex:1;text-align:center;padding:16px"><div class="card-title">公海客户数</div><div class="card-value" style="color:var(--warning)">${poolData.length}</div></div>
      <div class="card" style="flex:1;text-align:center;padding:16px"><div class="card-title">本月释放</div><div class="card-value">2</div></div>
      <div class="card" style="flex:1;text-align:center;padding:16px"><div class="card-title">本月认领</div><div class="card-value" style="color:var(--success)">3</div></div>
    </div>
    <table><thead><tr><th>公司</th><th>联系人</th><th>电话</th><th>释放原因</th><th>释放日期</th><th>原负责人</th><th>操作</th></tr></thead><tbody>
      ${poolData.map(p => `<tr>
        <td style="font-weight:500">${p.company}</td><td>${p.contact}</td><td>${p.phone}</td>
        <td><span class="tag tag-orange">${p.reason}</span></td>
        <td style="color:var(--text-3)">${p.releaseDate}</td><td>${p.prevOwner}</td>
        <td><button class="btn btn-sm btn-primary" onclick="closeModal();showToast('已认领客户「${p.company}」','success')">认领</button></td>
      </tr>`).join('')}
    </tbody></table>
  </div>`, `<button class="btn btn-secondary" onclick="closeModal()">关闭</button>`);
}

// ─── User Create/Edit ───
function showUserModal(name,email,phone,role,dept,up) {
  const isEdit = !!name;
  showModal((isEdit?'编辑':'新建') + '用户', `<div class="modal-form">
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
      <div class="form-group"><label>姓名 <span class="req">*</span></label><input value="${name||''}" placeholder="请输入姓名"></div>
      <div class="form-group"><label>邮箱 <span class="req">*</span></label><input type="email" value="${email||''}" placeholder="xxx@lotus.com"></div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
      <div class="form-group"><label>手机号 <span class="req">*</span></label><input value="${phone||''}" placeholder="请输入手机号"></div>
      <div class="form-group"><label>角色 <span class="req">*</span></label><select>
        <option ${role==='管理员'?'selected':''}>管理员</option>
        <option ${role==='BD主管'?'selected':''}>BD主管</option>
        <option ${role==='BD'||!role?'selected':''}>BD</option>
        <option ${role==='财务'?'selected':''}>财务</option>
      </select></div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
      <div class="form-group"><label>所属部门 <span class="req">*</span></label><select>
        <option ${dept==='总部'?'selected':''}>总部</option>
        <option ${dept==='华东区'||!dept?'selected':''}>华东区</option>
        <option ${dept==='华南区'?'selected':''}>华南区</option>
        <option ${dept==='华北区'?'selected':''}>华北区</option>
      </select></div>
      <div class="form-group"><label>上级 <span class="req">*</span></label><select>
        <option ${up==='管理员'||!up?'selected':''}>管理员</option>
        <option ${up==='李经理'?'selected':''}>李经理</option>
      </select></div>
    </div>
    ${!isEdit ? `<div class="form-group"><label>初始密码 <span class="req">*</span></label><input type="password" value="Lotus@2026" placeholder="请设置初始密码"><p style="font-size:12px;color:var(--text-3);margin-top:4px">默认密码 Lotus@2026，首次登录需修改</p></div>` : ''}
  </div>`, `<button class="btn btn-secondary" onclick="closeModal()">取消</button><button class="btn btn-primary" onclick="closeModal();showToast('${isEdit?'用户信息已更新':'用户创建成功！'}','success')">${isEdit?'保存':'创建用户'}</button>`);
}

// ─── Role Detail ───
function showRoleDetailModal(name, code, users, desc) {
  const permMap = {
    'admin': [ {m:'线索管理',p:'创建 / 查看 / 编辑 / 删除 / 分配 / 导入'}, {m:'客户管理',p:'创建 / 查看 / 编辑 / 删除 / 转移'}, {m:'合同管理',p:'创建 / 查看 / 编辑 / 审批 / 终止'}, {m:'分润结算',p:'查看 / 规则配置 / 生成结算 / 审核'}, {m:'权限管理',p:'用户管理 / 角色管理 / 权限配置'}, {m:'操作日志',p:'查看全部 / 导出'} ],
    'manager': [ {m:'线索管理',p:'创建 / 查看 / 编辑 / 分配(团队)'}, {m:'客户管理',p:'创建 / 查看 / 编辑(团队)'}, {m:'合同管理',p:'创建 / 查看 / 审批'}, {m:'分润结算',p:'查看(团队) / 审核'}, {m:'操作日志',p:'查看(团队)'} ],
    'bd': [ {m:'线索管理',p:'创建 / 查看(自己) / 编辑(自己)'}, {m:'客户管理',p:'创建 / 查看(自己) / 编辑(自己)'}, {m:'合同管理',p:'创建 / 查看(自己)'}, {m:'分润结算',p:'查看(自己)'} ],
    'finance': [ {m:'合同管理',p:'查看全部 / 财务复审'}, {m:'分润结算',p:'查看全部 / 规则配置 / 审核 / 发放'}, {m:'操作日志',p:'查看(结算相关)'} ]
  };
  const perms = permMap[code] || permMap['bd'];
  showModal('角色详情 — ' + name, `<div>
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
      <div><span class="tag tag-blue" style="font-size:14px;padding:6px 16px">${code}</span></div>
      <div style="font-size:13px;color:var(--text-3)"><i class="ri-user-line"></i> ${users} 个用户使用此角色</div>
    </div>
    <p style="font-size:13px;color:var(--text-2);margin-bottom:16px">${desc}</p>
    <h4 style="font-size:14px;margin-bottom:12px">权限明细</h4>
    <table><thead><tr><th>模块</th><th>权限</th></tr></thead><tbody>
      ${perms.map(p => `<tr><td style="font-weight:500;white-space:nowrap">${p.m}</td><td style="font-size:13px;color:var(--text-2)">${p.p}</td></tr>`).join('')}
    </tbody></table>
  </div>`, `<button class="btn btn-secondary" onclick="closeModal()">关闭</button>${code!=='admin'?`<button class="btn btn-primary" onclick="closeModal();showToast('权限编辑功能开发中','info')"><i class="ri-edit-line"></i> 编辑权限</button>`:''}`);
}

// ─── Commission Rules Edit ───
function showEditCommRulesModal() {
  showModal('编辑阶梯提成规则', `<div class="modal-form">
    <div style="background:#FEF3C7;border:1px solid #FDE68A;border-radius:8px;padding:12px;margin-bottom:16px;font-size:13px;color:#92400E">
      <i class="ri-alert-line"></i> 仅管理员和财务角色可修改提成规则，修改后立即生效且不可撤销。
    </div>
    <h4 style="font-size:14px;margin-bottom:12px">阶梯区间设置</h4>
    <div style="display:grid;grid-template-columns:1fr 60px 1fr 80px auto;gap:8px;align-items:center;margin-bottom:8px">
      <span style="font-size:12px;color:var(--text-3);text-align:center">起始额(万)</span>
      <span></span>
      <span style="font-size:12px;color:var(--text-3);text-align:center">结束额(万)</span>
      <span style="font-size:12px;color:var(--text-3);text-align:center">比例(%)</span>
      <span></span>
    </div>
    <div style="display:grid;grid-template-columns:1fr 60px 1fr 80px auto;gap:8px;align-items:center;margin-bottom:8px"><input value="0" type="number"><span style="text-align:center;color:var(--text-3)">~</span><input value="50" type="number"><input value="5" type="number"><span></span></div>
    <div style="display:grid;grid-template-columns:1fr 60px 1fr 80px auto;gap:8px;align-items:center;margin-bottom:8px"><input value="50" type="number"><span style="text-align:center;color:var(--text-3)">~</span><input value="100" type="number"><input value="6" type="number"><button class="btn btn-sm btn-danger" style="padding:4px 8px" onclick="showToast('删除区间','warning')"><i class="ri-delete-bin-line"></i></button></div>
    <div style="display:grid;grid-template-columns:1fr 60px 1fr 80px auto;gap:8px;align-items:center;margin-bottom:8px"><input value="100" type="number"><span style="text-align:center;color:var(--text-3)">~</span><input value="200" type="number"><input value="7" type="number"><button class="btn btn-sm btn-danger" style="padding:4px 8px" onclick="showToast('删除区间','warning')"><i class="ri-delete-bin-line"></i></button></div>
    <div style="display:grid;grid-template-columns:1fr 60px 1fr 80px auto;gap:8px;align-items:center;margin-bottom:12px"><input value="200" type="number"><span style="text-align:center;color:var(--text-3)">~</span><input placeholder="不限" disabled style="background:#f5f5f5"><input value="8" type="number"><button class="btn btn-sm btn-danger" style="padding:4px 8px" onclick="showToast('删除区间','warning')"><i class="ri-delete-bin-line"></i></button></div>
    <button class="btn btn-secondary" style="width:100%;margin-bottom:16px" onclick="showToast('添加新区间','info')"><i class="ri-add-line"></i> 添加阶梯</button>
    <h4 style="font-size:14px;margin-bottom:12px">分润配置</h4>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
      <div class="form-group"><label>直属主管分润比例 (%)</label><input type="number" value="20"></div>
      <div class="form-group"><label>间接主管分润比例 (%)</label><input type="number" value="5"></div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
      <div class="form-group"><label>结算周期</label><select><option selected>半年</option><option>季度</option><option>年度</option></select></div>
      <div class="form-group"><label>生效日期</label><input type="date" value="2026-01-01"></div>
    </div>
  </div>`, `<button class="btn btn-secondary" onclick="closeModal()">取消</button><button class="btn btn-primary" onclick="closeModal();showToast('提成规则已更新！','success')">保存规则</button>`);
}

// ─── Print Preview ───
function showPrintPreview(no) {
  const ct = contractsData.find(x => x.no === no);
  if (!ct) return;
  showModal('打印预览 — ' + no, `<div style="background:#fff;border:1px solid #e5e7eb;border-radius:4px;padding:32px;font-family:'SimSun',serif">
    <div style="text-align:center;margin-bottom:24px">
      <h2 style="font-size:18px;letter-spacing:4px;margin-bottom:4px">${ct.title}</h2>
      <div style="font-size:12px;color:#666">合同编号：${ct.no}</div>
    </div>
    <hr style="border:none;border-top:1px solid #333;margin-bottom:20px">
    <div style="font-size:13px;line-height:2.2">
      <p><strong>甲方（委托方）：</strong>${ct.customer}</p>
      <p><strong>乙方（服务方）：</strong>Lotus Inc.</p>
      <p><strong>合同类型：</strong>${ct.type}</p>
      <p><strong>合同金额：</strong>${ct.amount > 0 ? '人民币 ¥'+ct.amount.toLocaleString()+' 元整' : '具体金额见附件'}</p>
      <p><strong>合同期限：</strong>${ct.date} 至 2027-03-23</p>
      <p><strong>创建人：</strong>${ct.owner}　　<strong>审批状态：</strong>${ct.status}</p>
    </div>
    <div style="margin-top:24px;display:flex;justify-content:space-between;font-size:13px">
      <div style="text-align:center"><p>甲方（盖章）</p><div style="border-bottom:1px solid #333;width:140px;height:50px;margin-top:8px"></div></div>
      <div style="text-align:center"><p>乙方（盖章）</p><div style="border-bottom:1px solid #333;width:140px;height:50px;margin-top:8px"></div></div>
    </div>
    <div style="text-align:right;font-size:12px;color:#999;margin-top:16px">打印时间：${new Date().toLocaleString('zh-CN')}</div>
  </div>`, `<button class="btn btn-secondary" onclick="closeModal()">关闭</button><button class="btn btn-primary" onclick="window.print();showToast('正在打印...','info')"><i class="ri-printer-line"></i> 打印</button>`);
}

// ─── Export Logs ───
function showExportModal() {
  showModal('导出操作日志', `<div class="modal-form">
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
      <div class="form-group"><label>开始日期 <span class="req">*</span></label><input type="date" value="2026-03-01"></div>
      <div class="form-group"><label>结束日期 <span class="req">*</span></label><input type="date" value="2026-03-24"></div>
    </div>
    <div class="form-group"><label>操作人</label><select><option>全部</option><option>张三</option><option>李经理</option><option>管理员</option><option>王财务</option></select></div>
    <div class="form-group"><label>模块</label><select><option>全部模块</option><option>线索管理</option><option>客户管理</option><option>合同管理</option><option>分润结算</option><option>权限管理</option></select></div>
    <div class="form-group"><label>导出格式</label><select><option>Excel (.xlsx)</option><option>CSV (.csv)</option></select></div>
  </div>`, `<button class="btn btn-secondary" onclick="closeModal()">取消</button><button class="btn btn-primary" onclick="closeModal();showToast('日志导出中，文件将自动下载...','info');setTimeout(()=>showToast('导出成功！共 3,258 条记录','success'),1500)"><i class="ri-download-2-line"></i> 导出</button>`);
}

