import http.server, socketserver, threading, time, urllib.request

PORT = 8099
handler = http.server.SimpleHTTPRequestHandler
try:
    httpd = socketserver.TCPServer(("127.0.0.1", PORT), handler)
    print("BOUND OK", flush=True)
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    time.sleep(1)
    with urllib.request.urlopen(f"http://127.0.0.1:{PORT}/index.html", timeout=5) as r:
        print("GET", r.status, len(r.read()), flush=True)
    httpd.shutdown()
except Exception as e:
    print("FAIL", type(e).__name__, e, flush=True)
