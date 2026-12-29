"""Seed already-linked installations from before email/phone sign-in."""
import json


def linked_adult(server, owner, key, role, contact, profile):
    def seed(key, op, **values):
        command = dict(id='0'*32, family=True, op=op, key=key, **values)
        server.stdin.write('legacy ' + json.dumps(command) + '\n')
        server.stdin.flush()
        status, result = json.loads(server.stdout.readline())
        assert status == 200, (op, status, result)
        return result

    invite = seed(owner, 'trust-invite', role=role, contact=contact, profile=profile)
    proof = seed(key, 'trust-claim', ticket=invite['ticket'])['proof']
    result = seed(owner, 'trust-confirm', ticket=invite['ticket'], checked=True, proof=proof)
    assert result['linked'] and result['as'] == role
