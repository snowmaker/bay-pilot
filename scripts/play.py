"""Run an unpacked Bay Pilot game with Python 3 and a local browser."""
import argparse
import functools
import os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import subprocess
import sys
from threading import Thread
import webbrowser


class Handler(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map,
                      '.wasm': 'application/wasm', '.glb': 'model/gltf-binary',
                      '.ktx2': 'image/ktx2', '.hdr': 'application/octet-stream'}

    def log_message(self, *args):
        if self.verbose:
            super().log_message(*args)

    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--port', type=int, default=8785)
    parser.add_argument('--no-open', action='store_true')
    parser.add_argument('--verbose', action='store_true')
    parser.add_argument('--run', nargs=argparse.REMAINDER, help=argparse.SUPPRESS)
    args = parser.parse_args()
    root = Path(__file__).resolve().parent.parent
    game = root / 'web'
    if not (game / 'index.html').is_file() or not (game / 'assets').is_dir():
        parser.error('Extract the entire folder before launching the game.')
    Handler.verbose = args.verbose
    handler = functools.partial(Handler, directory=str(game))
    try:
        server = ThreadingHTTPServer(('127.0.0.1', args.port), handler)
    except OSError as ex:
        parser.error(f'{ex}. Try another port, for example --port 8790.')
    with server:
        url = f'http://127.0.0.1:{server.server_port}/index.html'
        print(f'Bay Pilot is at {url}', flush=True)
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            if args.run:
                return subprocess.run(args.run, cwd=root,
                                      env=dict(os.environ, BAY_URL=url)).returncode
            print('Press Ctrl+C here to stop the local server.', flush=True)
            if not args.no_open:
                webbrowser.open(url)
            thread.join()
        except KeyboardInterrupt:
            print('Closing the local server.')
        finally:
            server.shutdown()
            thread.join()
    return 0


if __name__ == '__main__':
    sys.exit(main())
