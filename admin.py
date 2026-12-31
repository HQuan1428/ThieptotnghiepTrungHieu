"""Trang quản trị thiệp, chạy trên máy này. Cho người ở nơi khác vào thì mở thêm Cloudflare Tunnel, xem README.

python admin.py             mở http://127.0.0.1:8011/admin
python admin.py build DIR   xuất trang để đưa lên mạng: thiệp chung ở /, thiệp từng khách ở /<slug>/
"""
import base64
import hashlib
import hmac
import json
import os
import re
import secrets
import shutil
import sys
import threading
import time
import webbrowser
from datetime import datetime
from html import escape
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parent
SITE = 'https://hquan1428.github.io/ThieptotnghiepTrungHieu/'  # nơi thiệp nằm khi đã đưa lên mạng
USER = 'admin'
SLUG = re.compile(r'[a-z0-9]+(-[a-z0-9]+)*')
RESERVED = {'admin', 'assets'}
MAX_BODY = 6_000_000
MAX_PHOTOS = 60
PHOTO_ID = re.compile(r'[0-9a-f]{12}')
sessions = set()
tries = {}  # địa chỉ: các lúc đăng nhập chưa đúng trong 10 phút qua
lock = threading.Lock()


def password():
    """Mật khẩu nằm ở file riêng, không đưa lên GitHub. Chưa có thì tự đặt mật khẩu mới."""
    path = ROOT / 'admin-password.txt'
    text = path.read_text('utf8').strip() if path.exists() else ''
    if not text:
        text = secrets.token_urlsafe(12)
        path.write_text(text + '\n', 'utf8')
    return text


def stamp():
    """Dấu của bản đang lưu, để hai người cùng sửa không ghi đè lên nhau."""
    return hashlib.sha256(json.dumps(load()).encode()).hexdigest()


def load():
    text = (ROOT / 'invite.js').read_text('utf8')
    guests = ROOT / 'guests.json'
    return json.loads(text[text.index('{'):text.rindex('}') + 1]), json.loads(guests.read_text('utf8')) if guests.exists() else []


def write(path, data):
    draft = path.with_name(path.name + '.tmp')  # ghi xong mới thay, mất điện giữa chừng cũng không hỏng file cũ
    draft.write_bytes(data)
    os.replace(draft, path)


def jpeg(text):
    photo = base64.b64decode(str(text).removeprefix('data:image/jpeg;base64,'), validate=True)
    if not photo.startswith(b'\xff\xd8\xff'):
        raise ValueError('Ảnh không đọc được.')
    return photo


def journey(name):
    return ROOT / 'assets' / 'journey' / name


def add_photo(data):
    """Ảnh hành trình gửi từng tấm: bản to để xem, bản nhỏ để treo trên dây. Bấm Lưu mới vào thiệp."""
    large, small = jpeg(data['large']), jpeg(data['small'])
    key = secrets.token_hex(6)
    journey('').mkdir(parents=True, exist_ok=True)
    write(journey(f'{key}.jpg'), large)
    write(journey(f'{key}-s.jpg'), small)
    return key


def tidy(old, new):
    """Xóa ảnh vừa bị bỏ, và ảnh tải lên cả ngày rồi mà không ai bấm Lưu."""
    for path in journey('').glob('*.jpg'):
        key = path.stem.removesuffix('-s')
        if key not in new and (key in old or time.time() - path.stat().st_mtime > 86400):
            path.unlink()


def save(data):
    if data['stamp'] != stamp():
        raise ValueError('Có người vừa lưu bản khác. Chép lại phần bạn đang sửa, tải lại trang rồi sửa tiếp.')
    old, _ = load()
    invite = {key: str(data['invite'].get(key, value)).replace('\r', '').strip()[:1000] for key, value in old.items()}
    photos = invite['photos'] = data['invite'].get('photos', old['photos'])
    if not isinstance(photos, list) or len(photos) > MAX_PHOTOS:
        raise ValueError(f'Chỉ treo được tối đa {MAX_PHOTOS} ảnh.')
    if len(set(map(str, photos))) != len(photos) or not all(PHOTO_ID.fullmatch(str(key)) and journey(f'{key}.jpg').is_file() and journey(f'{key}-s.jpg').is_file() for key in photos):
        raise ValueError('Danh sách ảnh không đúng. Tải lại trang rồi thử lại.')
    invite['portrait'] = old['portrait']
    if not invite['name']:
        raise ValueError('Chưa có tên trên thiệp.')
    if not invite['mapUrl'].startswith('https://'):
        raise ValueError('Link Google Maps phải bắt đầu bằng https://')
    try:
        x, y, z = invite['meetAt'] = [round(float(v), 1) for v in data['invite'].get('meetAt', old['meetAt'])]
    except (TypeError, ValueError):
        raise ValueError('Vị trí ghim không hợp lệ.') from None
    if not (-300 <= x <= 300 and -550 <= y <= 100 and 0 <= z <= 100):
        raise ValueError('Vị trí ghim nằm ngoài khuôn viên trường.')
    if invite['at']:
        try:
            invite['at'] = datetime.strptime(invite['at'][:16], '%Y-%m-%dT%H:%M').strftime('%Y-%m-%dT%H:%M')
        except ValueError:
            raise ValueError('Ngày giờ hẹn không hợp lệ.') from None
    guests, seen = [], set()
    for guest in data['guests']:
        slug, name = str(guest['slug']), ' '.join(str(guest['name']).split())[:80]
        if not name:
            raise ValueError('Có khách chưa có tên.')
        if len(slug) > 60 or not SLUG.fullmatch(slug) or slug in RESERVED:
            raise ValueError(f'Link "{slug}" không dùng được. Chỉ dùng chữ thường không dấu, số và dấu gạch nối.')
        if slug in seen:
            raise ValueError(f'Link "{slug}" bị trùng.')
        seen.add(slug)
        guests.append({'slug': slug, 'name': name})
    if data.get('portrait'):
        write(ROOT / 'assets' / 'portrait.jpg', jpeg(data['portrait']))
        invite['portrait'] = f'assets/portrait.jpg?v={int(time.time())}'  # đổi địa chỉ để trình duyệt khỏi dùng ảnh cũ
    write(ROOT / 'invite.js', ('// Nội dung thiệp. Sửa bằng trang admin: python admin.py\nconst INVITE = ' + json.dumps(invite, ensure_ascii=False, indent=2) + ';\n').encode())
    write(ROOT / 'guests.json', (json.dumps(guests, ensure_ascii=False, indent=2) + '\n').encode())
    tidy(old['photos'], photos)


def card(guest=None):
    """Trang thiệp, kèm tiêu đề và mô tả để link gửi qua Zalo, Messenger hiện đúng tên."""
    invite, _ = load()
    page = (ROOT / 'index.html').read_text('utf8')
    name = guest['name'] if guest else invite['guest']
    title = escape(f"{invite['title']} | {invite['name']}")
    about = escape(f"{invite['hello']} {name} {invite['lead']} {invite['name']}.")
    page = re.sub(r'(<title>|<meta property="og:title" content=")[^<"]*', lambda m: m[1] + title, page)
    page = re.sub(r'(<meta (?:name|property)="(?:og:)?description" content=")[^"]*', lambda m: m[1] + about, page)
    if guest:
        text = json.dumps(name, ensure_ascii=False).replace('<', '\\u003c')
        page = page.replace('"assets/', '"../assets/')
        page = page.replace('<script src="invite.js"></script>', f'<script src="../invite.js"></script>\n<script>INVITE.guest = {text}; INVITE.portrait = "../" + INVITE.portrait;</script>')
    return page.encode()


def build(out):
    out = Path(out)
    shutil.copytree(ROOT / 'assets', out / 'assets', dirs_exist_ok=True)
    shutil.copy(ROOT / 'invite.js', out)
    (out / 'index.html').write_bytes(card())
    for guest in load()[1]:
        (out / guest['slug']).mkdir(exist_ok=True)
        (out / guest['slug'] / 'index.html').write_bytes(card(guest))


class Handler(SimpleHTTPRequestHandler):
    timeout = 30

    def __init__(self, *args):
        super().__init__(*args, directory=str(ROOT))

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def log_message(self, *args):
        pass

    def reply(self, status, body=b'', kind='text/plain; charset=utf-8', **headers):
        self.send_response(status)
        self.send_header('Content-Type', kind)
        self.send_header('Content-Length', str(len(body)))
        for key, value in headers.items():
            self.send_header(key.replace('_', '-'), value)
        self.end_headers()
        self.wfile.write(body)

    def local(self):
        """Trang web lạ mà khách đang mở không gọi được vào đây, kể cả khi trỏ tên miền của nó về máy này."""
        port = self.server.server_address[1]
        host, origin = self.headers.get('Host', ''), self.headers.get('Origin')
        return (host in (f'127.0.0.1:{port}', f'localhost:{port}') or self.tunnel()) and (not origin or urlsplit(origin).netloc == host)

    def tunnel(self):
        return bool(re.fullmatch(r'[a-z0-9-]+\.trycloudflare\.com', self.headers.get('Host', '')))

    def signed_in(self):
        token = re.search(r'(?:^|; )admin=([\w-]+)', self.headers.get('Cookie', ''))
        return bool(token) and token[1] in sessions

    def do_GET(self):
        path = unquote(urlsplit(self.path).path)
        html = 'text/html; charset=utf-8'
        if not self.local():
            return self.reply(403)
        if path in ('/admin', '/admin/'):
            return self.reply(200, (ROOT / 'admin.html').read_bytes(), html)
        if path == '/admin/data':
            if not self.signed_in():
                return self.reply(401)
            invite, guests = load()
            return self.reply(200, json.dumps({'invite': invite, 'guests': guests, 'site': SITE, 'stamp': stamp()}).encode(), 'application/json')
        if path in ('/', '/index.html'):
            return self.reply(200, card(), html)
        if path == '/invite.js' or re.fullmatch(r'/assets/(journey/)?[\w-]+\.\w+', path):
            return super().do_GET()
        guest = next((g for g in load()[1] if g['slug'] == path.strip('/')), None)
        if not guest:
            return self.reply(404, 'Không có trang này.'.encode())
        if not path.endswith('/'):
            return self.reply(301, Location=path + '/')
        self.reply(200, card(guest), html)

    def do_POST(self):
        length = int(self.headers.get('Content-Length') or 0)
        if not self.local() or length > MAX_BODY:
            self.close_connection = True
            return self.reply(403)
        try:
            data = json.loads(self.rfile.read(length))
            if self.path == '/admin/login':
                who, now = self.tunnel() and self.headers.get('CF-Connecting-IP') or self.client_address[0], time.time()
                with lock:
                    tries[who] = [at for at in tries.get(who, []) if now - at < 600] + [now]
                    if len(tries[who]) > 5:
                        tries[who].pop()
                        return self.reply(429, 'Sai quá nhiều lần. Đợi 10 phút rồi thử lại.'.encode())
                    right = [hmac.compare_digest(str(data[key]).encode(), value.encode()) for key, value in (('user', USER), ('password', password()))]
                    if not all(right):
                        return self.reply(401, 'Sai tên đăng nhập hoặc mật khẩu.'.encode())
                    del tries[who]
                token = secrets.token_urlsafe(24)
                sessions.add(token)
                return self.reply(204, Set_Cookie=f'admin={token}; HttpOnly; SameSite=Strict; Path=/admin' + '; Secure' * self.tunnel())
            if self.path not in ('/admin/data', '/admin/photo'):
                return self.reply(404)
            if not self.signed_in():
                return self.reply(401)
            if self.path == '/admin/photo':
                return self.reply(200, json.dumps({'id': add_photo(data)}).encode(), 'application/json')
            with lock:
                save(data)
            self.reply(204)
        except (KeyError, TypeError, AttributeError, json.JSONDecodeError):
            self.reply(400, 'Dữ liệu gửi lên bị thiếu.'.encode())
        except ValueError as error:
            self.reply(400, str(error).encode())


class Server(ThreadingHTTPServer):
    allow_reuse_address = os.name != 'nt'  # trên Windows, bật lên thì hai máy chủ dùng chung một cổng mà không báo lỗi


def serve(port=8011):
    return Server(('127.0.0.1', port), Handler)


if __name__ == '__main__':
    if sys.argv[1:2] == ['build']:
        build(sys.argv[2])
    else:
        server = serve()
        password()
        url = f'http://127.0.0.1:{server.server_address[1]}/admin'
        print(f'Trang admin: {url}\nMật khẩu: xem file admin-password.txt\nBấm Ctrl+C để tắt.', flush=True)
        webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
