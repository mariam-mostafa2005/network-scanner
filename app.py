from flask import Flask, render_template, jsonify
from scanner import (
    scan_network,
    get_router_location,
    advanced_port_scan,
    device_fingerprint,
    ping_test,
    security_report,
    full_security_scan
)
import socket
import subprocess
import re

app = Flask(__name__)

# ============ الصفحة الرئيسية ============
@app.route('/')
def index():
    return render_template('index.html')

# ============ Basic Scan ============
@app.route('/scan')
def scan():
    devices = scan_network()
    router_location = get_router_location()
    return jsonify({
        "devices": devices,
        "router_location": router_location
    })

# ============ Security Scan ============
@app.route('/security/<ip>')
def security(ip):
    data = full_security_scan(ip)
    return jsonify(data)

# ============ OS Detection ============
@app.route('/os/<ip>')
def os_detect(ip):
    os_type = device_fingerprint(ip)
    return jsonify({"ip": ip, "os": os_type})

# ============ Port Scanner ============
@app.route('/ports/<ip>')
def ports(ip):
    open_ports = advanced_port_scan(ip)
    return jsonify({"ip": ip, "ports": open_ports})

# ============ Ping Test ============
@app.route('/ping/<ip>')
def ping(ip):
    result = ping_test(ip)
    return jsonify({"ip": ip, "ping": result})

# ============ Gateway ============
@app.route('/gateway')
def gateway():
    try:
        result = subprocess.run(
            ["ipconfig"],
            capture_output=True, text=True
        )
        for line in result.stdout.split('\n'):
            if 'Default Gateway' in line:
                ip = line.split(':')[-1].strip()
                if ip:
                    return jsonify({"gateway": ip})
    except:
        pass
    return jsonify({"gateway": "192.168.1.1"})

if __name__ == '__main__':
    app.run(debug=True)