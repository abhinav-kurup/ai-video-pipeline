import tempfile,unittest
from pathlib import Path
from studio.checkpoint import update,ready,atomic_write,load
from studio.benchmark import smooth,lerp
class Tests(unittest.TestCase):
 def setUp(self):self.d={'tasks':[{'id':'A','status':'pending','depends':[]},{'id':'B','status':'pending','depends':['A']}]}
 def test_deps(self):
  with self.assertRaises(ValueError):update(self.d,'B','in_progress',[],'')
 def test_no_false_done(self):
  with self.assertRaises(ValueError):update(self.d,'A','done',[],'')
 def test_checkpoint(self):
  with tempfile.TemporaryDirectory() as d:
   p=Path(d);(p/'e.txt').write_text('test');update(self.d,'A','done',['e.txt'],'checked',p);atomic_write(p/'tasks.json',self.d);self.assertEqual(load(p/'tasks.json'),self.d);self.assertEqual([t['id'] for t in ready(self.d)],['B'])
 def test_escape(self):
  with tempfile.TemporaryDirectory() as d:
   with self.assertRaises(ValueError):update(self.d,'A','done',['../x'],'',Path(d))
 def test_easing(self):self.assertEqual([smooth(x) for x in [-1,0,.5,1,2]],[0,0,.5,1,1]);self.assertEqual(lerp((0,0),(2,4),.5),(1,2))
if __name__=='__main__':unittest.main()
