"""Launcher identity and duplicate-start checks; no player/browser state used."""
from functools import partial
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from unittest.mock import patch
import errno
import importlib.util
import io
import json
import unittest
from urllib.request import urlopen

spec = importlib.util.spec_from_file_location("pixel_serve", Path(__file__).resolve().parents[1] / "tools/serve.py")
serve = importlib.util.module_from_spec(spec)
spec.loader.exec_module(serve)


class ForeignHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_response(200)
        self.end_headers()
        self.wfile.write(json.dumps({"app": "Pixel-RPG", "workspace": "another-project"}).encode())

    def log_message(self, *args):
        pass


class LauncherTests(unittest.TestCase):
    def server(self, handler):
        server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        self.addCleanup(server.server_close)
        self.addCleanup(thread.join)
        self.addCleanup(server.shutdown)
        return server.server_address[1]

    def test_real_identity_and_static_files(self):
        port = self.server(partial(serve.ProjectHandler, directory=str(serve.ROOT)))
        self.assertTrue(serve.existing_project_server(port))
        with urlopen(f"http://127.0.0.1:{port}/index.html") as response:
            self.assertEqual(response.read(), (serve.ROOT / "index.html").read_bytes())

    def test_foreign_project_rejected(self):
        port = self.server(ForeignHandler)
        self.assertFalse(serve.existing_project_server(port))

    def duplicate(self, args, verified, error=None):
        with patch("sys.argv", ["serve.py", *args]), \
             patch.object(serve, "ProjectServer", side_effect=error or OSError(errno.EADDRINUSE, "in use")), \
             patch.object(serve, "existing_project_server", return_value=verified), \
             patch.object(serve.webbrowser, "open") as browser, \
             patch("sys.stdout", new_callable=io.StringIO), \
             patch("sys.stderr", new_callable=io.StringIO):
            if verified and error is None:
                serve.main()
                self.assertEqual(browser.call_count, 0 if "--no-browser" in args else 1)
            else:
                with self.assertRaises(SystemExit) as raised:
                    serve.main()
                self.assertEqual(raised.exception.code, 1)
                browser.assert_not_called()

    def test_duplicate_opens_existing_game(self):
        self.duplicate([], True)

    def test_no_browser_flag(self):
        self.duplicate(["--no-browser"], True)

    def test_foreign_listener_exits_without_opening(self):
        self.duplicate([], False)

    def test_other_bind_errors_are_not_reused(self):
        self.duplicate([], True, OSError(errno.EACCES, "denied"))


if __name__ == "__main__":
    unittest.main()
