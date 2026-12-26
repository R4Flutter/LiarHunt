"""Local test server:  python tools/serve.py 8123
Python's own http.server drops connections when a page asks for many files at once (its queue is 5), which shows up as
missing pictures and sounds. This one queues 256 and never caches, so a reload always shows the newest files."""
import functools, http.server, os, sys

class Server(http.server.ThreadingHTTPServer):
    request_queue_size, daemon_threads = 256, True

class Files(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store"); super().end_headers()
    def log_message(self, *a): pass

root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
Server(("", int(sys.argv[1]) if len(sys.argv) > 1 else 8123), functools.partial(Files, directory=root)).serve_forever()
