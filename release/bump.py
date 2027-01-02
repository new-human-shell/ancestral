"""Increment the shared Android, web and iOS version, plus both build counters."""
from pathlib import Path
import argparse
import json
import re

root=Path(__file__).resolve().parents[1]
number=r'(?:0|[1-9][0-9]*)'
version=rf'{number}\.{number}\.{number}'
levels=('major','minor','patch')


def parse(value):
    if not re.fullmatch(version,value):
        raise ValueError(f'Expected three whole numbers in {value!r}')
    return tuple(map(int,value.split('.')))


def bump(current,level):
    position=levels.index(level)
    parts=list(parse(current))
    parts[position]+=1
    parts[position+1:]=[0]*(2-position)
    return '.'.join(map(str,parts))


platforms=('app/src/main/AndroidManifest.xml','ios/Build.xcconfig')
checkpoint='app/src/main/assets/ancestral-checkpoint.json'


def versions(inputs):
    def match(text,prefix,fmt,suffix):
        found=list(re.finditer(prefix+'('+fmt+')'+suffix,text,re.M))
        if len(found)!=1:
            raise ValueError(f'Expected one value for {prefix}')
        return found[0]
    def pair(text,prop,count,suffix):
        return match(text,prop,version,suffix),match(text,count,number,suffix)
    android=pair(inputs[0],'android:versionName="','android:versionCode="','"')
    apple=pair(inputs[1],'^MARKETING_VERSION = ','^CURRENT_PROJECT_VERSION = ','$')
    if android[0][1]!=apple[0][1]:
        raise ValueError('Android and iOS versions disagree. No files changed.')
    return android,apple


def counters(inputs):
    android,apple=versions(inputs)
    return parse(android[0][1]),int(android[1][1]),int(apple[1][1])


def plan(base,level):
    files=[base/p for p in platforms]
    inputs=[path.read_text() for path in files]
    def update(text,current,old):
        name=bump(current[1],level)
        count=str(int(old[1])+1)
        # Replace from right to left so field widths may change independently.
        for match,value in sorted([(current,name),(old,count)],key=lambda p:p[0].start(),reverse=True):
            text=text[:match.start(1)]+value+text[match.end(1):]
        return current[1],name,count,text
    android,apple=versions(inputs)
    return files,update(inputs[0],*android),update(inputs[1],*apple)


def main():
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('level',choices=levels,default='minor',nargs='?')
    cli.add_argument('--note',help='One short player-facing summary of this release')
    cli.add_argument('--dry-run',action='store_true')
    args=cli.parse_args()
    if args.note is not None and not 1<=len(args.note.strip())<=280:
        cli.error('Use 1–280 characters for the checkpoint note.')
    if not args.dry_run:
        from sync import before_bump
        before_bump()
    files,android,apple=plan(root,args.level)
    print(f'{android[0]} → {android[1]} · Android {android[2]} · iOS {apple[2]}')
    if not args.dry_run:
        for path,build in zip(files,[android,apple]):
            path.write_text(build[-1])
        if args.note:
            info={'version':android[1],'summary':args.note.strip()}
            # Carry the previous summaries into the next signed package.
            # Keep each row flat so repeated releases cannot grow recursively.
            if (root/checkpoint).is_file():
                prior=json.loads((root/checkpoint).read_text())
                if prior.get('version')==android[0] and prior.get('summary'):
                    info['history']=[{'version':android[0],'summary':prior['summary']},
                                     *prior.get('history',[])[:63]]
            (root/checkpoint).write_text(
                json.dumps(info,ensure_ascii=False,indent=2)+'\n')
        else:
            print('Add a summary to app/src/main/assets/ancestral-checkpoint.json before publishing this release.')


if __name__=='__main__':
    main()
