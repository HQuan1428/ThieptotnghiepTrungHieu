"""python test_admin.py"""
import base64
import json
import re
import shutil
import tempfile
import threading
import unittest
from http.client import HTTPConnection
from pathlib import Path

import admin

JPEG = 'data:image/jpeg;base64,' + base64.b64encode(b'\xff\xd8\xff\xe0anh').decode()


class AdminTest(unittest.TestCase):
    def setUp(self):
        home, self.dir = admin.ROOT, tempfile.TemporaryDirectory()
        self.addCleanup(self.dir.cleanup)
        self.addCleanup(setattr, admin, 'ROOT', home)
        admin.ROOT = Path(self.dir.name)
        for name in ('index.html', 'invite.js', 'admin.html'):
            shutil.copy(home / name, admin.ROOT)
        (admin.ROOT / 'assets').mkdir()
        card = admin.ROOT / 'invite.js'  # the real photo files are not copied, so start with none
        card.write_text(re.sub(r'"photos": \[[^\]]*\]', '"photos": []', card.read_text('utf8')), 'utf8')
        (admin.ROOT / 'admin-password.txt').write_text('mat-khau-de-thu')
        admin.tries.clear()
        self.server = admin.serve(0)
        self.addCleanup(self.server.server_close)
        self.addCleanup(self.server.shutdown)
        threading.Thread(target=self.server.serve_forever, daemon=True).start()
        self.cookie = ''

    def call(self, method, path, body=None, **headers):
        http = HTTPConnection('127.0.0.1', self.server.server_address[1])
        http.request(method, path, body if body is None else json.dumps(body), {'Cookie': self.cookie, **headers})
        answer = http.getresponse()
        text = answer.read().decode(errors='replace')
        http.close()
        return answer.status, text, answer.headers

    def login(self):
        status, _, headers = self.call('POST', '/admin/login', {'user': 'admin', 'password': 'mat-khau-de-thu'})
        self.assertEqual(status, 204)
        self.cookie = headers['Set-Cookie'].split(';')[0]

    def save(self, guests=(), portrait=None, **changes):
        return self.call('POST', '/admin/data', {'invite': {**admin.load()[0], **changes}, 'guests': list(guests), 'portrait': portrait, 'stamp': admin.stamp()})[:2]

    def test_only_signed_in_can_read_or_save(self):
        self.assertEqual(self.call('POST', '/admin/login', {'user': 'admin', 'password': '2'})[0], 401)
        self.assertEqual(self.call('GET', '/admin/data')[0], 401)
        self.assertEqual(self.save(name='Lạ')[0], 401)
        self.login()
        self.assertEqual(self.call('GET', '/admin/data')[0], 200)
        self.assertEqual(self.call('GET', '/admin/data', Host='evil.example')[0], 403)
        self.assertEqual(self.call('POST', '/admin/data', {}, Origin='https://evil.example')[0], 403)

    def test_save_then_every_guest_has_a_card(self):
        self.login()
        guests = [{'slug': 'nguyen-van-an', 'name': 'Nguyễn Văn  An'}, {'slug': 'x', 'name': '</script><b>"'}]
        self.assertEqual(self.save(guests, JPEG, name='Trần "B"', at='2027-01-02T09:30', meetAt=[10.04, -50, 3]), (204, ''))
        invite = admin.load()[0]
        self.assertEqual((invite['name'], invite['at'], invite['meetAt']), ('Trần "B"', '2027-01-02T09:30', [10, -50, 3]))
        self.assertTrue(invite['portrait'].startswith('assets/portrait.jpg?v='))
        page = self.call('GET', '/nguyen-van-an/')[1]
        self.assertIn('INVITE.guest = "Nguyễn Văn An"', page)
        self.assertIn('Trân trọng kính mời Nguyễn Văn An', page)
        self.assertIn('| Trần &quot;B&quot;</title>', page)
        self.assertNotIn('"assets/', page)
        self.assertNotIn('</script><b>', self.call('GET', '/x/')[1])
        out = admin.ROOT / 'out'
        admin.build(out)
        self.assertEqual((out / 'nguyen-van-an' / 'index.html').read_text('utf8'), page)
        self.assertTrue((out / 'assets' / 'portrait.jpg').exists())
        self.assertFalse((out / 'guests.json').exists() or (out / 'admin.html').exists())

    def test_journey_photos(self):
        photo = {'large': JPEG, 'small': JPEG}
        self.assertEqual(self.call('POST', '/admin/photo', photo)[0], 401)
        self.login()
        self.assertEqual(self.call('POST', '/admin/photo', {'large': JPEG, 'small': 'data:image/jpeg;base64,PHN2Zz4='})[0], 400)
        first, second = [json.loads(self.call('POST', '/admin/photo', photo)[1])['id'] for _ in range(2)]
        for bad in (['../invite'], ['0' * 12], [first, first], first):
            self.assertEqual(self.save(photos=bad)[0], 400, bad)
        self.assertEqual(self.save([{'slug': 'a', 'name': 'A'}], photos=[first, second]), (204, ''))
        self.assertEqual(admin.load()[0]['photos'], [first, second])
        self.assertEqual(self.call('GET', f'/assets/journey/{first}-s.jpg')[0], 200)
        self.assertIn('"../assets/journey/"', self.call('GET', '/a/')[1])
        out = admin.ROOT / 'out'
        admin.build(out)
        self.assertTrue((out / 'assets' / 'journey' / f'{second}.jpg').exists())
        self.assertEqual(self.save(photos=[second])[0], 204)
        self.assertEqual(sorted(p.name for p in admin.journey('').iterdir()), [f'{second}-s.jpg', f'{second}.jpg'])

    def test_bad_input_changes_nothing(self):
        self.login()
        before = (admin.ROOT / 'invite.js').read_bytes()
        for guests, portrait, changes in [
            ([], None, {'name': ' '}), ([], None, {'mapUrl': 'javascript:alert(1)'}), ([], None, {'at': 'mai'}), ([], None, {'meetAt': 'x'}), ([], None, {'meetAt': [0, 0]}), ([], None, {'meetAt': [0, 999, 0]}), ([], None, {'meetAt': [0, 0, 'nan']}), ([], 'data:image/jpeg;base64,PHN2Zz4=', {}),
            ([{'slug': '../x', 'name': 'A'}], None, {}), ([{'slug': 'admin', 'name': 'A'}], None, {}), ([{'slug': 'a', 'name': 'A'}, {'slug': 'a', 'name': 'B'}], None, {}), ([{'slug': 'a'}], None, {}),
        ]:
            with self.subTest(guests=guests, changes=changes):
                self.assertEqual(self.save(guests, portrait, **changes)[0], 400)
        self.assertEqual((admin.ROOT / 'invite.js').read_bytes(), before)

    def test_password_guessing_is_stopped(self):
        guess = lambda text, ip: self.call('POST', '/admin/login', {'user': 'admin', 'password': text}, Host='a-b.trycloudflare.com', **{'CF-Connecting-IP': ip})
        self.assertEqual([guess('1', '1.1.1.1')[0] for _ in range(7)], [401] * 5 + [429] * 2)
        self.assertEqual(guess('mat-khau-de-thu', '1.1.1.1')[0], 429)
        status, _, headers = guess('mat-khau-de-thu', '2.2.2.2')
        self.assertEqual(status, 204)
        self.assertIn('Secure', headers['Set-Cookie'])

    def test_tunnel_accepts_only_its_own_pages(self):
        self.login()
        host = 'a-b.trycloudflare.com'
        self.assertEqual(self.call('GET', '/admin/data', Host=host, Origin='https://' + host)[0], 200)
        for headers in ({'Host': host, 'Origin': 'https://x.trycloudflare.com'}, {'Host': host + '.evil.example'}, {'Host': 'evil-trycloudflare.com'}):
            self.assertEqual(self.call('GET', '/admin/data', **headers)[0], 403, headers)

    def test_second_editor_does_not_overwrite_the_first(self):
        self.login()
        data = json.loads(self.call('GET', '/admin/data')[1])
        self.assertEqual(self.save(name='Người trước')[0], 204)
        self.assertEqual(self.call('POST', '/admin/data', {**data, 'portrait': None})[0], 400)
        self.assertEqual(admin.load()[0]['name'], 'Người trước')

    def test_missing_password_is_replaced(self):
        (admin.ROOT / 'admin-password.txt').write_text('')
        self.assertGreaterEqual(len(admin.password()), 10)
        self.assertEqual(admin.password(), admin.password())

    def test_private_files_stay_private(self):
        for path in ('/admin-password.txt', '/admin.py', '/guests.json', '/.git/config', '/assets/../admin.py', '/assets/%2e%2e/admin.py', '/assets/'):
            self.assertEqual(self.call('GET', path)[0], 404, path)


if __name__ == '__main__':
    unittest.main()
