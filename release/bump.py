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


def plan(base,level):
    files=[base/'app/src/main/AndroidManifest.xml',base/'ios/Build.xcconfig']
    inputs=[path.read_text() for path in files]
    def match(text,prefix,fmt,suffix):
        found=list(re.finditer(prefix+'('+fmt+')'+suffix,text,re.M))
        if len(found)!=1:
            raise ValueError(f'Expected one value for {prefix}')
        return found[0]
    def update(text,prop,count,suffix):
        current=match(text,prop,version,suffix)
        next_name=bump(current[1],level)
        text=text[:current.start(1)]+next_name+text[current.end(1):]
        old=match(text,count,number,suffix)
        new_count=str(int(old[1])+1)
        return (current[1],next_name,new_count,text[:old.start(1)]+new_count+text[old.end(1):])
    android=update(inputs[0],'android:versionName="','android:versionCode="','"')
    apple=update(inputs[1],'^MARKETING_VERSION = ','^CURRENT_PROJECT_VERSION = ','$')
    if android[0]!=apple[0]:
        raise ValueError('Android and iOS versions disagree. No files changed.')
    return files,android,apple


def main():
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('level',choices=levels,default='minor',nargs='?')
    cli.add_argument('--note',help='One short sentence for the CEO checkpoint history')
    cli.add_argument('--dry-run',action='store_true')
    args=cli.parse_args()
    files,android,apple=plan(root,args.level)
    print(f'{android[0]} → {android[1]} · Android {android[2]} · iOS {apple[2]}')
    if args.note is not None and not 1<=len(args.note.strip())<=280:
        cli.error('Use 1–280 characters for the checkpoint note.')
    if not args.dry_run:
        for path,build in zip(files,[android,apple]):
            path.write_text(build[-1])
        if args.note:
            info={'version':android[1],'summary':args.note.strip()}
            (root/'app/src/main/assets/ancestral-checkpoint.json').write_text(
                json.dumps(info,ensure_ascii=False,indent=2)+'\n')
        else:
            print('Add a summary to app/src/main/assets/ancestral-checkpoint.json before publishing the CEO checkpoint.')


if __name__=='__main__':
    main()
