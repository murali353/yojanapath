import requests

BASE_URL = 'http://127.0.0.1:8000'

# 1. API Health Check
r = requests.get(BASE_URL + '/')
print('1. Root API Check:', r.status_code, r.json())

# 2. Student Login
r = requests.post(BASE_URL + '/api/auth/login', json={'email': 'student@demo.edu', 'password': 'StudentPass123!'})
print('2. Student Login:', r.status_code)
student_token = r.json()['access_token']

# 3. Google Sync Test (Regular Student)
r = requests.post(BASE_URL + '/api/auth/google-sync', json={'email': 'studentgoogle@gmail.com', 'name': 'Google Student'})
print('3. Google Sync (Regular Student): Role ->', r.json()['user']['role'])

# 4. Google Sync Test (Admin Email)
r = requests.post(BASE_URL + '/api/auth/google-sync', json={'email': 'admin@scholarshipfinder.org', 'name': 'Admin Google'})
print('4. Google Sync (Admin Email): Role ->', r.json()['user']['role'])

# 5. Forgot Password Request Test
r = requests.post(BASE_URL + '/api/auth/forgot-password', json={'email': 'student@demo.edu'})
print('5. Forgot Password:', r.status_code, r.json()['message'])

# 6. Check Rule Engine Eligibility
headers = {'Authorization': f'Bearer {student_token}'}
r = requests.post(BASE_URL + '/api/student/check-eligibility', headers=headers)
data = r.json()
print(f"6. Eligibility Check -> Total: {data['total_checked']}, Eligible: {data['eligible_count']}, Not Eligible: {data['not_eligible_count']}")

# 7. Admin Stats
r = requests.post(BASE_URL + '/api/auth/login', json={'email': 'admin@scholarshipfinder.org', 'password': 'AdminPass123!'})
admin_token = r.json()['access_token']
headers_admin = {'Authorization': f'Bearer {admin_token}'}
r = requests.get(BASE_URL + '/api/admin/stats', headers=headers_admin)
print('7. Admin Stats:', r.json())
