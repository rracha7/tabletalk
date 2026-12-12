"""Local dev server: same as `python3 -m http.server`, but tells the browser never to
cache, so edits to JS, CSS and images show up on a normal reload. Development only.

    python3 dev-server.py 5173          # this computer only (http://localhost:5173)
    python3 dev-server.py 5173 --lan    # also phones on the same Wi-Fi (http://<this-mac's-ip>:5173)
"""
import http.server
import os
import re
import socket
import sys


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, must-revalidate")
        self.send_header("Accept-Ranges", "bytes")
        super().end_headers()

    # iOS Safari only plays <video> from servers that answer byte-range requests,
    # so serve a single "Range: bytes=a-b" with 206 Partial Content.
    def send_head(self):
        rng = self.headers.get("Range")
        m = re.fullmatch(r"bytes=(\d*)-(\d*)", rng.strip()) if rng else None
        path = self.translate_path(self.path)
        if not m or os.path.isdir(path) or not os.path.isfile(path):
            return super().send_head()
        size = os.path.getsize(path)
        a, b = m.groups()
        if a == "":
            start, end = max(0, size - int(b or 0)), size - 1
        else:
            start, end = int(a), min(int(b) if b else size - 1, size - 1)
        if start >= size or start > end:
            self.send_response(416)
            self.send_header("Content-Range", f"bytes */{size}")
            self.end_headers()
            return None
        f = open(path, "rb")
        f.seek(start)
        self.send_response(206)
        self.send_header("Content-Type", self.guess_type(path))
        self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        self.send_header("Content-Length", str(end - start + 1))
        self.end_headers()
        return _Slice(f, end - start + 1)


class _Slice:
    """File wrapper that stops after n bytes, for copyfile() in a range response."""
    def __init__(self, f, n):
        self.f, self.n = f, n

    def read(self, size=-1):
        if self.n <= 0:
            return b""
        data = self.f.read(self.n if size < 0 else min(size, self.n))
        self.n -= len(data)
        return data

    def close(self):
        self.f.close()


class Server(http.server.ThreadingHTTPServer):
    daemon_threads = True
    # The default backlog of 5 resets connections when the page requests many
    # modules and images at once (seen as net::ERR_CONNECTION_RESET).
    request_queue_size = 128


def lan_ip():
    # Asks the OS which interface it would route out of; no packet is sent.
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(("192.0.2.1", 80))
        return s.getsockname()[0]
    except OSError:
        return None
    finally:
        s.close()


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    lan = "--lan" in sys.argv
    port = int(args[0]) if args else 5173
    host = "0.0.0.0" if lan else "127.0.0.1"
    print(f"TableTalk dev server on http://localhost:{port}", flush=True)
    if lan:
        ip = lan_ip()
        print(f"On your phone (same Wi-Fi): http://{ip or '<this-computer-ip>'}:{port}/?r=lorella&t=12", flush=True)
    Server((host, port), NoCacheHandler).serve_forever()
