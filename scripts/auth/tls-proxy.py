"""HTTPS edge used only by the owned Docker authentication regression runner."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import http.client
import ssl

class Proxy(BaseHTTPRequestHandler):
    def do_GET(self):
        host = self.headers.get('Host', '').split(':')[0]
        if host not in {'app.goalstats.example', 'api.goalstats.example'}:
            self.send_error(400); return
        upstream = 'frontend' if host.startswith('app.') else 'backend'
        connection = http.client.HTTPConnection(upstream, 3000 if upstream == 'frontend' else 8000, timeout=40)
        headers = {k:v for k,v in self.headers.items() if k.lower() not in {'connection', 'transfer-encoding'}}
        # Preserve assertions so forged headers reach and are rejected by the gateway.
        # This test edge must not conceal a gateway regression by sanitizing test inputs.
        headers.setdefault('X-Forwarded-Host', self.headers['Host'])
        headers.setdefault('X-Forwarded-Proto', 'https')
        body = self.rfile.read(int(self.headers.get('Content-Length', '0')))
        try:
            connection.request(self.command, self.path, body=body, headers=headers)
            response = connection.getresponse(); data = response.read()
            self.send_response(response.status)
            for key,value in response.getheaders():
                if key.lower() not in {'connection','transfer-encoding','content-length'}: self.send_header(key,value)
            self.send_header('Content-Length',str(len(data))); self.end_headers(); self.wfile.write(data)
        finally: connection.close()
    do_POST = do_GET
    do_OPTIONS = do_GET
    do_PATCH = do_GET

context = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
context.load_cert_chain('/tls/cert.pem','/tls/key.pem')
server = ThreadingHTTPServer(('0.0.0.0',443),Proxy)
server.socket = context.wrap_socket(server.socket,server_side=True)
server.serve_forever()
