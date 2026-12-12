#!/usr/bin/env python3
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
import os,sys,pathlib,webbrowser
os.chdir(pathlib.Path(__file__).resolve().parent.parent/'Play')
class GameHandler(SimpleHTTPRequestHandler):
 def end_headers(self):
  self.send_header('Cache-Control','no-cache')
  super().end_headers()
 def log_message(self,*args):pass
port=int(os.environ.get('SECTOR_PORT',8764))
server=ThreadingHTTPServer(('127.0.0.1',port),GameHandler)
print('http://127.0.0.1:%d/'%port,flush=True)
if '--open' in sys.argv:webbrowser.open('http://127.0.0.1:%d/'%port)
server.serve_forever()
