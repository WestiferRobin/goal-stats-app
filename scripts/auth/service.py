"""Fixture operations restricted to the focused runner's disposable database."""
import json
import os
from pathlib import Path
import re
import sys
from sqlalchemy import inspect, text
from infra.resources.db import Database
from settings.environment import load_application

session = os.environ['AUTH_TEST_SESSION']
assert re.fullmatch('[a-f0-9]{32}', session)
database = Database(load_application().database)
url = database.engine.url
assert url.host == '127.0.0.1' and url.database == 'goalstats_test_' + session
assert os.environ['APP_ENV'] == 'test'
mode = sys.argv[1]
if mode == 'prepare':
    assert inspect(database.engine).get_table_names() == [], 'Refusing a nonempty database'
    from alembic import command
    from alembic.config import Config
    command.upgrade(Config(str(Path(os.environ['AUTH_TEST_BACKEND']) / 'alembic.ini')), 'head')
    from models.team import Team
    from models.scenario import Scenario
    from schemas.scenario.base import SCENARIO_EXAMPLE
    with database.transaction() as db:
        db.add_all([Team(team_id=i, name=name, name_key=name.lower(), category='test') for i, name in [(1, 'First'), (2, 'Second')]])
        db.flush()
        legacy = Scenario(**SCENARIO_EXAMPLE, owner_user_id=None)
        db.add(legacy)
        db.flush()
        from models.prediction import Prediction
        prediction = Prediction(scenario_id=legacy.scenario_id, model_version='legacy-ownerless',
            team1_win_probability=.3, draw_probability=.4, team2_win_probability=.3,
            input_snapshot={}, details={})
        db.add(prediction)
        db.flush()
        Path(os.environ['AUTH_TEST_FIXTURE']).write_text(json.dumps({'input': SCENARIO_EXAMPLE, 'legacy_id': legacy.scenario_id, 'legacy_prediction_id': prediction.prediction_id}))
elif mode == 'expire':
    # Expire only the named test account in this freshly owned database.
    with database.transaction() as db:
        db.execute(text("UPDATE user_sessions SET expires_at=now()-interval '1 second' WHERE user_id IN (SELECT user_id FROM users WHERE email=:email)"), {'email': sys.argv[2]})
elif mode == 'serve':
    from main import create_app
    create_app().run(host='127.0.0.1', port=int(os.environ['AUTH_TEST_SERVICE_PORT']), use_reloader=False)
else:
    raise ValueError('Unsupported fixture operation')
