try:
    import usocket as socket
except:
    import socket

CONTENT = b"""HTTP/1.0 200 OK
\r\n
Hello #d from MicroPython!
"""

def main(micropython_optimize=False):
    s = socket.socket()
    s.setblocking(False)
    
    # Bind địa chỉ để server có thể truy cập từ các thiết bị khác trong mạng
    ai = socket.getaddrinfo("0.0.0.0", 8080)
    print("Bind address info:", ai)
    addr = ai[0][-1]
    
    s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    s.bind(addr)
    s.listen(1)
    print("Listening, connect your browser to http://<this_host>:8080/")
    
    counter = 0