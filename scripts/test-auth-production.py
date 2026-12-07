#!/usr/bin/env python3
"""Owned production-mode Docker/HTTPS auth regression; never uses existing databases."""
import json,os,subprocess,tempfile,time,uuid,socket,urllib.request,urllib.error,ssl
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]; BACKEND=ROOT.parent/'goal-stats-service'
SESSION=uuid.uuid4().hex; LABEL='org.goalstats.origin-session'; PREFIX='goalstats-origin-'+SESSION
ARTIFACTS=ROOT/'artifacts'/PREFIX

def run(*args,**kw):return subprocess.run(args,check=True,text=True,**kw)
def main():
 ARTIFACTS.mkdir(parents=True); containers=[]; images=[]; network=False
 baseline=run('docker','volume','ls','-q',capture_output=True).stdout.splitlines()
 with tempfile.TemporaryDirectory(prefix=PREFIX) as temp:
  temp=Path(temp); token=uuid.uuid4().hex+uuid.uuid4().hex; password=uuid.uuid4().hex
  def envfile(name,values):
   path=temp/name;path.write_text(''.join(f'{k}={v}\n' for k,v in values.items()));path.chmod(0o600);return str(path)
  def start(name,image,*args):
   container=PREFIX+'-'+name
   run('docker','run','-d','--name',container,'--label',LABEL+'='+SESSION,'--network',PREFIX,'--network-alias',name,*args,image,capture_output=True)
   containers.append(container);return container
  try:
   for name,repo,target in [('backend',BACKEND,'runtime'),('frontend',ROOT,'runtime')]:
    tag=PREFIX+'-'+name
    with (ARTIFACTS/(name+'-build.log')).open('w') as log:run('docker','build','--target',target,'-t',tag,'.',cwd=repo,stdout=log,stderr=subprocess.STDOUT)
    images.append(tag)
   run('openssl','req','-x509','-newkey','rsa:2048','-nodes','-days','1','-keyout',str(temp/'key.pem'),'-out',str(temp/'cert.pem'),'-subj','/CN=api.goalstats.example','-addext','subjectAltName=DNS:api.goalstats.example,DNS:app.goalstats.example',capture_output=True)
   run('docker','network','create','--label',LABEL+'='+SESSION,PREFIX,capture_output=True);network=True
   pg=start('postgres','postgres:17-alpine@sha256:18cfe3ef5e6815560c98237d6216d1e5119702fb0f3894c8785dd58b8bbe5d73','--tmpfs','/var/lib/postgresql/data','--env-file',envfile('pg.env',{'POSTGRES_USER':'goalstats_test','POSTGRES_PASSWORD':password,'POSTGRES_DB':'goalstats_test_'+SESSION}))
   for _ in range(60):
    if subprocess.run(['docker','exec',pg,'pg_isready','-U','goalstats_test'],capture_output=True).returncode==0:break
    time.sleep(.5)
   else:raise RuntimeError('PostgreSQL not ready')
   backend_env=envfile('backend.env',{'APP_ENV':'production','DATABASE_URL':f'postgresql+psycopg://goalstats_test:{password}@postgres:5432/goalstats_test_{SESSION}','SERVICE_API_TOKEN':token,'FLASK_SKIP_DOTENV':'1','OPENAPI_ENABLED':'false'})
   # Owned, empty database only; migrations from the exact backend image.
   with (ARTIFACTS/'migration.log').open('w') as log:run('docker','run','--rm','--network',PREFIX,'--env-file',backend_env,PREFIX+'-backend','alembic','upgrade','head',stdout=log,stderr=subprocess.STDOUT)
   start('backend',PREFIX+'-backend','--env-file',backend_env)
   with socket.socket() as sock:sock.bind(('127.0.0.1',0));port=sock.getsockname()[1]
   origin=f'https://app.goalstats.example:{port}'
   start('frontend',PREFIX+'-frontend','--env-file',envfile('frontend.env',{'FOOTBALL_API_BASE_URL':'https://api.goalstats.example','SERVICE_API_TOKEN':token,'GOALSTATS_APP_ORIGIN':origin,'NODE_EXTRA_CA_CERTS':'/tls/cert.pem'}),'-v',str(temp/'cert.pem')+':/tls/cert.pem:ro')
   proxy=PREFIX+'-edge'
   run('docker','run','-d','--name',proxy,'--label',LABEL+'='+SESSION,'--network',PREFIX,'--network-alias','api.goalstats.example','-p',f'127.0.0.1:{port}:443','--user','0','-v',str(temp)+':/tls:ro','-v',str(ROOT/'scripts/auth/tls-proxy.py')+':/proxy.py:ro',PREFIX+'-backend','python','/proxy.py',capture_output=True);containers.append(proxy)
   for _ in range(120):
    try:
     req=urllib.request.Request(f'https://127.0.0.1:{port}/login',headers={'Host':f'app.goalstats.example:{port}'})
     with urllib.request.urlopen(req,context=ssl._create_unverified_context(),timeout=2) as response:
      if response.status==200:break
    except Exception:time.sleep(.5)
   else:raise RuntimeError('HTTPS stack not ready')
   env={**os.environ,'AUTH_ORIGINS':json.dumps([origin]),'AUTH_TEST_ARTIFACTS':str(ARTIFACTS/'browser'),'AUTH_TEST_TLS':'1','AUTH_HOST_RULES':'MAP app.goalstats.example 127.0.0.1, MAP api.goalstats.example 127.0.0.1'}
   with (ARTIFACTS/'browser.log').open('w') as log:run('node','scripts/auth/origin-browser.mjs',cwd=ROOT,env=env,stdout=log,stderr=subprocess.STDOUT)
   (ARTIFACTS/'configuration.json').write_text(json.dumps({'backend_head':run('git','rev-parse','HEAD',cwd=BACKEND,capture_output=True).stdout.strip(),'frontend_head':run('git','rev-parse','HEAD',cwd=ROOT,capture_output=True).stdout.strip(),'frontend_mode':'production','backend_mode':'production','origin':origin,'upstream':'https://api.goalstats.example','tls':'ephemeral trusted test certificate; browser accepts test CA','database':'new isolated PostgreSQL 17 on private Docker network; database TLS is outside this transport regression'},indent=2))
  finally:
   for container in reversed(containers):
    info=json.loads(run('docker','inspect',container,capture_output=True).stdout)[0]
    assert info['Config']['Labels'][LABEL]==SESSION
    with (ARTIFACTS/(container.removeprefix(PREFIX+'-')+'.log')).open('w') as log:subprocess.run(['docker','logs',container],stdout=log,stderr=subprocess.STDOUT)
    run('docker','rm','-f',container,capture_output=True)
   if network:run('docker','network','rm',PREFIX,capture_output=True)
   for image in images:run('docker','image','rm',image,capture_output=True)
   remaining=run('docker','volume','ls','-q',capture_output=True).stdout.splitlines();assert set(baseline)<=set(remaining)
   (ARTIFACTS/'cleanup.json').write_text(json.dumps({'owned_containers_removed':containers,'owned_network_removed':network,'existing_volumes_preserved':True},indent=2))
   print('Production auth artifacts:',ARTIFACTS)
if __name__=='__main__':main()
