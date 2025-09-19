import os
from fastapi.testclient import TestClient
from main import app


def test_upload_local_file():
	client = TestClient(app)
	file_path = os.path.join('uploads', 'C_unit_1.pdf')
	if not os.path.exists(file_path):
		print('File not found:', file_path)
		return
	with open(file_path, 'rb') as f:
		files = {'file': ('C_unit_1.pdf', f, 'application/pdf')}
		resp = client.post('/qa/upload', files=files)
		print('status_code:', resp.status_code)
		try:
			print('json:', resp.json())
		except Exception as e:
			print('response text:', resp.text)


if __name__ == '__main__':
	test_upload_local_file()

