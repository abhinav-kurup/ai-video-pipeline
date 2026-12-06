"""Durable, dependency-aware task ledger. No network or paid API use."""
from __future__ import annotations
import argparse, hashlib, json, os, tempfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
LEDGER=ROOT/'tasks.json'
STATUSES={'pending','in_progress','blocked','review','done'}
def load(path=LEDGER):return json.loads(Path(path).read_text(encoding='utf-8'))
def atomic_write(path,data):
 path=Path(path);fd,tmp=tempfile.mkstemp(dir=path.parent,prefix='.ledger-',suffix='.tmp')
 try:
  with os.fdopen(fd,'w',encoding='utf-8') as f:json.dump(data,f,indent=2);f.write('\n');f.flush();os.fsync(f.fileno())
  os.replace(tmp,path)
 finally:
  if os.path.exists(tmp):os.unlink(tmp)
def digest(path):
 with path.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
def update(data,task_id,status,evidence,note,root=ROOT):
 if status not in STATUSES:raise ValueError('invalid status')
 tasks={t['id']:t for t in data['tasks']};task=tasks[task_id]
 if status in {'in_progress','done','review'}:
  missing=[x for x in task['depends'] if tasks[x]['status']!='done']
  if missing:raise ValueError(f'Incomplete dependencies: {missing}')
 if status=='done' and not evidence:raise ValueError('Completion requires evidence')
 artifacts=[]
 for name in evidence:
  p=(root/name).resolve()
  if not p.is_relative_to(root.resolve()) or not p.is_file():raise ValueError(f'Invalid evidence: {name}')
  artifacts.append({'path':name,'sha256':digest(p)})
 task.update(status=status,evidence=artifacts,note=note)
 return data
def ready(data):
 states={t['id']:t['status'] for t in data['tasks']}
 return [t for t in data['tasks'] if t['status'] in {'pending','in_progress','review'} and all(states[d]=='done' for d in t['depends'])]
def main():
 p=argparse.ArgumentParser();s=p.add_subparsers(dest='cmd',required=True);s.add_parser('status');s.add_parser('next');u=s.add_parser('update');u.add_argument('task');u.add_argument('status',choices=sorted(STATUSES));u.add_argument('--evidence',action='append',default=[]);u.add_argument('--note',required=True);a=p.parse_args();data=load()
 if a.cmd=='status':
  for t in data['tasks']:print(f"{t['id']:>5} {t['status']:<12} {t['name']} — {t.get('note','')}")
 elif a.cmd=='next':
  for t in ready(data):print(f"{t['id']} {t['name']}\n  Acceptance: {t['acceptance']}\n  Next: {t['next']}")
 else:atomic_write(LEDGER,update(data,a.task,a.status,a.evidence,a.note))
if __name__=='__main__':main()
