"""Read an automatically delivered link from the local Worker's mock outbox."""
import json
import re


def delivered_link(server, contact):
    server.stdin.write('outbox\n')
    server.stdin.flush()
    [(destination, message)] = json.loads(server.stdout.readline())
    assert destination == contact
    return re.search(r'https://ld0\.org/ancestral/verify/#([a-f0-9]{64})', message)[1]
