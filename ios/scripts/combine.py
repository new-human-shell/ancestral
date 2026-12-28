"""Combine offline styles and ordered classic scripts for the app's local URL handler."""
import re
import sys
from pathlib import Path


def combine(folder):
    page = folder / "index.html"
    html = page.read_text(encoding="utf-8")
    for pattern, output, start, end, joiner in [
        (r'<link rel="stylesheet" href="([\w.-]+\.css)">', 'homestead.css',
         '<link rel="stylesheet" href="', '">', '\n'),
        (r'<script src="([\w.-]+\.js)"></script>', 'homestead.js',
         '<script src="', '"></script>', '\n;\n')
    ]:
        matches = list(re.finditer(pattern, html))
        if not matches:
            raise ValueError(f"No local imports found for {output}")
        paths = [m.group(1) for m in matches]
        if output.endswith(".js"):
            # Keep application startup separate. It intentionally runs after
            # all the game's top-level bindings have been initialized.
            if paths.pop() != 'app.js':
                raise ValueError('Expected app.js as the final script')
            matches.pop()
        if any(html[left.end():right.start()].strip() for left, right in zip(matches, matches[1:])):
            raise ValueError(f"Interleaved imports in {output}")
        if len(paths) != len(set(paths)):
            raise ValueError(f"Repeated import in {output}")
        parts = [f'/* {name} */\n' + (folder / name).read_text(encoding="utf-8") for name in paths]
        (folder / output).write_text(joiner.join(parts) + '\n', encoding="utf-8")
        html = html[:matches[0].start()] + start + output + end + html[matches[-1].end():]
    page.write_text(html, encoding="utf-8")


if __name__ == "__main__":
    combine(Path(sys.argv[1]))
