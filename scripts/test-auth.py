#!/usr/bin/env python3
"""Focused real auth integration, separate from final normalized certification.
Uses installed Node/Playwright and sibling Python dependencies. Owns only a unique
PostgreSQL container, its tmpfs database and the two child server processes.
"""
import json
import os
from pathlib import Path
import socket
import shutil
import tempfile
import subprocess
import time
import urllib.request
import uuid

ROOT = Path(__file__).resolve().parents[1]
BACKEND = ROOT.parent / 'goal-stats-service'
SESSION = uuid.uuid4().hex
LABEL = 'org.goalstats.auth-session'
ARTIFACTS = ROOT / 'artifacts' / ('auth-' + SESSION)

def command(*args, **kwargs):
    return subprocess.run(args, check=True, text=True, **kwargs)

def port():
    with socket.socket() as sock:
        sock.bind(('127.0.0.1', 0))
        return sock.getsockname()[1]

def wait(url, process):
    for _ in range(120):
        if process.poll() is not None:
            raise RuntimeError('Owned server exited; inspect artifacts')
        try:
            with urllib.request.urlopen(url, timeout=2):
                return
        except Exception:
            time.sleep(.5)
    raise RuntimeError('Owned server did not become ready')

def main():
    ARTIFACTS.mkdir(parents=True)
    python = BACKEND / '.venv/bin/python'
    assert python.is_file(), 'Install backend Python dependencies first'
    workspace_owner = tempfile.TemporaryDirectory(prefix='goalstats-auth-' + SESSION + '-')
    workspace = Path(workspace_owner.name)
    # Snapshot current work without private env files, ignored artifacts or other dev servers' .next.
    files = command('git', '-C', str(ROOT), 'ls-files', '--cached', '--others', '--exclude-standard', '-z', capture_output=True).stdout.split('\0')
    for name in filter(None, files):
        source = ROOT / name
        if source.is_file():
            target = workspace / name
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(source, target)
    # A real dependency directory preserves Turbopack's workspace containment.
    shutil.copytree(ROOT / 'node_modules', workspace / 'node_modules', symlinks=True)
    processes, logs = [], []
    container = None
    baseline = command('docker', 'volume', 'ls', '-q', capture_output=True).stdout.splitlines()
    receipt = {'session': SESSION, 'baseline_volumes': baseline, 'repositories': {}}
    for repo in [ROOT, BACKEND]:
        receipt['repositories'][repo.name] = {
            'head': command('git', '-C', str(repo), 'rev-parse', 'HEAD', capture_output=True).stdout.strip(),
            'status': command('git', '-C', str(repo), 'status', '--porcelain', capture_output=True).stdout,
        }
    (ARTIFACTS / 'baseline.json').write_text(json.dumps(receipt, indent=2))
    try:
        container = command('docker', 'run', '-d', '--name', 'goalstats-auth-' + SESSION,
            '--label', LABEL + '=' + SESSION, '--tmpfs', '/var/lib/postgresql/data',
            '-p', '127.0.0.1::5432', '-e', 'POSTGRES_USER=goalstats_test',
            '-e', 'POSTGRES_PASSWORD=' + uuid.uuid4().hex, '-e', 'POSTGRES_DB=goalstats_test_' + SESSION,
            'postgres:17-alpine@sha256:18cfe3ef5e6815560c98237d6216d1e5119702fb0f3894c8785dd58b8bbe5d73', capture_output=True).stdout.strip()
        info = json.loads(command('docker', 'inspect', container, capture_output=True).stdout)[0]
        password = next(v.split('=', 1)[1] for v in info['Config']['Env'] if v.startswith('POSTGRES_PASSWORD='))
        dbport = info['NetworkSettings']['Ports']['5432/tcp'][0]['HostPort']
        for _ in range(60):
            if subprocess.run(['docker', 'exec', container, 'pg_isready', '-U', 'goalstats_test'], capture_output=True).returncode == 0:
                break
            time.sleep(.5)
        else:
            raise RuntimeError('Disposable PostgreSQL not ready')
        service_port, app_port = port(), port()
        env = {**os.environ, 'APP_ENV': 'test', 'DATABASE_URL': f'postgresql+psycopg://goalstats_test:{password}@127.0.0.1:{dbport}/goalstats_test_{SESSION}',
            'AUTH_TEST_SESSION': SESSION, 'AUTH_TEST_BACKEND': str(BACKEND), 'AUTH_TEST_SERVICE_PORT': str(service_port),
            'AUTH_TEST_FIXTURE': str(ARTIFACTS / 'fixture.json'), 'AUTH_TEST_ARTIFACTS': str(ARTIFACTS),
            'AUTH_TEST_PYTHON': str(python), 'PYTHONPATH': str(BACKEND / 'src'), 'PYTHONDONTWRITEBYTECODE': '1',
            'FOOTBALL_API_BASE_URL': f'http://127.0.0.1:{service_port}', 'SERVICE_API_TOKEN': '', 'VERCEL': '',
            'GOALSTATS_LOCAL_DOCKER': '',
            'APP_TEST_BASE_URL': f'http://127.0.0.1:{app_port}', 'NODE_ENV': 'development', 'NEXT_TELEMETRY_DISABLED': '1'}
        # Reproduce ordinary Next development: no runner-supplied origin masking URL normalization.
        env.pop('GOALSTATS_APP_ORIGIN', None)
        with (ARTIFACTS / 'prepare.log').open('w') as log:
            command(str(python), str(ROOT / 'scripts/auth/service.py'), 'prepare', env=env, cwd=BACKEND, stdout=log, stderr=subprocess.STDOUT)
        with (ARTIFACTS / 'build.log').open('w') as log:
            command('npm', 'run', 'build', cwd=workspace, env={**env, 'NODE_ENV': 'production'}, stdout=log, stderr=subprocess.STDOUT)
        for name, args, cwd in [
            ('backend', [str(python), str(ROOT / 'scripts/auth/service.py'), 'serve'], BACKEND),
            ('frontend', ['node', 'node_modules/next/dist/bin/next', 'dev', '--webpack', '--hostname', '127.0.0.1', '--port', str(app_port)], workspace),
        ]:
            log = (ARTIFACTS / (name + '.log')).open('w'); logs.append(log)
            processes.append(subprocess.Popen(args, cwd=cwd, env=env, stdout=log, stderr=subprocess.STDOUT))
        wait(env['FOOTBALL_API_BASE_URL'] + '/api/v1/catalog/teams', processes[0])
        wait(env['APP_TEST_BASE_URL'] + '/login', processes[1])
        with (ARTIFACTS / 'browser.log').open('w') as log:
            command('node', 'node_modules/@playwright/test/cli.js', 'test', '--config', 'playwright.auth.config.ts', cwd=workspace, env=env, stdout=log, stderr=subprocess.STDOUT)
        origin_env = {**env, 'AUTH_ORIGINS': json.dumps([f'http://127.0.0.1:{app_port}', f'http://localhost:{app_port}']),
                      'AUTH_TEST_ARTIFACTS': str(ARTIFACTS / 'origins-unconfigured')}
        with (ARTIFACTS / 'origins-unconfigured.log').open('w') as log:
            command('node', 'scripts/auth/origin-browser.mjs', cwd=workspace, env=origin_env, stdout=log, stderr=subprocess.STDOUT)
        default_env = {**env}
        default_env.pop('APP_E2E_MODE', None)
        with (ARTIFACTS / 'default-browser.log').open('w') as log:
            command('node', 'node_modules/@playwright/test/cli.js', 'test', '--config', 'playwright.config.ts', '--output', str(ARTIFACTS / 'default-results'), cwd=workspace, env=default_env, stdout=log, stderr=subprocess.STDOUT)
        # Also exercise the actual documented launcher, including its explicit origin.
        processes[-1].terminate(); processes[-1].wait(timeout=15)
        (workspace / '.env.local').write_text(f'APP_PORT={app_port}\nFOOTBALL_API_BASE_URL=http://127.0.0.1:{service_port}\nSERVICE_API_TOKEN=\n')
        log = (ARTIFACTS / 'native-frontend.log').open('w'); logs.append(log)
        processes.append(subprocess.Popen(['node', 'scripts/development/local.mjs', 'run'], cwd=workspace, env=env, stdout=log, stderr=subprocess.STDOUT))
        wait(env['APP_TEST_BASE_URL'] + '/login', processes[-1])
        with (ARTIFACTS / 'origins-native.log').open('w') as log:
            command('node', 'scripts/auth/origin-browser.mjs', cwd=workspace,
                    env={**origin_env, 'AUTH_TEST_ARTIFACTS': str(ARTIFACTS / 'origins-native')}, stdout=log, stderr=subprocess.STDOUT)
    finally:
        for process in reversed(processes):
            process.terminate()
            try: process.wait(timeout=15)
            except subprocess.TimeoutExpired:
                process.kill(); process.wait()
        for log in logs: log.close()
        if container:
            info = json.loads(command('docker', 'inspect', container, capture_output=True).stdout)[0]
            assert info['Config']['Labels'][LABEL] == SESSION, 'Refusing unowned cleanup'
            command('docker', 'rm', '-f', container, capture_output=True)
        remaining = command('docker', 'volume', 'ls', '-q', capture_output=True).stdout.splitlines()
        assert set(baseline) <= set(remaining), 'Preexisting volume missing'
        (ARTIFACTS / 'cleanup.json').write_text(json.dumps({'owned_container_removed': container, 'children_stopped': True, 'existing_volumes_preserved': True}, indent=2))
        workspace_owner.cleanup()
        print('Focused auth artifacts:', ARTIFACTS)

if __name__ == '__main__':
    main()
