// ============ Helper Functions ============

function setLoading(text) {
    // بتظهر رسالة loading في الصفحة
    document.getElementById('loadingWrap').classList.remove('hidden');
    document.getElementById('loadingText').innerText = text;
}

function hideLoading() {
    // بتخفي رسالة loading
    document.getElementById('loadingWrap').classList.add('hidden');
}

function setStatus(text) {
    // بتغير النص في الـ navbar
    document.getElementById('navStatus').innerText = text;
}

function disableAllBtns() {
    // بتعطل كل الأزرار أثناء الـ scan
    document.querySelectorAll('.feature-btn').forEach(btn => btn.disabled = true);
}

function enableAllBtns() {
    // بترجع الأزرار تشتغل بعد الـ scan
    document.querySelectorAll('.feature-btn').forEach(btn => btn.disabled = false);
}

function showPanel(title) {
    // بتظهر الـ panel وتغير عنوانه
    document.getElementById('panelTitle').innerText = title;
    document.getElementById('devicesPanel').classList.remove('hidden');
}

function updateMetrics(devices) {
    // بتحسب وتعرض الإحصائيات في الكروت الـ 4
    let totalPorts = 0;
    let totalMs = 0;
    let msCount = 0;

    devices.forEach(d => {
        // بنحسب عدد الـ ports المفتوحة
        if (d.open_ports && d.open_ports[0] !== 'None') {
            totalPorts += d.open_ports.length;
        }
        // بنحسب متوسط الـ response time
        const ms = parseInt(d.response_time);
        if (!isNaN(ms)) { totalMs += ms; msCount++; }
    });

    const avgMs = msCount > 0 ? Math.round(totalMs / msCount) : 0;
    const subnet = devices.length > 0
        ? devices[0].ip.split('.').slice(0, 3).join('.') + '.0/24'
        : '—';

    document.getElementById('metricDevices').innerText = devices.length;
    document.getElementById('metricPorts').innerText = totalPorts;
    document.getElementById('metricAvg').innerText = avgMs + 'ms';
    document.getElementById('metricSubnet').innerText = subnet;
}

function renderBasicDevice(device, index) {
    // بترسم كارت الجهاز الأساسي
    const ports = device.open_ports[0] === 'None'
        ? '<span class="no-port">— None</span>'
        : device.open_ports.map(p => `<span class="port-pill">${p}</span>`).join('');

    const num = String(index + 1).padStart(2, '0');

    return `
    <div class="device-card">
        <div class="device-top">
            <div class="d-idx">${num}</div>
            <div>
                <div class="d-ip">${device.ip}</div>
                <div class="d-name">${device.hostname}</div>
            </div>
            <div>
                <div class="d-col-label">MAC Address</div>
                <div class="d-col-val" style="font-size:10px">${device.mac}</div>
            </div>
            <div>
                <div class="d-col-label">Device type</div>
                <div class="d-col-val">${device.device_type}</div>
            </div>
            <div>
                <div class="d-col-label">Open ports</div>
                <div>${ports}</div>
            </div>
            <div class="right-col">
                <div class="online-pill"><div class="o-dot"></div> Online</div>
                <div class="ms-val">${device.response_time}</div>
                <div class="conn-pill">${device.connection_type}</div>
            </div>
        </div>
    </div>`;
}

function renderSecurityDevice(device, index) {
    // بترسم كارت الجهاز مع التقرير الأمني
    const num = String(index + 1).padStart(2, '0');
    const security = device.security;
    const grade = security ? security.grade : '?';
    const risks = security ? security.risks : [];

    const risksHtml = risks.map(r => `
        <div class="risk-item risk-${r.level}">
            <i class="ti ti-${r.level === 'SAFE' ? 'shield-check' : 'alert-triangle'}"></i>
            <span><strong>${r.level}</strong> — ${r.msg}</span>
        </div>`).join('');

    const advPorts = device.advanced_ports && device.advanced_ports.length > 0
        ? device.advanced_ports.map(p =>
            `<span class="port-pill">${p.port}/${p.service}</span>`).join('')
        : '<span class="no-port">— None</span>';

    return `
    <div class="device-card">
        <div class="device-top">
            <div class="d-idx">${num}</div>
            <div>
                <div class="d-ip">${device.ip}</div>
                <div class="d-name">${device.hostname}</div>
            </div>
            <div>
                <div class="d-col-label">OS</div>
                <div class="d-col-val">${device.os_type || '—'}</div>
            </div>
            <div>
                <div class="d-col-label">Device type</div>
                <div class="d-col-val">${device.device_type}</div>
            </div>
            <div>
                <div class="d-col-label">Advanced ports</div>
                <div>${advPorts}</div>
            </div>
            <div class="right-col">
                <div class="online-pill"><div class="o-dot"></div> Online</div>
                <div class="ms-val">${device.response_time}</div>
                <div class="grade-badge grade-${grade}">${grade}</div>
            </div>
        </div>
        <div class="device-security">
            <div class="security-header">
                <div class="security-title">
                    <i class="ti ti-shield"></i> Security Report
                    — Score: ${security ? security.score : '?'}/100
                </div>
            </div>
            ${risksHtml}
        </div>
    </div>`;
}

function renderOSDevice(device, index) {
    // بترسم كارت الجهاز مع نظام التشغيل
    const num = String(index + 1).padStart(2, '0');
    return `
    <div class="device-card">
        <div class="device-top">
            <div class="d-idx">${num}</div>
            <div>
                <div class="d-ip">${device.ip}</div>
                <div class="d-name">${device.hostname}</div>
            </div>
            <div>
                <div class="d-col-label">OS Detected</div>
                <div class="d-col-val">${device.os_type || '—'}</div>
            </div>
            <div>
                <div class="d-col-label">MAC Address</div>
                <div class="d-col-val" style="font-size:10px">${device.mac}</div>
            </div>
            <div>
                <div class="d-col-label">Device type</div>
                <div class="d-col-val">${device.device_type}</div>
            </div>
            <div class="right-col">
                <div class="online-pill"><div class="o-dot"></div> Online</div>
                <div class="ms-val">${device.response_time}</div>
                <div class="conn-pill">${device.connection_type}</div>
            </div>
        </div>
    </div>`;
}

function renderPortDevice(device, index) {
    // بترسم كارت الجهاز مع الـ ports المتقدمة
    const num = String(index + 1).padStart(2, '0');
    const advPorts = device.advanced_ports && device.advanced_ports.length > 0
        ? device.advanced_ports.map(p =>
            `<span class="port-pill">${p.port}/${p.service}</span>`).join('')
        : '<span class="no-port">— No open ports</span>';

    return `
    <div class="device-card">
        <div class="device-top">
            <div class="d-idx">${num}</div>
            <div>
                <div class="d-ip">${device.ip}</div>
                <div class="d-name">${device.hostname}</div>
            </div>
            <div style="grid-column: span 3">
                <div class="d-col-label">Open ports (Advanced scan)</div>
                <div style="margin-top:6px">${advPorts}</div>
            </div>
            <div class="right-col">
                <div class="online-pill"><div class="o-dot"></div> Online</div>
                <div class="ms-val">${device.response_time}</div>
            </div>
        </div>
    </div>`;
}

function renderPingDevice(device, index) {
    // بترسم كارت الجهاز مع نتايج الـ ping
    const num = String(index + 1).padStart(2, '0');
    const ping = device.ping_test;

    return `
    <div class="device-card">
        <div class="device-top">
            <div class="d-idx">${num}</div>
            <div>
                <div class="d-ip">${device.ip}</div>
                <div class="d-name">${device.hostname}</div>
            </div>
            <div style="grid-column: span 4">
                <div class="info-grid">
                    <div class="info-card">
                        <div class="i-label">Min</div>
                        <div class="i-val">${ping ? ping.min_ms + ' ms' : '—'}</div>
                    </div>
                    <div class="info-card">
                        <div class="i-label">Max</div>
                        <div class="i-val">${ping ? ping.max_ms + ' ms' : '—'}</div>
                    </div>
                    <div class="info-card">
                        <div class="i-label">Avg</div>
                        <div class="i-val">${ping ? ping.avg_ms + ' ms' : '—'}</div>
                    </div>
                    <div class="info-card">
                        <div class="i-label">Sent</div>
                        <div class="i-val">${ping ? ping.sent : '—'}</div>
                    </div>
                    <div class="info-card">
                        <div class="i-label">Lost</div>
                        <div class="i-val">${ping ? ping.lost : '—'}</div>
                    </div>
                    <div class="info-card">
                        <div class="i-label">Loss %</div>
                        <div class="i-val" style="color:${ping && ping.loss_percent > 20 ? '#f87171' : '#4ade80'}">
                            ${ping ? ping.loss_percent + '%' : '—'}
                        </div>
                    </div>
                </div>
            </div>
            <div class="right-col">
                <div class="online-pill"><div class="o-dot"></div> Online</div>
            </div>
        </div>
    </div>`;
}

// ============ Main Scan Functions ============

function startScan() {
    // Basic Scan — بيسكان الأجهزة المتصلة فقط
    disableAllBtns();
    setLoading('Scanning network...');
    setStatus('Scanning...');
    document.getElementById('routerPanel').classList.add('hidden');
    document.getElementById('devicesPanel').classList.add('hidden');
    document.getElementById('deviceList').innerHTML = '';

    fetch('/scan')
        .then(r => r.json())
        .then(data => {
            hideLoading();
            setStatus('Scan complete');

            // عرض معلومات الراوتر
            if (data.router_location) {
                document.getElementById('rIp').innerText      = data.router_location.public_ip;
                document.getElementById('rCountry').innerText = data.router_location.country;
                document.getElementById('rCity').innerText    = data.router_location.city;
                document.getElementById('rIsp').innerText     = data.router_location.isp;
                document.getElementById('routerPanel').classList.remove('hidden');
            }

            const devices = data.devices;
            updateMetrics(devices);
            document.getElementById('deviceCount').innerText = devices.length + ' found';

            const list = document.getElementById('deviceList');
            if (devices.length === 0) {
                list.innerHTML = '<p style="text-align:center;color:#475569;padding:20px;">No devices found</p>';
            } else {
                list.innerHTML = devices.map((d, i) => renderBasicDevice(d, i)).join('');
            }

            showPanel('Connected Devices');
            enableAllBtns();
        })
        .catch(err => {
            hideLoading();
            setStatus('Error!');
            enableAllBtns();
            alert('Error: ' + err);
        });
}

function startSecurityScan() {
    // Security Scan — بيعمل سكان أمني كامل
    disableAllBtns();
    setLoading('Running full security scan...');
    setStatus('Security scanning...');
    document.getElementById('devicesPanel').classList.add('hidden');
    document.getElementById('deviceList').innerHTML = '';

    fetch('/scan')
        .then(r => r.json())
        .then(data => {
            hideLoading();
            setStatus('Security scan complete');

            const devices = data.devices;
            updateMetrics(devices);
            document.getElementById('deviceCount').innerText = devices.length + ' found';

            const list = document.getElementById('deviceList');
            if (devices.length === 0) {
                list.innerHTML = '<p style="text-align:center;color:#475569;padding:20px;">No devices found</p>';
            } else {
                list.innerHTML = devices.map((d, i) => renderSecurityDevice(d, i)).join('');
            }

            showPanel('Security Report');
            enableAllBtns();
        })
        .catch(err => {
            hideLoading();
            setStatus('Error!');
            enableAllBtns();
            alert('Error: ' + err);
        });
}

function startOSScan() {
    // OS Detection — بيكتشف نظام التشغيل
    disableAllBtns();
    setLoading('Detecting operating systems...');
    setStatus('OS detection...');
    document.getElementById('devicesPanel').classList.add('hidden');
    document.getElementById('deviceList').innerHTML = '';

    fetch('/scan')
        .then(r => r.json())
        .then(data => {
            hideLoading();
            setStatus('OS detection complete');

            const devices = data.devices;
            updateMetrics(devices);
            document.getElementById('deviceCount').innerText = devices.length + ' found';

            const list = document.getElementById('deviceList');
            list.innerHTML = devices.map((d, i) => renderOSDevice(d, i)).join('');

            showPanel('OS Detection');
            enableAllBtns();
        })
        .catch(err => {
            hideLoading();
            setStatus('Error!');
            enableAllBtns();
            alert('Error: ' + err);
        });
}

function startPortScan() {
    // Port Scanner — بيسكان الـ ports المتقدمة
    disableAllBtns();
    setLoading('Scanning ports...');
    setStatus('Port scanning...');
    document.getElementById('devicesPanel').classList.add('hidden');
    document.getElementById('deviceList').innerHTML = '';

    fetch('/scan')
        .then(r => r.json())
        .then(data => {
            hideLoading();
            setStatus('Port scan complete');

            const devices = data.devices;
            updateMetrics(devices);
            document.getElementById('deviceCount').innerText = devices.length + ' found';

            const list = document.getElementById('deviceList');
            list.innerHTML = devices.map((d, i) => renderPortDevice(d, i)).join('');

            showPanel('Port Scanner');
            enableAllBtns();
        })
        .catch(err => {
            hideLoading();
            setStatus('Error!');
            enableAllBtns();
            alert('Error: ' + err);
        });
}

function startPingTest() {
    // Ping Test — بيختبر جودة الاتصال
    disableAllBtns();
    setLoading('Running ping tests...');
    setStatus('Ping testing...');
    document.getElementById('devicesPanel').classList.add('hidden');
    document.getElementById('deviceList').innerHTML = '';

    fetch('/scan')
        .then(r => r.json())
        .then(data => {
            hideLoading();
            setStatus('Ping test complete');

            const devices = data.devices;
            updateMetrics(devices);
            document.getElementById('deviceCount').innerText = devices.length + ' found';

            const list = document.getElementById('deviceList');
            list.innerHTML = devices.map((d, i) => renderPingDevice(d, i)).join('');

            showPanel('Ping Test');
            enableAllBtns();
        })
        .catch(err => {
            hideLoading();
            setStatus('Error!');
            enableAllBtns();
            alert('Error: ' + err);
        });
}

function openRouter() {
    // بتفتح لوحة تحكم الراوتر
    fetch('/gateway')
        .then(r => r.json())
        .then(data => {
            window.open('http://' + data.gateway, '_blank');
        })
        .catch(() => {
            window.open('http://192.168.1.1', '_blank');
        });
}