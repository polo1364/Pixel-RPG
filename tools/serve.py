"""Serve this independent project on loopback; Ctrl+C stops only this server."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import argparse
import errno
import hashlib
import json
import os
from urllib.request import build_opener, ProxyHandler
import webbrowser

ROOT = Path(__file__).resolve().parents[1]
PORT = 8322
IDENTITY_PATH = "/__pixel_rpg_server__"
IDENTITY = {"app": "Pixel-RPG", "workspace": hashlib.sha256(
    os.path.normcase(str(ROOT)).encode("utf-8")
).hexdigest()}


class ProjectHandler(SimpleHTTPRequestHandler):
    # Reuse connections: HTTP/1.0 opens one per file, and repeated page loads exhaust Windows' ports.
    protocol_version = "HTTP/1.1"
    # Release threads held by idle keep-alive connections.
    timeout = 120

    def do_GET(self):
        if self.path != IDENTITY_PATH:
            return super().do_GET()
        body = json.dumps(IDENTITY).encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def end_headers(self):
        # Revalidate every file so edits without a ?v= bump still reach the browser.
        if self.path != IDENTITY_PATH:
            self.send_header("Cache-Control", "no-cache")
        super().end_headers()


def existing_project_server(port):
    # Ignore system proxies: this check must reach the local listener directly.
    opener = build_opener(ProxyHandler({}))
    try:
        with opener.open(f"http://127.0.0.1:{port}{IDENTITY_PATH}", timeout=2) as response:
            return response.status == 200 and json.loads(response.read(4096)) == IDENTITY
    except (OSError, ValueError):
        return False

class ProjectServer(ThreadingHTTPServer):
    # Windows otherwise permits two HTTPServer instances to bind this port.
    allow_reuse_address = False
    # The page requests ~200 scripts and images at once; the default backlog of 5 refuses some.
    request_queue_size = 256


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--no-browser", action="store_true")
    args = parser.parse_args()
    handler = partial(ProjectHandler, directory=str(ROOT))
    url = f"http://127.0.0.1:{PORT}/index.html"
    try:
        server = ProjectServer(("127.0.0.1", PORT), handler)
    except OSError as error:
        address_in_use = error.errno == errno.EADDRINUSE or getattr(error, "winerror", None) == 10048
        if address_in_use and existing_project_server(PORT):
            print(f"Pixel-RPG is already running: {url}", flush=True)
            if not args.no_browser:
                webbrowser.open(url)
            return
        parser.exit(1, f"Cannot start Pixel-RPG on port {PORT}: {error}\n"
                    "The existing listener could not be verified as this project. No process was stopped.\n")
    print(f"Pixel-RPG: {url}\nPress Ctrl+C to stop.", flush=True)
    if not args.no_browser:
        webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()

if __name__ == "__main__":
    main()
