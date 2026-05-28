import socket
import subprocess
import platform
import re
import time

# ============ Basic Functions ============

def get_hostname(ip):
    # بتجيب اسم الجهاز من الـ IP
    try:
        return socket.gethostbyaddr(ip)[0]
    except:
        pass
    try:
        result = subprocess.run(
            ["nbtstat", "-A", ip],
            capture_output=True, text=True, timeout=3
        )
        for line in result.stdout.split('\n'):
            if '<00>' in line and 'UNIQUE' in line:
                return line.strip().split()[0]
    except:
        pass
    return "Unknown"

def get_mac(ip):
    # بتجيب الـ MAC Address من الـ ARP table
    try:
        subprocess.run(["ping", "-n", "1", "-w", "500", ip], capture_output=True)
        result = subprocess.run(["arp", "-a", ip], capture_output=True, text=True)
        for line in result.stdout.split('\n'):
            if ip in line:
                mac = re.search(r'([0-9a-fA-F]{2}[:-]){5}[0-9a-fA-F]{2}', line)
                if mac:
                    return mac.group()
    except:
        pass
    return "Unknown"

def get_device_type(mac):
    # بتحدد نوع الجهاز من أول 3 bytes في الـ MAC
    if mac == "Unknown":
        return "Unknown"
    prefix = mac.upper().replace('-', ':')[:8]
    vendors = {
        "00:50:56": "VMware Device",
        "00:0C:29": "VMware Device",
        "B8:27:EB": "Raspberry Pi",
        "DC:A6:32": "Raspberry Pi",
        "00:1A:11": "Google Device",
        "F4:F5:D8": "Google Device",
        "AC:BC:32": "Apple Device",
        "00:17:F2": "Apple Device",
        "3C:5A:B4": "Google/Android",
        "00:1B:63": "Apple Device",
        "FC:FB:FB": "Cisco Router",
        "00:1E:E5": "Cisco Router",
        "C8:3A:35": "Tenda Router",
        "00:E0:4C": "Realtek Device",
        "00:1D:7E": "Cisco-Linksys",
        "00:26:B9": "Dell Device",
        "00:21:CC": "Dell Device",
        "00:1C:42": "Parallels Device",
    }
    for key, value in vendors.items():
        if prefix.startswith(key):
            return value
    return "Computer/Unknown"

def get_response_time(ip):
    # بتقيس سرعة الرد بالـ milliseconds
    try:
        result = subprocess.run(
            ["ping", "-n", "1", "-w", "1000", ip],
            capture_output=True, text=True
        )
        match = re.search(r'time[=<](\d+)ms', result.stdout)
        if match:
            return f"{match.group(1)} ms"
        return f"{int((time.time()) * 1000)} ms"
    except:
        return "Unknown"

def get_open_ports(ip):
    # بتسكان الـ ports الأساسية
    open_ports = []
    common_ports = {
        80: "HTTP", 443: "HTTPS", 22: "SSH", 21: "FTP",
        23: "Telnet", 3389: "RDP", 8080: "HTTP-Alt", 53: "DNS",
    }
    for port, name in common_ports.items():
        try:
            sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
            sock.settimeout(0.5)
            if sock.connect_ex((ip, port)) == 0:
                open_ports.append(f"{port}/{name}")
            sock.close()
        except:
            pass
    return open_ports if open_ports else ["None"]

def get_connection_type(mac):
    # بتحدد لو الجهاز متصل بـ WiFi أو كابل
    try:
        result = subprocess.run(
            ["netsh", "wlan", "show", "interfaces"],
            capture_output=True, text=True
        )
        if mac.replace('-', ':').upper() in result.stdout.upper():
            return "Wireless"
        else:
            return "Wired"
    except:
        return "Unknown"

def get_router_location():
    # بتجيب موقع الراوتر من الـ Public IP
    try:
        import urllib.request
        import json
        req = urllib.request.urlopen("http://ip-api.com/json/", timeout=5)
        data = json.loads(req.read().decode())
        if data['status'] == 'success':
            return {
                "country": data.get('country', 'Unknown'),
                "city": data.get('city', 'Unknown'),
                "isp": data.get('isp', 'Unknown'),
                "public_ip": data.get('query', 'Unknown')
            }
    except:
        pass
    return None

# ============ Security Functions ============

def advanced_port_scan(ip):
    # بتسكان 25 port متقدم على الجهاز
    open_ports = []
    common_ports = {
        21: "FTP", 22: "SSH", 23: "Telnet", 25: "SMTP",
        53: "DNS", 80: "HTTP", 110: "POP3", 135: "MSRPC",
        139: "NetBIOS", 143: "IMAP", 443: "HTTPS", 445: "SMB",
        993: "IMAPS", 995: "POP3S", 1723: "PPTP", 3306: "MySQL",
        3389: "RDP", 5900: "VNC", 8080: "HTTP-Alt", 8443: "HTTPS-Alt",
        8888: "HTTP-Alt2", 27017: "MongoDB", 6379: "Redis",
        5432: "PostgreSQL", 1433: "MSSQL",
    }
    for port, name in common_ports.items():
        try:
            sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
            sock.settimeout(0.3)
            if sock.connect_ex((ip, port)) == 0:
                open_ports.append({"port": port, "service": name})
            sock.close()
        except:
            pass
    return open_ports

def device_fingerprint(ip):
    # بتحدد نظام التشغيل من خلال الـ TTL
    # Windows = TTL 128, Linux = TTL 64, Cisco = TTL 255
    try:
        result = subprocess.run(
            ["ping", "-n", "1", ip],
            capture_output=True, text=True
        )
        ttl_match = re.search(r'TTL=(\d+)', result.stdout, re.IGNORECASE)
        if ttl_match:
            ttl = int(ttl_match.group(1))
            if ttl <= 64:
                return "Linux / Android"
            elif ttl <= 128:
                return "Windows"
            elif ttl <= 255:
                return "Cisco / Network Device"
    except:
        pass
    return "Unknown"

def ping_test(ip):
    # بتبعت 10 packets وبترجع إحصائيات كاملة
    try:
        result = subprocess.run(
            ["ping", "-n", "10", "-w", "1000", ip],
            capture_output=True, text=True
        )
        output = result.stdout
        sent = lost = min_ms = max_ms = avg_ms = 0

        sent_match = re.search(r'Sent = (\d+)', output)
        lost_match = re.search(r'Lost = (\d+)', output)
        min_match  = re.search(r'Minimum = (\d+)ms', output)
        max_match  = re.search(r'Maximum = (\d+)ms', output)
        avg_match  = re.search(r'Average = (\d+)ms', output)

        if sent_match: sent   = int(sent_match.group(1))
        if lost_match: lost   = int(lost_match.group(1))
        if min_match:  min_ms = int(min_match.group(1))
        if max_match:  max_ms = int(max_match.group(1))
        if avg_match:  avg_ms = int(avg_match.group(1))

        loss_percent = round((lost / sent * 100), 1) if sent > 0 else 100

        return {
            "sent": sent, "lost": lost,
            "loss_percent": loss_percent,
            "min_ms": min_ms, "max_ms": max_ms, "avg_ms": avg_ms
        }
    except:
        return None

def security_report(device):
    # بتحلل الجهاز وتعمل تقرير أمني مع score وgrade
    risks = []
    score = 100
    ports = device.get("advanced_ports", [])
    port_nums = [p["port"] for p in ports]

    # بنفحص كل port خطير وبنخصم من الـ score
    if 23 in port_nums:
        risks.append({"level": "HIGH",   "msg": "Telnet open — unencrypted protocol"})
        score -= 30
    if 21 in port_nums:
        risks.append({"level": "HIGH",   "msg": "FTP open — unencrypted file transfer"})
        score -= 20
    if 3389 in port_nums:
        risks.append({"level": "MEDIUM", "msg": "RDP open — remote desktop exposed"})
        score -= 15
    if 5900 in port_nums:
        risks.append({"level": "MEDIUM", "msg": "VNC open — remote access exposed"})
        score -= 15
    if 445 in port_nums:
        risks.append({"level": "MEDIUM", "msg": "SMB open — file sharing exposed"})
        score -= 10
    if 27017 in port_nums:
        risks.append({"level": "HIGH",   "msg": "MongoDB open — database exposed"})
        score -= 25
    if 6379 in port_nums:
        risks.append({"level": "HIGH",   "msg": "Redis open — database exposed"})
        score -= 25
    if 3306 in port_nums:
        risks.append({"level": "HIGH",   "msg": "MySQL open — database exposed"})
        score -= 25

    ping = device.get("ping_test", {})
    if ping and ping.get("loss_percent", 0) > 20:
        risks.append({"level": "LOW", "msg": "High packet loss detected"})
        score -= 5

    if not risks:
        risks.append({"level": "SAFE", "msg": "No vulnerabilities detected"})

    score = max(0, score)
    grade = "A" if score >= 80 else "B" if score >= 60 else "C" if score >= 40 else "F"

    return {"score": score, "grade": grade, "risks": risks}

def full_security_scan(ip):
    # بتجمع كل الـ security functions في scan واحد
    print(f"  [+] Advanced ports: {ip}")
    advanced_ports = advanced_port_scan(ip)

    print(f"  [+] OS fingerprint: {ip}")
    os_type = device_fingerprint(ip)

    print(f"  [+] Ping test: {ip}")
    ping = ping_test(ip)

    print(f"  [+] Security report: {ip}")
    report = security_report({
        "advanced_ports": advanced_ports,
        "ping_test": ping
    })

    return {
        "advanced_ports": advanced_ports,
        "os_type": os_type,
        "ping_test": ping,
        "security": report
    }

# ============ Main Scan ============

def scan_network():
    # الفانكشن الرئيسية — بتسكان كل الشبكة
    devices = []

    # نجيب موقع الراوتر الأول
    router_location = get_router_location()
    if router_location:
        print(f"Router: {router_location['city']}, {router_location['country']}")

    # نجيب الـ IP بتاع جهازنا ونحدد الـ network
    hostname = socket.gethostname()
    local_ip = socket.gethostbyname(hostname)
    ip_parts = local_ip.split('.')
    network = f"{ip_parts[0]}.{ip_parts[1]}.{ip_parts[2]}."

    print(f"Scanning: {network}0/24")

    # نعمل loop من 1 لـ 254 ونبعت ping لكل IP
    for i in range(1, 255):
        ip = network + str(i)
        result = subprocess.run(
            ["ping", "-n", "1", "-w", "500", ip],
            capture_output=True
        )

        if result.returncode == 0:
            # الجهاز موجود — نجمع كل معلوماته
            print(f"\n[FOUND] {ip}")
            hostname_val    = get_hostname(ip)
            mac             = get_mac(ip)
            device_type     = get_device_type(mac)
            response_time   = get_response_time(ip)
            open_ports      = get_open_ports(ip)
            connection_type = get_connection_type(mac)
            security_data   = full_security_scan(ip)

            devices.append({
                "ip":             ip,
                "hostname":       hostname_val,
                "mac":            mac,
                "device_type":    device_type,
                "response_time":  response_time,
                "open_ports":     open_ports,
                "connection_type": connection_type,
                "router_location": router_location,
                "status":         "Online",
                "os_type":        security_data["os_type"],
                "advanced_ports": security_data["advanced_ports"],
                "ping_test":      security_data["ping_test"],
                "security":       security_data["security"]
            })
            print(f"  [OK] Grade: {security_data['security']['grade']}")

    return devices
